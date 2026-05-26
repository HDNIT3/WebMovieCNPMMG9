require('dotenv').config();
const express = require('express');
const cors = require('cors');
const configViewEngine = require('./config/viewEngine');
const initWebRoute = require('./route/AppRouter');
const connectDB = require('./config/configdb');
const cookieParser = require('cookie-parser');

require('./config/redis');

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use((req, res, next) => {
    console.log(`[FE Connected] ${req.method} ${req.url}`);
    next();
});

const startServer = async () => {
    await connectDB();

    configViewEngine(app);
    initWebRoute(app);

    const port = process.env.PORT || 3000;

    app.listen(port, () => {
        console.log(`[Server] Backend đang chạy trên cổng: ${port}`);
    });
};

startServer();