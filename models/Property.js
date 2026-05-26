const mongoose = require('mongoose');

const PropertySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
        default: ''
    },
    price: {
        type: Number,
        required: true
    },
    location: {
        type: String,
        required: true,
        default: 'Goa, India'
    },
    bedrooms: {
        type: Number,
        default: 2
    },
    bathrooms: {
        type: Number,
        default: 2
    },
    area: {
        type: Number,
        default: 1200 // sqft
    },
    type: {
        type: String,
        default: 'Apartment' // Villa, Cabin, Loft, Apartment, Penthouse
    },
    rating: {
        type: Number,
        default: 4.5
    },
    images: [{
        type: String
    }],
    reviews: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Review'
    }]
}, { timestamps: true });

module.exports = mongoose.model('Property', PropertySchema);
