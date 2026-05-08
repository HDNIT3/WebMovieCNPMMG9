class ForgotPasswordResponseDto {
    constructor(success, message, data) {
        this.success = success;
        this.message = message;
        this.data = data;
    }
    static ok() {
        return new ForgotPasswordResponseDto(true, 'Đã gửi mã OTP đặt lại mật khẩu. Vui lòng kiểm tra email (hiệu lực 5 phút).', null);
    }
    static fail(message) {
        return new ForgotPasswordResponseDto(false, message, null);
    }
}

module.exports = ForgotPasswordResponseDto;