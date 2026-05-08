require('dotenv').config();
const express = require('express');
const configViewEngine = require('./config/viewEngine');
const initWebRoute = require('./route/AppRouter');
const connectDB = require('./config/configdb');
import cookieParser from 'cookie-parser';
// Redis client kết nối ngay khi import
require('./config/redis');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const startServer = async () => {
    await connectDB();

    configViewEngine(app);
    initWebRoute(app);

    const port = process.env.PORT || 3000;

    app.listen(port, () => {
        console.log(`[Server] Backend đang chạy trên cổng: ${port}`);
        console.log(`[Server] Môi trường: ${process.env.NODE_ENV || 'development'}`);
    });
};

startServer();