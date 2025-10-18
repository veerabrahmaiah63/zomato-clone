// otp.js — handles OTP generation & verification (frontend only)

let generatedOTP = "";

// Step 1: Generate and send OTP (simulated)
function sendOTP() {
  const contact = document.getElementById("contactInput").value.trim();

  if (contact === "") {
    alert("Please enter your email or phone number.");
    return;
  }

  // Generate random 4-digit OTP
  generatedOTP = Math.floor(1000 + Math.random() * 9000).toString();

  // Simulate sending OTP (in real app, you'd send it via backend SMS/email API)
  console.log(`Demo OTP sent to ${contact}: ${generatedOTP}`);

  alert("OTP sent successfully! (Check console for demo OTP)");

  // Move to Step 2 (enter OTP)
  document.getElementById("otpStep1").classList.add("d-none");
  document.getElementById("otpStep2").classList.remove("d-none");
}

// Step 2: Verify OTP
function verifyOTP() {
  const entered = document.getElementById("otpInput").value.trim();

  if (entered === generatedOTP) {
    alert("OTP Verified Successfully!");
    // After successful OTP, redirect to home page
    window.location.href = "home.html";
  } else {
    alert("Invalid OTP. Please try again.");
  }
}
