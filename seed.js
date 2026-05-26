const mongoose = require('mongoose');
const fs = require('fs');
const bcrypt = require('bcrypt');

const User = require('./models/User');
const Property = require('./models/Property');
const Booking = require('./models/Booking');
const Review = require('./models/Review');
const connectDB = require('./config/db');

const seedData = async () => {
    try {
        await connectDB();

        const readJSON = (file) =>
            fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : [];

        const admins = readJSON('admins.json');
        const users = readJSON('users.json');
        const bookings = readJSON('bookings.json');

        await User.deleteMany();
        await Property.deleteMany();
        await Booking.deleteMany();
        await Review.deleteMany();

        console.log('Cleared existing data.');

        const userMap = new Map();

        // 👤 Guest user
        const guestSalt = await bcrypt.genSalt(10);
        const guestUser = await User.create({
            username: 'guest',
            password: await bcrypt.hash('guest', guestSalt),
            isAdmin: false,
            profile: { fullName: 'Guest User' }
        });

        userMap.set('guest', guestUser._id);

        // 👥 Merge users + admins
        const allUsersData = [...users];
        for (let admin of admins) {
            const exists = allUsersData.find(u => u.username === admin.username);
            if (exists) {
                exists.isAdmin = true;
            } else {
                allUsersData.push({ ...admin, isAdmin: true });
            }
        }

        for (let u of allUsersData) {
            if (userMap.has(u.username)) continue;

            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(u.password || 'password123', salt);

            const newUser = await User.create({
                username: u.username,
                password: hashedPassword,
                isAdmin: u.isAdmin || false,
                profile: u.profile || { fullName: u.username }
            });

            userMap.set(newUser.username, newUser._id);
        }

        console.log('Seeded Users.');

        // 🏠 Properties with multiple images and detailed features
        const propertyData = [
            {
                name: 'Luxury Oceanfront Villa',
                description: 'A breathtaking villa with a private infinity pool, panoramic ocean views, and direct access to the beach. Fully furnished with high-end appliances, smart home automation, and professional chef services available upon request. Perfect for families or couples seeking an unforgettable beach getaway.',
                price: 15000,
                location: 'Malibu, California',
                bedrooms: 4,
                bathrooms: 3.5,
                area: 3800,
                type: 'Villa',
                rating: 4.9,
                images: [
                    'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800',
                    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800',
                    'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800'
                ]
            },
            {
                name: 'Cozy Mountain Cabin',
                description: 'Escape to this rustic wooden cabin nestled in the snow-capped mountains. Features a stone fireplace, private outdoor hot tub, wrap-around deck, and spectacular mountain views. Minutes away from top ski resorts and scenic hiking trails. Cozy up after a day of adventure!',
                price: 8000,
                location: 'Aspen, Colorado',
                bedrooms: 2,
                bathrooms: 1.5,
                area: 1100,
                type: 'Cabin',
                rating: 4.7,
                images: [
                    'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?w=800',
                    'https://images.unsplash.com/photo-1475856034135-6a5f0f7a57f1?w=800'
                ]
            },
            {
                name: 'Modern Downtown Loft',
                description: 'Experience city living at its finest in this chic industrial-style loft. Boasts double-height ceilings, exposed brick walls, floor-to-ceiling windows, and top-tier amenities. Located in the heart of downtown close to prime dining, shopping, and nightlife.',
                price: 12000,
                location: 'Manhattan, New York',
                bedrooms: 1,
                bathrooms: 1,
                area: 950,
                type: 'Loft',
                rating: 4.8,
                images: [
                    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
                    'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800'
                ]
            },
            {
                name: 'Tropical Beach House',
                description: 'Wake up to the sound of waves in this beautiful beachside retreat. Designed with open-plan layouts, natural materials, and private loungers on the shore. Features a beautiful terrace, barbecue grill, and local water sports guides included.',
                price: 9500,
                location: 'Goa, India',
                bedrooms: 3,
                bathrooms: 2,
                area: 2200,
                type: 'Beach House',
                rating: 4.6,
                images: [
                    'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800',
                    'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=800'
                ]
            },
            {
                name: 'Elegance Penthouse Suite',
                description: 'A luxurious penthouse offering unrivaled views of the Eiffel Tower. Features high-end Parisian decor, private wrap-around terrace, private elevator, and a customized concierge desk. Truly a premier living experience in the city of light.',
                price: 25000,
                location: 'Paris, France',
                bedrooms: 3,
                bathrooms: 3,
                area: 2900,
                type: 'Penthouse',
                rating: 4.9,
                images: [
                    'https://images.unsplash.com/photo-1502672023488-70e25813eb80?w=800',
                    'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=800'
                ]
            },
            {
                name: 'Serene Forest Cabin',
                description: 'A woodsy chalet tucked away in a quiet pine forest, perfect for nature lovers and hikers. Cozy interiors with custom log beds, small fireplace, and large windows looking out into the wilderness. Unwind with fresh mountain air and clear night skies.',
                price: 5000,
                location: 'Manali, India',
                bedrooms: 1,
                bathrooms: 1,
                area: 750,
                type: 'Cabin',
                rating: 4.5,
                images: [
                    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800'
                ]
            },
            {
                name: 'Minimalist Urban Studio',
                description: 'Compact, clean, and highly functional studio apartment. Featuring state-of-the-art smart space-saving furniture, high-speed fiber internet, and sleek design. Located in Tokyo\'s trendy district just steps from the subway.',
                price: 4200,
                location: 'Tokyo, Japan',
                bedrooms: 1,
                bathrooms: 1,
                area: 550,
                type: 'Apartment',
                rating: 4.7,
                images: [
                    'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800'
                ]
            }
        ];

        const propertyMap = new Map();

        // ⭐ Sample reviews
        const sampleReviews = [
            { rating: 5, comment: "Amazing stay!" },
            { rating: 4, comment: "Very comfortable." },
            { rating: 5, comment: "Loved the experience!" },
            { rating: 4, comment: "Worth the price." }
        ];

        for (let p of propertyData) {
            const newProp = await Property.create(p);
            propertyMap.set(p.name, newProp._id);

            for (let r of sampleReviews) {
                const review = await Review.create({
                    propertyId: newProp._id,
                    userId: userMap.get('guest'),
                    username: 'guest',
                    rating: r.rating,
                    comment: `${r.comment} (${p.name})`
                });

                newProp.reviews.push(review._id);
            }

            await newProp.save();
        }

        console.log('Seeded Properties with Reviews.');

        // 📅 Bookings
        for (let b of bookings) {
            let propId = propertyMap.get(b.property);

            if (!propId) {
                const dummyProp = await Property.create({
                    name: b.property,
                    description: 'A standard rental property.',
                    price: 5000,
                    images: []
                });

                propId = dummyProp._id;
                propertyMap.set(b.property, propId);
            }

            let uId = userMap.get(b.username) || userMap.get('guest');

            await Booking.create({
                propertyId: propId,
                propertyName: b.property,
                userId: uId,
                username: b.username || 'guest',
                date: new Date(b.date)
            });
        }

        console.log('Seeded Bookings.');
        console.log('🎉 Data migration complete!');

        process.exit(0);

    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedData();