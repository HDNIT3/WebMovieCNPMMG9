const User = require('../models/user');
const UserResponseDto = require('../dtos/response/UserResponseDto');

const UserService = {
    getProfile: async (userId) => {
        const user = await User.findById(userId).select('-password');
        if (!user) {
            const err = new Error('Người dùng không tồn tại.');
            err.statusCode = 404;
            throw err;
        }
        return UserResponseDto.fromUser(user);
    },
    updateProfile: async (userId, dto) => {
        const user = await User.findById(userId);
        if (!user) {
            const err = new Error('Người dùng không tồn tại.');
            err.statusCode = 404;
            throw err;
        }

        if (dto.phoneNumber !== undefined && dto.phoneNumber !== user.phoneNumber) {
            const existed = await User.findOne({
                phoneNumber: dto.phoneNumber,
                _id: { $ne: userId }
            });
            if (existed) {
                const err = new Error('Số điện thoại đã được sử dụng.');
                err.statusCode = 409;
                throw err;
            }
        }

        const update = {};
        if (dto.firstName !== undefined) update.firstName = dto.firstName;
        if (dto.lastName !== undefined) update.lastName = dto.lastName;
        if (dto.address !== undefined) update.address = dto.address;
        if (dto.phoneNumber !== undefined) update.phoneNumber = dto.phoneNumber;

        if (Object.keys(update).length === 0) {
            const err = new Error('Không có dữ liệu để cập nhật.');
            err.statusCode = 400;
            throw err;
        }

        await User.updateOne({ _id: userId }, { $set: update });

        const updated = await User.findById(userId).select('-password');
        return UserResponseDto.fromUser(updated);
    }
};

module.exports = UserService;