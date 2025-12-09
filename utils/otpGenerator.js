// /server/utils/otpGenerator.js

/**
 * Generates a random 6-digit numeric OTP.
 * @returns {string} The 6-digit OTP as a string.
 */
function generateOTP() {
    // Generate a random number between 100000 (inclusive) and 999999 (inclusive)
    const otp = Math.floor(100000 + Math.random() * 900000);
    return String(otp);
}

module.exports = generateOTP;