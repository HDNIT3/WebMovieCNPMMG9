const express = require('express');
const router = express.Router();
const authRouter = require('./AuthRouter');
const userRouter = require('./UserRouter');
const movieRouter = require('./MovieRouter');
const genreRouter = require('./GenreRouter');
const showtimeRouter = require('./ShowtimeRouter');
const promotionRouter = require('./PromotionRouter');
const serviceRouter = require('./ServiceRouter');
const initWebRoute = (app) => {
    router.get('/', (req, res) => {
        return res.json({ success: true, message: 'Movie App API đang hoạt động.' });
    });

    app.use('/auth', authRouter);

    app.use('/user', userRouter);

    app.use('/movies', movieRouter);

    app.use('/genres', genreRouter);

    app.use('/showtimes', showtimeRouter);

    app.use('/promotions', promotionRouter);

    app.use('/services', serviceRouter);

    app.use('/', router);
};

module.exports = initWebRoute;