// /server/server.js (FINALIZED with Auth Routes)

require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const quizRoutes = require("./routes/quizRoutes");
const userRoutes = require("./routes/userRoutes");
// ⬇️ NEW: Import Auth Routes ⬇️
const authRoutes = require("./routes/authRoutes"); 
const generateOTP = require("./utils/otpGenerator");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

// Middleware
app.use(express.json());

// 🔥 CORS Configuration
app.use(
    cors({
        origin: [
            "http://localhost:5173", // Vite default
            "http://localhost:8000", // Example port
        ],
        credentials: true,
    })
);

// Base route
app.get("/", (req, res) => {
    res.send("QuizMaster Backend API is running.");
});

// API Routes
app.use("/api/quizzes", quizRoutes);
app.use("/api/users", userRoutes);
// ⬇️ NEW: Mount Auth Routes at /api/auth ⬇️
app.use("/api/auth", authRoutes); 

// --- MongoDB Connection ---
if (!MONGODB_URI) {
    console.error("❌ ERROR: MONGODB_URI is missing in .env");
    process.exit(1);
}

mongoose
    .connect(MONGODB_URI)
    .then(() => {
        console.log("✅ MongoDB Connected Successfully");

        // Dev-mode OTP log
        const simulatedOTP = generateOTP();
        console.log(`🔑 DEV OTP: ${simulatedOTP} (valid 5 mins)`);

        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error("❌ MongoDB Connection Error:", err.message);
        process.exit(1);
    });