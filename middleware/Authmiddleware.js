require('dotenv').config();
const jwt = require('jsonwebtoken');

const SECRET_KEY = process.env.JWT_SECRET || 'fallback-secret-key-12345';


const authenticateToken = (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'] || req.headers['Authorization'];
        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: 'Authorization token required',
                code: 'MISSING_TOKEN'
            });
        }

       
        const parts = authHeader.split(' ');
        if (parts.length !== 2 || parts[0] !== 'Bearer') {
            return res.status(400).json({
                success: false,
                message: 'Authorization header format should be: Bearer <token>',
                code: 'INVALID_HEADER_FORMAT'
            });
        }

        const token = parts[1];
        
     
        jwt.verify(token, SECRET_KEY, (err, decoded) => {
            if (err) {
                console.error('JWT verification error:', err.message);
                
                let message = 'Invalid token';
                let statusCode = 401;
                
                if (err.name === 'TokenExpiredError') {
                    message = 'Token expired';
                    statusCode = 403;
                } else if (err.name === 'JsonWebTokenError') {
                    message = 'Invalid token';
                }

                return res.status(statusCode).json({
                    success: false,
                    message,
                    code: err.name
                });
            }

        
            req.user = {
                userId: decoded.userId,
                email: decoded.email,
                iat: decoded.iat,
                exp: decoded.exp
            };

            
            req.token = token;
            
            next();
        });

    } catch (error) {
        console.error('Authentication middleware error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal authentication error',
            code: 'INTERNAL_ERROR'
        });
    }
};

module.exports = authenticateToken;