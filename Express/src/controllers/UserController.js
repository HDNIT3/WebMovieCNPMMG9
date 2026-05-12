const UserService = require('../services/UserService');
const EditProfileResponseDto = require('../dtos/response/EditProfileResponseDto');
const GetProfileResponseDto = require('../dtos/response/GetProfileResponseDto');    
const UserController = {
    getProfile: async (req, res) => {
        try {
            const data = await UserService.getProfile(req.user.id);
            return res.status(200).json(GetProfileResponseDto.ok(data));
        } catch (error) {
            return res.status(error.statusCode || 500).json(
                GetProfileResponseDto.fail(error.message || 'Đã xảy ra lỗi. Vui lòng thử lại.')
            );
        }
    },
    updateProfile: async (req, res) => {
        try {
            const data = await UserService.updateProfile(req.user.id, req.dto);
            return res.status(200).json(EditProfileResponseDto.ok(data));
        } catch (error) {
            return res.status(error.statusCode || 500).json(
                EditProfileResponseDto.fail(error.message || 'Đã xảy ra lỗi. Vui lòng thử lại.')
            );
        }
    }
};

module.exports = UserController;