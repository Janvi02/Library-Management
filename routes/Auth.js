const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();

const SECRET_KEY = process.env.JWT_SECRET || 'fallback-secret-key-123';
const users = []; 


router.post('/signup', (req, res) => {
    try {
        const { name, email, password } = req.body;
        
        if (!name || !email || !password) {
            return res.status(400).json({ 
                success: false,
                message: 'All fields are required' 
            });
        }

        if (users.some(user => user.email === email)) {
            return res.status(409).json({
                success: false,
                message: 'User already exists'
            });
        }

        const newUser = { id: users.length + 1, name, email, password };
        users.push(newUser);

        const token = jwt.sign({ userId: newUser.id, email }, SECRET_KEY, { expiresIn: '1h' });

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            token,
            user: { id: newUser.id, name, email }
        });

    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});
router.post('/login', (req, res) => {
    try {
        const { email, password } = req.body;

        const user = users.find(u => u.email === email && u.password === password);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        const token = jwt.sign({ userId: user.id, email }, SECRET_KEY, { expiresIn: '1h' });

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: { id: user.id, name: user.name, email }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

module.exports = router;