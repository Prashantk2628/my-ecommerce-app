const express = require('express');
const router = express.Router();

// Dummy Login Route (You can expand this later with a Users table)
router.post('/login', (req, res) => {
    const { username, password } = req.body;

    // Hardcoded check for demonstration
    if (username === 'admin' && password === 'password123') {
        res.status(200).json({ message: 'Login successful', token: 'dummy-auth-token' });
    } else {
        res.status(401).json({ message: 'Invalid credentials' });
    }
});

module.exports = router;