// /server/models/User.js (UPDATED)

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    // ⬇️ NEW: Add name field ⬇️
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
// ... (rest of email config) ...
    },
    password: { 
        type: String, 
        required: true,
        select: false 
    },
// ... (rest of model config) ...
});

module.exports = mongoose.model('User', userSchema);