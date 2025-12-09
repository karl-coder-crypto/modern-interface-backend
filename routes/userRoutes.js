// /server/routes/userRoutes.js

const express = require('express');
const User = require('../models/User'); // Import the User model

const router = express.Router();

// ⬇️ 1. POST /api/users - Create New User (Admin Action/Registration) ⬇️
router.post('/', async (req, res) => {
    try {
        const { email, password, role } = req.body;
        
        // Basic validation
        if (!email || !password || !role) {
            return res.status(400).json({ message: 'Email, password, and role are required.' });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: 'User with this email already exists.' });
        }

        const newUser = new User({ email, password, role });
        await newUser.save();

        return res.status(201).json({ 
            message: `User ${newUser.email} created successfully.`,
            userId: newUser._id
        });
    } catch (error) {
        console.error('Error creating user:', error);
        return res.status(500).json({ message: 'Internal Server Error.' });
    }
});


// ⬇️ 2. GET /api/users - List All Users (Admin Dashboard) ⬇️
router.get('/', async (req, res) => {
    try {
        // Retrieve all users, including role and status, but exclude password
        const users = await User.find({}, 'email role status createdAt lastLogin quizCompleted')
            .sort({ createdAt: -1 });

        // Format data for the frontend table
        const formattedUsers = users.map(user => ({
            id: user._id,
            email: user.email,
            role: user.role,
            status: user.status,
            // Format date fields as strings for the frontend table display
            createdAt: user.createdAt ? user.createdAt.toISOString().split('T')[0] : 'N/A',
            lastLogin: user.lastLogin ? user.lastLogin.toISOString().split('T')[0] : 'N/A',
            quizCompleted: user.quizCompleted,
        }));

        return res.status(200).json(formattedUsers);
    } catch (error) {
        console.error('Error fetching users:', error);
        return res.status(500).json({ message: 'Failed to fetch users.' });
    }
});

// ⬇️ 3. PUT /api/users/:id - Update User (e.g., Change Role/Status) ⬇️
router.put('/:id', async (req, res) => {
    try {
        const { role, status } = req.body;
        const userId = req.params.id;

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { role, status },
            { new: true, runValidators: true }
        ).select('-password'); // Exclude password from the returned object

        if (!updatedUser) {
            return res.status(404).json({ message: `User with ID ${userId} not found.` });
        }

        return res.status(200).json({ 
            message: `User ${updatedUser.email} updated successfully.`,
            user: updatedUser
        });
    } catch (error) {
        console.error('Error updating user:', error);
        return res.status(500).json({ message: 'Failed to update user.' });
    }
});

// ⬇️ 4. DELETE /api/users/:id - Delete User ⬇️
router.delete('/:id', async (req, res) => {
    try {
        const userId = req.params.id;

        const deletedUser = await User.findByIdAndDelete(userId);

        if (!deletedUser) {
            return res.status(404).json({ message: `User with ID ${userId} not found.` });
        }

        return res.status(200).json({ 
            message: `User ${deletedUser.email} successfully deleted.`,
            userId: userId
        });
    } catch (error) {
        console.error('Error deleting user:', error);
        return res.status(500).json({ message: 'Failed to delete user.' });
    }
});

module.exports = router;