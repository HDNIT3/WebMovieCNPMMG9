const RegisterRequestDto  = require('../dtos/request/RegisterRequestDto');
const VerifyOtpRequestDto = require('../dtos/request/VerifyOtpRequestDto');

const validationError = (res, errors) => {
    return res.status(400).json({
        success: false,
        message: 'Dữ liệu đầu vào không hợp lệ.',
        errors
    });
};

const validateRegister = (req, res, next) => {
    const dto    = new RegisterRequestDto(req.body);
    const errors = dto.validate();

    if (errors.length > 0) return validationError(res, errors);

    req.dto = dto;
    next();
};

const validateVerifyOtp = (req, res, next) => {
    const dto    = new VerifyOtpRequestDto(req.body);
    const errors = dto.validate();

    if (errors.length > 0) return validationError(res, errors);

    req.dto = dto;
    next();
};

module.exports = { validateRegister, validateVerifyOtp };
