import express from 'express';
import configViewEngine from './config/viewEngine';
import initWebRoute from './route/AppRouter';
import connectDB from './config/configdb';
import redisClient from './config/redis';
require('dotenv').config();

// const sendEmail = require('./config/mailer');

// (async () => {
//     try {
//         await sendEmail(
//             "nguyenhuynh.663459@gmail.com", // đổi mail
//             "Test Email",
//             "Hello, gửi mail thành công"
//         );
//         console.log("Gửi mail thành công");
//     } catch (err) {
//         console.log("Lỗi gửi mail:", err);
//     }
// })();

// code mẫu để test mail

let app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const startServer = async () => {
    await connectDB();
    
    configViewEngine(app);
    initWebRoute(app);

    let port = process.env.PORT || 6969;

    app.listen(port, () => {
        console.log("Backend đang chạy trên cổng: " + port);
    });
};

startServer();