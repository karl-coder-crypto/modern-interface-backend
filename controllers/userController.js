// /server/controllers/userController.js

const User = require("../models/User");

// GET ALL USERS
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}, "email role status createdAt lastLogin quizCompleted")
            .sort({ createdAt: -1 });

        const formatted = users.map(u => ({
            id: u._id,
            email: u.email,
            role: u.role,
            status: u.status,
            createdAt: u.createdAt ? u.createdAt.toISOString().split("T")[0] : "N/A",
            lastLogin: u.lastLogin ? u.lastLogin.toISOString().split("T")[0] : "N/A",
            quizCompleted: u.quizCompleted || 0
        }));

        res.status(200).json(formatted);
    } catch (err) {
        console.error("❌ Controller Error:", err);
        res.status(500).json({ message: "Failed to fetch users" });
    }
};

// CREATE USER
exports.createUser = async (req, res) => {
    try {
        const { email, password, role } = req.body;

        if (!email || !password || !role) {
            return res.status(400).json({ message: "Email, password, role are required" });
        }

        const exists = await User.findOne({ email });
        if (exists) {
            return res.status(409).json({ message: "User already exists" });
        }

        const newUser = await User.create({ email, password, role });

        res.status(201).json({
            id: newUser._id,
            email: newUser.email,
            role: newUser.role,
            status: newUser.status
        });
    } catch (err) {
        console.error("❌ Create Error:", err);
        res.status(500).json({ message: "Failed to create user" });
    }
};

// UPDATE USER
exports.updateUser = async (req, res) => {
    try {
        const { role, status } = req.body;

        const updated = await User.findByIdAndUpdate(
            req.params.id,
            { role, status },
            { new: true }
        ).select("-password");

        if (!updated) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json(updated);
    } catch (err) {
        console.error("❌ Update Error:", err);
        res.status(500).json({ message: "Failed to update user" });
    }
};

// DELETE USER
exports.deleteUser = async (req, res) => {
    try {
        const deleted = await User.findByIdAndDelete(req.params.id);

        if (!deleted) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({ message: "User deleted", id: req.params.id });
    } catch (err) {
        console.error("❌ Delete Error:", err);
        res.status(500).json({ message: "Failed to delete user" });
    }
};
