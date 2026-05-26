const Booking = require('../models/Booking');

exports.createBooking = async (req, res) => {
    try {
        const property = await require('../models/Property').findById(req.body.propertyId);
        if (!property) {
            if (req.xhr || req.headers.accept?.includes('json')) {
                return res.status(404).json({ error: "Property not found" });
            }
            return res.status(404).send("Property not found");
        }

        const newBooking = new Booking({
            propertyId: property._id,
            propertyName: property.name,
            userId: req.user.id,
            username: req.user.username,
            date: req.body.date
        });
        await newBooking.save();
        
        if (req.xhr || req.headers.accept?.includes('json') || req.body.json === 'true') {
            return res.json({ success: true, booking: newBooking });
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

exports.getAllBookings = async (req, res) => {
    try {
        const { date, sort } = req.query;
        let query = {};
        if (date) query.date = new Date(date);

        let sortQuery = {};
        if (sort === 'date_asc') sortQuery.date = 1;
        else if (sort === 'date_desc') sortQuery.date = -1;
        else sortQuery.createdAt = -1;

        const bookings = await Booking.find(query).sort(sortQuery);
        res.json(bookings);
    } catch (err) {
        res.status(500).send("Server Error");
    }
};

exports.getMyBookings = async (req, res) => {
    try {
        const { sort } = req.query;
        let sortQuery = {};
        if (sort === 'date_asc') sortQuery.date = 1;
        else if (sort === 'date_desc') sortQuery.date = -1;
        else sortQuery.createdAt = -1;

        const bookings = await Booking.find({ userId: req.user.id }).sort(sortQuery);
        res.json(bookings);
    } catch (err) {
        res.status(500).send("Server Error");
    }
};

exports.deleteBooking = async (req, res) => {
    try {
        await Booking.findByIdAndDelete(req.params.id);
        if (req.xhr || req.headers.accept?.includes('json')) {
            return res.json({ success: true, message: "Booking Deleted" });
        }
        res.send("Booking Deleted");
    } catch (err) {
        if (req.xhr || req.headers.accept?.includes('json')) {
            return res.status(500).json({ error: "Server Error" });
        }
        res.status(500).send("Server Error");
    }
};
