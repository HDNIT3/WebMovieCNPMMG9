const AuthService = require('../services/AuthService');
const RegisterResponseDto  = require('../dtos/response/RegisterResponseDto');
const VerifyOtpResponseDto = require('../dtos/response/VerifyOtpResponseDto');

const AuthController = {
    register: async (req, res) => {
        try {
            await AuthService.register(req.dto);
            return res.status(201).json(RegisterResponseDto.ok());
        } catch (error) {
            return res.status(error.statusCode || 500).json(
                RegisterResponseDto.fail(error.message || 'Đã xảy ra lỗi. Vui lòng thử lại.')
            );
        }
    },

    verifyOtp: async (req, res) => {
        try {
            await AuthService.verifyOtp(req.dto);
            return res.status(200).json(VerifyOtpResponseDto.ok());
        } catch (error) {
            return res.status(error.statusCode || 500).json(
                VerifyOtpResponseDto.fail(error.message || 'Đã xảy ra lỗi. Vui lòng thử lại.')
            );
        }
    }
};

module.exports = AuthController;