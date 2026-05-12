const RegisterRequestDto  = require('../dtos/request/RegisterRequestDto');
const VerifyOtpRequestDto = require('../dtos/request/VerifyOtpRequestDto');
const ResendOtpRequestDto = require('../dtos/request/ResendOtpRequestDto');
const LoginRequestDto     = require('../dtos/request/LoginRequestDto');
const ForgotPasswordRequestDto = require('../dtos/request/ForgotPasswordRequestDto');
const ResetPasswordRequestDto  = require('../dtos/request/ResetPasswordRequestDto');
const EditProfileRequestDto    = require('../dtos/request/EditProfileRequestDto');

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

const validateResendOtp = (req, res, next) => {
    const dto    = new ResendOtpRequestDto(req.body);
    const errors = dto.validate();

    if (errors.length > 0) return validationError(res, errors);

    req.dto = dto;
    next();
};

const validateLogin = (req, res, next) => {
    const dto    = new LoginRequestDto(req.body);
    const errors = dto.validate();
    if (errors.length > 0) return validationError(res, errors);

    req.dto = dto;
    next();
}

const validateForgotPassword = (req, res, next) => {
    const dto = new ForgotPasswordRequestDto(req.body);
    const errors = dto.validate();
    if (errors.length > 0) return validationError(res, errors);
    req.dto = dto;
    next();
};

const validateResetPassword = (req, res, next) => {
    const dto = new ResetPasswordRequestDto(req.body);
    const errors = dto.validate();
    if (errors.length > 0) return validationError(res, errors);
    req.dto = dto;
    next();
};

const validateEditProfile = (req, res, next) => {
    const dto = new EditProfileRequestDto(req.body);
    const errors = dto.validate();
    if (errors.length > 0) return validationError(res, errors);
    req.dto = dto;
    next();
};

module.exports = { validateRegister, validateVerifyOtp, validateResendOtp, validateLogin, validateForgotPassword, validateResetPassword, validateEditProfile };

