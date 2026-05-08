const express = require('express');
const router = express.Router();
const authRouter = require('./AuthRouter');
const userRouter = require('./UserRouter');
const initWebRoute = (app) => {
    // Health check
    router.get('/', (req, res) => {
        return res.json({ success: true, message: 'Movie App API đang hoạt động.' });
    });

    // Auth routes
    app.use('/auth', authRouter);

    app.use('/user', userRouter);

    // Mount main router
    app.use('/', router);
};

module.exports = initWebRoute;