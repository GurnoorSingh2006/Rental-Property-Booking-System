const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = 'your_jwt_secret_key'; 

const authenticateJWT = async (req, res, next) => {
    const token = req.cookies.jwt;

    if (!token) {
        return res.status(403).json({ error: "Access denied. No token provided." });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = await User.findById(decoded.id).select('-password');
        next();
    } catch (err) {
        res.status(400).json({ error: "Invalid token." });
    }
};

const isAdmin = async (req, res, next) => {
    const token = req.cookies.jwt;

    if (!token) {
        return res.status(403).json({ error: "Access denied." });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(decoded.id);
        if (user && user.isAdmin) {
            req.user = user;
            next();
        } else {
            res.status(403).json({ error: "Access denied. Admin only." });
        }
    } catch (err) {
        res.status(400).json({ error: "Invalid token." });
    }
};

const checkUser = async (req, res, next) => {
    const token = req.cookies.jwt;
    if (token) {
        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            const user = await User.findById(decoded.id).select('-password');
            res.locals.user = user;
            req.user = user;
        } catch (err) {
            res.locals.user = null;
            req.user = null;
        }
    } else {
        res.locals.user = null;
        req.user = null;
    }
    next();
};

module.exports = { authenticateJWT, isAdmin, checkUser, JWT_SECRET };
