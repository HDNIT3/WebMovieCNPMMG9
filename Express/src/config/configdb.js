require('dotenv').config();

const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const mongoUri = process.env.MONGO_URI;
        if (!mongoUri) {
            throw new Error('Lỗi kết nối MongoDB: MONGO_URI không được định nghĩa trong biến môi trường.');
        }

        await mongoose.connect(mongoUri);
        console.log('Kết nối MongoDB thành công');
    } catch (error) {
        console.error('Lỗi kết nối MongoDB:', error);
        throw error;
    }
};

module.exports = connectDB;