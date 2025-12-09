// /server/routes/authRoutes.js

const express = require('express');
const router = express.Router();
const User = require('../models/User'); // Mongoose User Model
const bcrypt = require('bcryptjs');      // Password Hashing
const jwt = require('jsonwebtoken');     // JWT Token Generation

// Load environment variable for JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your_default_jwt_secret'; 

// 1. POST /api/auth/register - Finalizes registration and creates account
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, role = 'user' } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Name, email, and password are required for registration.' });
        }

        // Check if user already exists
        let user = await User.findOne({ email });
        if (user) {
            return res.status(409).json({ message: 'User with this email already exists.' });
        }

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create the new user
        user = new User({
            email,
            password: hashedPassword,
            name, // Store name in the model (requires updating User.js)
            role 
        });

        await user.save();

        return res.status(201).json({ 
            message: 'Registration successful. Please log in.',
            userId: user._id
        });

    } catch (error) {
        console.error('Registration Error:', error);
        return res.status(500).json({ message: 'Internal Server Error during registration.' });
    }
});

// 2. POST /api/auth/login - Logs in user and returns JWT
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required.' });
        }

        // 1. Find the user (need to explicitly select the password field)
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(404).json({ message: 'Invalid Credentials (User not found).' });
        }

        // 2. Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid Credentials (Password incorrect).' });
        }

        // 3. Generate JWT Token
        const payload = {
            user: {
                id: user.id,
                role: user.role
            }
        };

        jwt.sign(
            payload,
            JWT_SECRET,
            { expiresIn: '1h' }, // Token expires in 1 hour
            (err, token) => {
                if (err) throw err;
                
                // 4. Return user data and token
                return res.json({
                    message: 'Login successful',
                    token,
                    user: {
                        id: user.id,
                        name: user.name || user.email.split('@')[0], // Return name if available
                        email: user.email,
                        avatar: user.name ? user.name.substring(0, 2).toUpperCase() : user.email.substring(0, 2).toUpperCase(),
                        role: user.role
                    }
                });
            }
        );

    } catch (error) {
        console.error('Login Error:', error);
        return res.status(500).json({ message: 'Internal Server Error during login.' });
    }
});

module.exports = router;