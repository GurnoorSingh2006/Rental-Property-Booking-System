const Property = require('../models/Property');
const Review = require('../models/Review');

exports.getProperties = async (req, res) => {
    try {
        const { minPrice, maxPrice, sort, search, location, bedrooms, bathrooms, type } = req.query;
        let query = {};

        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { location: { $regex: search, $options: 'i' } }
            ];
        }

        if (location) {
            query.location = { $regex: location, $options: 'i' };
        }

        if (bedrooms) {
            query.bedrooms = { $gte: Number(bedrooms) };
        }

        if (bathrooms) {
            query.bathrooms = { $gte: Number(bathrooms) };
        }

        if (type && type !== 'all' && type !== '') {
            query.type = type;
        }

        let sortQuery = {};
        if (sort === 'price_asc') sortQuery.price = 1;
        else if (sort === 'price_desc') sortQuery.price = -1;
        else if (sort === 'name_asc') sortQuery.name = 1;
        else if (sort === 'name_desc') sortQuery.name = -1;
        else sortQuery.createdAt = -1;

        const properties = await Property.find(query).sort(sortQuery);
        
        // If it's an AJAX/API request, return JSON, otherwise it might be used in a view
        if (req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1) || req.query.json === 'true') {
            return res.json(properties);
        }
        
        res.render('home', { properties, user: req.user || null });
    } catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
};

exports.getPropertyDetails = async (req, res) => {
    try {
        const property = await Property.findById(req.params.id).populate('reviews');
        if (!property) return res.status(404).send("Property not found");
        
        if (req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1) || req.query.json === 'true') {
            return res.json({ property, user: req.user || null });
        }
        
        res.render('property-details', { property, user: req.user || null });
    } catch (err) {
        res.status(500).send("Server Error");
    }
};

exports.addProperty = async (req, res) => {
    try {
        const images = req.files ? req.files.map(file => '/uploads/' + file.filename) : [];
        
        // If image URLs were submitted as text input (e.g. from seed or test forms)
        let imageUrls = [...images];
        if (req.body.imageUrls) {
            const urls = req.body.imageUrls.split(',').map(u => u.trim()).filter(Boolean);
            imageUrls = imageUrls.concat(urls);
        }
        if (imageUrls.length === 0) {
            // Provide a default beautiful placeholder image if none uploaded
            imageUrls.push('https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800');
        }

        const newProperty = new Property({
            name: req.body.name,
            description: req.body.description || '',
            price: Number(req.body.price),
            location: req.body.location || 'Goa, India',
            bedrooms: Number(req.body.bedrooms || 2),
            bathrooms: Number(req.body.bathrooms || 2),
            area: Number(req.body.area || 1200),
            type: req.body.type || 'Apartment',
            rating: Number(req.body.rating || 4.5),
            images: imageUrls
        });
        
        await newProperty.save();
        
        if (req.xhr || req.headers.accept?.includes('json') || req.body.json === 'true') {
            return res.json({ success: true, message: "Property Added Successfully", property: newProperty });
        }
        res.send("Property Added Successfully");
    } catch (err) {
        console.error(err);
        if (req.xhr || req.headers.accept?.includes('json')) {
            return res.status(500).json({ error: "Server Error" });
        }
        res.status(500).send("Server Error");
    }
};

exports.addReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;
        const propertyId = req.params.id;

        const newReview = new Review({
            propertyId,
            userId: req.user.id,
            username: req.user.username,
            rating,
            comment
        });

        const savedReview = await newReview.save();

        await Property.findByIdAndUpdate(propertyId, {
            $push: { reviews: savedReview._id }
        });

        if (req.xhr || req.headers.accept?.includes('json') || req.body.json === 'true') {
            return res.json({ success: true, review: savedReview });
        }
        res.redirect(`/properties/${propertyId}`);
    } catch (err) {
        console.error(err);
        if (req.xhr || req.headers.accept?.includes('json')) {
            return res.status(500).json({ error: "Server Error" });
        }
        res.status(500).send("Server Error");
    }
};

exports.deleteProperty = async (req, res) => {
    try {
        await Property.findByIdAndDelete(req.params.id);
        if (req.xhr || req.headers.accept?.includes('json')) {
            return res.json({ success: true, message: "Property Deleted" });
        }
        res.send("Property Deleted");
    } catch (err) {
        if (req.xhr || req.headers.accept?.includes('json')) {
            return res.status(500).json({ error: "Server Error" });
        }
        res.status(500).send("Server Error");
    }
};
