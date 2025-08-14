from flask import Flask,request,jsonify
from flask_mysqldb import MySQL
from flask_cors import CORS
import random
from twilio.rest import Client
import re


app=Flask(__name__)
CORS(app)
app.config['MYSQL_HOST']='localhost'
app.config['MYSQL_USER']='root'
app.config['MYSQL_PASSWORD']='root'
app.config['MYSQL_DB']='openbiz'

mysql=MySQL(app)


TWILIO_SID = 'ACd57ac3d22012fa8d0a9dbbefd2dae2e3'
TWILIO_AUTH = 'ace453e3329fbfd2877f391aaeb6b108'
TWILIO_PHONE = '+16813873699'  

client = Client(TWILIO_SID, TWILIO_AUTH)


def format_mobile_number(mobile):
    mobile = mobile.replace(" ", "").replace("-", "")
    if mobile.isdigit() and len(mobile) == 10:  
        return "+91" + mobile
    elif mobile.startswith("+") and len(mobile) <= 15:
        return mobile
    else:
        raise ValueError("Invalid mobile number format")

# Step 1 - Register & Send OTP
import re

@app.route('/register', methods=['POST'])
def register():
    try:
        data = request.json
        aadhaar = data.get('aadhaar')
        name = data.get('name')
        mobile = data.get('mobile')

        if not all([aadhaar, name, mobile]):
            return jsonify({"success": False, "message": "All fields are required"}), 400

        # Aadhaar format check (must be 12 digits, first digit 2-9)
        if not re.fullmatch(r'^[2-9]{1}[0-9]{11}$', aadhaar):
            return jsonify({"success": False, "message": "Invalid Aadhaar number format"}), 400

        # Format the number for Twilio
        try:
            formatted_mobile = format_mobile_number(mobile)
        except ValueError as e:
            return jsonify({"success": False, "message": str(e)}), 400

        # Generate OTP
        otp = str(random.randint(100000, 999999))

        cur = mysql.connection.cursor()
        cur.execute("SELECT * FROM users WHERE aadhaar=%s", (aadhaar,))
        existing_user = cur.fetchone()

        if existing_user:
            # Update existing record
            cur.execute("UPDATE users SET name=%s, mobile=%s, otp=%s WHERE aadhaar=%s",
                        (name, formatted_mobile, otp, aadhaar))
        else:
            # Insert new record
            cur.execute("INSERT INTO users (aadhaar, name, mobile, otp, verified) VALUES (%s, %s, %s, %s, %s)",
                        (aadhaar, name, formatted_mobile, otp, False))

        mysql.connection.commit()
        cur.close()

        # Send OTP via Twilio
        client.messages.create(
            body=f"Your OTP for the Registration is {otp}",
            from_=TWILIO_PHONE,
            to=formatted_mobile
        )

        return jsonify({"success": True, "message": "OTP sent successfully"})

    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500



# Step 2 - Verify OTP
@app.route('/verify_otp', methods=['POST'])
def verify_otp():
    try:
        data = request.json
        aadhaar = data.get('aadhaar')
        otp_entered = data.get('otp')

        if not all([aadhaar, otp_entered]):
            return jsonify({"success": False, "message": "Aadhaar and OTP are required"}), 400

        cur = mysql.connection.cursor()
        cur.execute("SELECT otp FROM users WHERE aadhaar=%s", (aadhaar,))
        result = cur.fetchone()

        if result and result[0] == otp_entered:
            cur.execute("UPDATE users SET verified=TRUE WHERE aadhaar=%s", (aadhaar,))
            mysql.connection.commit()
            cur.close()
            return jsonify({"success": True, "message": "OTP verified successfully"})
        else:
            cur.close()
            return jsonify({"success": False, "message": "Invalid OTP"}), 400

    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500
    
@app.route('/login', methods=['POST'])
def login():
    try:
        data = request.json
        aadhaar = data.get('aadhaar')
        user_id = data.get('id')

        cur = mysql.connection.cursor()
        cur.execute("SELECT * FROM users WHERE id=%s AND aadhaar=%s", (user_id, aadhaar))
        user = cur.fetchone()
        cur.close()

        if user:
            return jsonify({"message": "Login successful"}), 200
        else:
            return jsonify({"message": "Invalid ID or Aadhaar"}), 401

    except Exception as e:
        return jsonify({"Result": "Failed to Login", "message": str(e)}), 500


    

@app.route('/pan_verify', methods=['POST'])
def pan():
    try:
        data = request.json
        org_type = data.get('org_type')
        pan_no = data.get('pan_no')
        name = data.get('name')
        dob = data.get('dob')

        # PAN format regex
        pan_pattern = r'^[A-Z]{5}[0-9]{4}[A-Z]$'

        # Check PAN format
        if not re.match(pan_pattern, pan_no):
            return jsonify({"Result": "Failed to Verify", "message": "Invalid PAN format"}), 400

        cur = mysql.connection.cursor()
        cur.execute("INSERT INTO pan(name, pan_no, org_type, dob) VALUES (%s, %s, %s, %s)",
                    (name, pan_no, org_type, dob))
        mysql.connection.commit()
        cur.close()

        return jsonify({"Result": "PAN VERIFICATION SUCCESSFUL"}), 200

    except Exception as e:
        return jsonify({"Result": "Failed to Verify", "message": str(e)}), 500




@app.route("/send_otp", methods=["POST"])
def send_otp():
    data = request.json
    aadhaar = data.get("aadhaar")
    name = data.get("name")
    mobile = data.get("mobile")

    if not (aadhaar and name and mobile):
        return jsonify({"success": False, "message": "Missing details"}), 400

    # Generate random 6-digit OTP
    otp = str(random.randint(100000, 999999))

    # Store in DB
    cur=mysql.connection.cursor()
    
    cur.execute("""
        INSERT INTO otp_store (aadhaar, name, mobile, otp)
        VALUES (%s, %s, %s, %s)
        ON DUPLICATE KEY UPDATE otp=%s
    """, (aadhaar, name, mobile, otp, otp))
    mysql.connection.commit()
    cur.close()
    

    # TODO: Send OTP via SMS API (Twilio, Fast2SMS, etc.)
    print(f"OTP for {mobile}: {otp}")  # Debugging

    return jsonify({"success": True, "message": "OTP sent successfully"})




if __name__=="__main__":
    app.run(debug=True)