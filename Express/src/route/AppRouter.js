const express = require('express');
const router = express.Router();
const authRouter = require('./AuthRouter');

const initWebRoute = (app) => {
    // Health check
    router.get('/', (req, res) => {
        return res.json({ success: true, message: 'Movie App API đang hoạt động.' });
    });

    // Auth routes
    app.use('/auth', authRouter);

    // Mount main router
    app.use('/', router);
};

module.exports = initWebRoute;