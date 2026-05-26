require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const indexRoutes = require('./routes/index');
const authRoutes = require('./routes/auth');
const propertyRoutes = require('./routes/properties');
const bookingRoutes = require('./routes/bookings');

const { checkUser } = require('./middleware/auth');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

connectDB();

app.set('view engine', 'ejs');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(checkUser);
app.use(express.static('public'));

app.use((req, res, next) => {
    console.log(`${req.method} request to ${req.url}`);
    next();
});

app.use('/', indexRoutes);
app.use('/auth', authRoutes);
app.use('/properties', propertyRoutes);
app.use('/bookings', bookingRoutes);

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something broke on the server!');
});

const Message = require('./models/Message');
const User = require('./models/User');

io.on('connection', (socket) => {
    console.log('New client connected');

    socket.on('join', async (username) => {
        socket.username = username;
        const user = await User.findOne({ username });
        socket.isAdmin = user ? user.isAdmin : false;

        let query = {};
        if (!socket.isAdmin) {
            query = { $or: [{ username: username }, { isAdmin: true }] };
        }

        const messages = await Message.find(query).sort({ createdAt: 1 }).limit(50);
        socket.emit('chatHistory', messages);

        for (let [id, s] of io.sockets.sockets) {
            if (s.isAdmin) {
                s.emit('message', { user: 'System', text: `${username} has joined the chat` });
            }
        }
    });

    socket.on('chatMessage', async (msg) => {
        const newMsg = new Message({ username: socket.username, text: msg, isAdmin: socket.isAdmin });
        await newMsg.save();

        if (socket.isAdmin) {
            io.emit('message', { user: socket.username, text: msg, createdAt: newMsg.createdAt });
        } else {
            for (let [id, s] of io.sockets.sockets) {
                if (s.isAdmin || s.username === socket.username) {
                    s.emit('message', { user: socket.username, text: msg, createdAt: newMsg.createdAt });
                }
            }
        }
    });

    socket.on('disconnect', () => {
        if (socket.username) {
            for (let [id, s] of io.sockets.sockets) {
                if (s.isAdmin) {
                    s.emit('message', { user: 'System', text: `${socket.username} has left the chat` });
                }
            }
        }
    });
});

const PORT = 3003;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});