const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    isAdmin: {
        type: Boolean,
        default: false
    },
    profile: {
        fullName: { type: String },
        email: { type: String },
        phone: { type: String }
    }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
