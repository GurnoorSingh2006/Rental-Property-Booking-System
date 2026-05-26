const express = require('express');
const router = express.Router();
const Property = require('../models/Property');
const { checkUser, authenticateJWT, isAdmin } = require('../middleware/auth');

router.get('/', checkUser, async (req, res) => {
    try {
        const properties = await Property.find().limit(6); // default to 6 properties on landing
        res.render('home', { properties, user: req.user || null });
    } catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
});

router.get('/login', checkUser, (req, res) => {
    if (req.user) {
        return res.redirect('/');
    }
    res.render('login', { user: null });
});

router.get('/signup', checkUser, (req, res) => {
    if (req.user) {
        return res.redirect('/');
    }
    res.render('signup', { user: null });
});

router.get('/booking', authenticateJWT, async (req, res) => {
    try {
        const properties = await Property.find();
        res.render('booking', { user: req.user, properties });
    } catch (err) {
        res.status(500).send("Server Error");
    }
});

router.get('/bookings', authenticateJWT, (req, res) => {
    res.render('bookings', { user: req.user });
});

router.get('/admin', isAdmin, (req, res) => {
    res.render('admin', { user: req.user });
});

router.get('/profile', authenticateJWT, (req, res) => {
    res.render('profile', { user: req.user });
});

router.get('/chat', authenticateJWT, (req, res) => {
    res.render('chat', { user: req.user });
});

module.exports = router;
