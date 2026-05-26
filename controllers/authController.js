const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/auth');

exports.signup = async (req, res) => {
    try {
        const { username, password, email } = req.body;
        
        const existingUser = await User.findOne({ username });
        if (existingUser) {
            if (req.xhr || req.headers.accept?.includes('json') || req.body.json === 'true') {
                return res.status(400).json({ error: "User already exists" });
            }
            return res.status(400).send("User already exists");
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            username,
            password: hashedPassword,
            profile: {
                fullName: username,
                email: email || "",
                phone: ""
            }
        });

        await newUser.save();

        const token = jwt.sign({ id: newUser._id, isAdmin: newUser.isAdmin }, JWT_SECRET, { expiresIn: '1h' });
        
        res.cookie('jwt', token, { httpOnly: true, maxAge: 3600000 });
        
        if (req.xhr || req.headers.accept?.includes('json') || req.body.json === 'true') {
            return res.json({ success: true, user: { id: newUser._id, username: newUser.username, isAdmin: newUser.isAdmin } });
        }
        res.redirect('/');
    } catch (err) {
        console.error(err);
        if (req.xhr || req.headers.accept?.includes('json')) {
            return res.status(500).json({ error: "Server Error" });
        }
        res.status(500).send("Server Error");
    }
};

exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;

        const user = await User.findOne({ username });
        if (!user) {
            if (req.xhr || req.headers.accept?.includes('json') || req.body.json === 'true') {
                return res.status(400).json({ error: "Invalid Username or Password" });
            }
            return res.status(400).send("Invalid Username or Password");
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            if (req.xhr || req.headers.accept?.includes('json') || req.body.json === 'true') {
                return res.status(400).json({ error: "Invalid Username or Password" });
            }
            return res.status(400).send("Invalid Username or Password");
        }

        const token = jwt.sign({ id: user._id, isAdmin: user.isAdmin }, JWT_SECRET, { expiresIn: '1h' });
        
        res.cookie('jwt', token, { httpOnly: true, maxAge: 3600000 });
        
        if (req.xhr || req.headers.accept?.includes('json') || req.body.json === 'true') {
            return res.json({ success: true, user: { id: user._id, username: user.username, isAdmin: user.isAdmin } });
        }
        res.redirect('/');
    } catch (err) {
        console.error(err);
        if (req.xhr || req.headers.accept?.includes('json')) {
            return res.status(500).json({ error: "Server Error" });
        }
        res.status(500).send("Server Error");
    }
};

exports.logout = (req, res) => {
    res.cookie('jwt', '', { maxAge: 1 });
    if (req.xhr || req.headers.accept?.includes('json') || req.query.json === 'true') {
        return res.json({ success: true, message: "Logged out successfully" });
    }
    res.redirect('/');
};

exports.getMe = async (req, res) => {
    if (req.user) {
        res.json(req.user);
    } else {
        res.status(401).json({ error: "Not logged in" });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (user) {
            user.profile = {
                fullName: req.body.fullName,
                email: req.body.email,
                phone: req.body.phone
            };
            await user.save();
            if (req.xhr || req.headers.accept?.includes('json') || req.body.json === 'true') {
                return res.json({ success: true, message: "Profile Updated Successfully", profile: user.profile });
            }
            res.send("Profile Updated Successfully");
        } else {
            if (req.xhr || req.headers.accept?.includes('json')) {
                return res.status(404).json({ error: "User not found" });
            }
            res.status(404).send("User not found");
        }
    } catch (err) {
        if (req.xhr || req.headers.accept?.includes('json')) {
            return res.status(500).json({ error: "Server Error" });
        }
        res.status(500).send("Server Error");
    }
};
