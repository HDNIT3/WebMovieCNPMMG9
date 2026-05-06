import express from 'express';

let router = express.Router();

let initWebRoute = (app) => {
    
    router.get('/',(req, res) => {
        return res.send('Kết nối thành công');
    });

    


    return app.use("/", router);
}

module.exports = initWebRoute;