"use client";
import { redirect } from "next/dist/server/api-utils";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import React from "react";

export default function AadhaarValidation() {
  const router = useRouter();
  const [aadhaar, setAadhaar] = useState("");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [docsValue, setDocsValue] = React.useState("");
  const [printValue, setPrintValue] = React.useState("");
  const [updateValue, setUpdateValue] = React.useState("");
  const [loginValue, setLoginValue] = React.useState("");
  const [consentChecked, setConsentChecked] = useState(false);


const BASE_URL = "http://localhost:5000";

useEffect(() => {
  setMounted(true);
}, []);

if (!mounted) return null;

const handleSendOTP = async () => {
  const consentChecked = document.getElementById("consent")?.checked;

  if (!aadhaar || !name || !mobile) {
    alert("Please fill all fields before sending OTP.");
    return;
  }
  
  if (!consentChecked) {
    alert("You must agree to the consent before sending OTP.");
    return;
  }

  try {
    const res = await fetch(`${BASE_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ aadhaar, name, mobile }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      alert(data.message || "OTP sent successfully!");
      setOtpSent(true);
    } else {
      alert(data.message || "Failed to send OTP.");
    }
  } catch (err) {
    console.error("Error:", err);
    alert("Error sending OTP. Check console for details.");
  }
};


  const handleChange = (e) => {
    const selected = e.target.value;
    setLoginValue(selected);

    if (selected === "udyami") {
      router.push("/login"); // navigate only for Udyami
    }
  };

const handleVerifyOTP = async () => {
  if (!otp) {
    alert("Please enter the OTP.");
    return;
  }
  try {
    const res = await fetch(`${BASE_URL}/verify_otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ aadhaar, otp }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      alert("OTP verified successfully!");
      router.push("/pan");
    } else {
      alert(data.message || "Invalid OTP.");
    }
  } catch (err) {
    console.error("Error:", err);
    alert("Error verifying OTP. Check console for details.");
  }
};



  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
  {/* Header */}
  <header className="bg-blue-700 text-white py-4 px-6 shadow-md">
  <div className="flex items-center justify-between">
    {/* Left side: Title + NIC Code */}
    <div className="flex items-center space-x-6">
      <h1 className="text-2xl font-bold">Udyam Verification Portal</h1>
      
    </div>

    {/* Right side: Dropdowns */}
     <div className="flex items-center space-x-4">
    <h1 className="text-xl font-bold">
      <a
        href="https://udyamregistration.gov.in/docs/NIC-code-for-MSME-classification-definition.pdf"
        target="_blank"
        rel="noopener noreferrer"
        className="hover:underline"
      >
        NIC Code
      </a>
    </h1>

    <select
      value={docsValue}
      onChange={(e) => setDocsValue(e.target.value)}
      className="border border-gray-300 px-0 py-2 rounded-lg shadow-sm bg-blue-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-300"
    >
      <option value="">Useful Documents</option>
      <option value="aadhaar" className="text-black">Important</option>
      <option value="aadhaar" className="text-black">Site highlights</option>
      <option value="aadhaar" className="text-black">Circular and Orders</option>
      <option value="aadhaar" className="text-black">Metadata Compliance</option>
    </select>

    <select
      value={printValue}
      onChange={(e) => setPrintValue(e.target.value)}
      className="border border-gray-300 px-0 py-2 rounded-lg shadow-sm bg-blue-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-300"
    >
      <option value="">Print/Verify</option>
      <option value="aadhaar" className="text-black">Print Udyam certificate</option>
      <option value="aadhaar" className="text-black">Print UAM certificate</option>
      <option value="aadhaar" className="text-black">Print UAM Application</option>
    </select>

    <select
      value={updateValue}
      onChange={(e) => setUpdateValue(e.target.value)}
      className="border border-gray-300 px-0 py-2 rounded-lg shadow-sm bg-blue-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-300"
    >
      <option value="">Update Details</option>
      <option value="aadhaar" className="text-black">Update/Cancel Registration</option>
    </select>

    <select
      value={loginValue}
      onChange={handleChange}
      className="border border-gray-300 px-2 py-2 rounded-lg shadow-sm bg-blue-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-300"
    >
      <option value="">Login</option>
      <option value="officer" className="text-black">Officer's Login</option>
      <option value="efc" className="text-black">EFC's Login</option>
      <option value="udyami" className="text-black">Udyami's Login</option>
    </select>
  </div>
  </div>
</header>


  {/* Main Content */}
   <main className="flex flex-1 items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-4xl">
        <h2 className="text-2xl font-bold text-center text-blue-700 mb-6">
          Aadhaar Validation
        </h2>

        <div className="space-y-4">
          <input
            type="text"
            placeholder="Aadhaar Number"
            value={aadhaar}
            onChange={(e) => setAadhaar(e.target.value)}
            className="w-full border border-blue-800 rounded-lg px-4 py-2 placeholder-gray-500 text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />

          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-blue-800 rounded-lg px-4 py-2 placeholder-gray-500 text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />

          <input
            type="text"
            placeholder="Mobile Number"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            className="w-full border border-blue-800 rounded-lg px-4 py-2 placeholder-gray-500 text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />

          <h2 className="text-gray-600 font-bold text-sm">
            - Aadhaar number shall be required for Udyam Registration.<br />
            - The Aadhaar number shall be of the proprietor in the case of a proprietorship firm, of the managing partner in the case of a partnership firm and of a karta in the case of a Hindu Undivided Family (HUF).<br />
            - In case of a Company or a Limited Liability Partnership or a Cooperative Society or a Society or a Trust, the organisation or its authorised signatory shall provide its GSTIN (as per applicability of CGST Act 2017) and PAN along with its Aadhaar number.<br />
          </h2>

          <div className="flex items-start space-x-2 mt-4">
            <input
              type="checkbox"
              id="consent"
              checked={consentChecked}
              onChange={(e) => setConsentChecked(e.target.checked)}
              className="w-5 h-5 accent-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
            />
            <label htmlFor="consent" className="text-sm text-gray-700">
              I, the holder of the above Aadhaar, hereby give my consent to
              Ministry of MSME, Government of India, for using my Aadhaar number
              as allotted by UIDAI for Udyam Registration. NIC / Ministry of MSME,
              Government of India, have informed me that my Aadhaar data will not
              be stored/shared.
            </label>
          </div>


         <button
  onClick={handleSendOTP}
  className={`w-full rounded-lg py-2 font-semibold transition-colors ${
    consentChecked
      ? "bg-blue-600 text-white hover:bg-blue-700"
      : "bg-gray-400 text-gray-200 cursor-not-allowed"
  }`}
  disabled={!consentChecked}
>
  Send OTP
</button>

{/* Show OTP input & verify button only after sending OTP */}
{otpSent && (
  <>
    <input
      type="text"
      placeholder="Enter OTP"
      value={otp}
      onChange={(e) => setOtp(e.target.value)}
      className="w-full border border-blue-800 rounded-lg px-4 py-2 mt-4 placeholder-gray-500 text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
    />

    <button
      onClick={handleVerifyOTP}
      className="w-full rounded-lg py-2 mt-2 font-semibold bg-green-600 text-white hover:bg-green-700 transition-colors"
    >
      Verify OTP
    </button>
  </>
)}

            
         
      </div>
    </div>
  </main>

  {/* Footer */}
  <footer className="bg-blue-700 text-white py-3 text-center text-sm">
    <div className="flex items-start space-x-2 mt-4"/>
    © Copyright Udyam Registration. All Rights Reserved, Website Content Managed by Ministry of Micro Small and Medium Enterprises, GoI
Website hosted & managed by National Informatics Centre, Ministry of Communications and IT, Government of India.<br/>
<div className="flex items-center justify-center space-x-5">
  <a
    href="https://www.instagram.com/minmsme/"
    target="_blank"
    rel="noopener noreferrer"
    className="inline-block hover:opacity-80 transition-opacity"
  >
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-instagram" viewBox="0 0 16 16">
  <path d="M8 0C5.829 0 5.556.01 4.703.048 3.85.088 3.269.222 2.76.42a3.9 3.9 0 0 0-1.417.923A3.9 3.9 0 0 0 .42 2.76C.222 3.268.087 3.85.048 4.7.01 5.555 0 5.827 0 8.001c0 2.172.01 2.444.048 3.297.04.852.174 1.433.372 1.942.205.526.478.972.923 1.417.444.445.89.719 1.416.923.51.198 1.09.333 1.942.372C5.555 15.99 5.827 16 8 16s2.444-.01 3.298-.048c.851-.04 1.434-.174 1.943-.372a3.9 3.9 0 0 0 1.416-.923c.445-.445.718-.891.923-1.417.197-.509.332-1.09.372-1.942C15.99 10.445 16 10.173 16 8s-.01-2.445-.048-3.299c-.04-.851-.175-1.433-.372-1.941a3.9 3.9 0 0 0-.923-1.417A3.9 3.9 0 0 0 13.24.42c-.51-.198-1.092-.333-1.943-.372C10.443.01 10.172 0 7.998 0zm-.717 1.442h.718c2.136 0 2.389.007 3.232.046.78.035 1.204.166 1.486.275.373.145.64.319.92.599s.453.546.598.92c.11.281.24.705.275 1.485.039.843.047 1.096.047 3.231s-.008 2.389-.047 3.232c-.035.78-.166 1.203-.275 1.485a2.5 2.5 0 0 1-.599.919c-.28.28-.546.453-.92.598-.28.11-.704.24-1.485.276-.843.038-1.096.047-3.232.047s-2.39-.009-3.233-.047c-.78-.036-1.203-.166-1.485-.276a2.5 2.5 0 0 1-.92-.598 2.5 2.5 0 0 1-.6-.92c-.109-.281-.24-.705-.275-1.485-.038-.843-.046-1.096-.046-3.233s.008-2.388.046-3.231c.036-.78.166-1.204.276-1.486.145-.373.319-.64.599-.92s.546-.453.92-.598c.282-.11.705-.24 1.485-.276.738-.034 1.024-.044 2.515-.045zm4.988 1.328a.96.96 0 1 0 0 1.92.96.96 0 0 0 0-1.92m-4.27 1.122a4.109 4.109 0 1 0 0 8.217 4.109 4.109 0 0 0 0-8.217m0 1.441a2.667 2.667 0 1 1 0 5.334 2.667 2.667 0 0 1 0-5.334"/>
</svg>
  </a>

  <a
    href="https://x.com/minmsme"
    target="_blank"
    rel="noopener noreferrer"
    className="inline-block hover:opacity-80 transition-opacity"
  >
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-twitter-x" viewBox="0 0 16 16">
  <path d="M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.601.75Zm-.86 13.028h1.36L4.323 2.145H2.865z"/>
</svg>
  </a>
</div>


  </footer>
</div>
  );
}
