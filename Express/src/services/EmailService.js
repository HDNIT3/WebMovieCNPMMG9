const sendEmail = require('../config/mailer');

const EmailService = {
  sendRegisterOtp: async (toEmail, otp) => {
    const subject = '[Movie App] Mã OTP kích hoạt tài khoản';

    const text =
      `Xin chào!\n\n` +
      `Mã OTP kích hoạt tài khoản của bạn là: ${otp}\n` +
      `Mã có hiệu lực trong 5 phút.\n\n` +
      `Nếu bạn không thực hiện yêu cầu này, hãy bỏ qua email này.\n\n` +
      `Trân trọng,\nMovie App Team`;

    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;
                    border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
          <div style="background: #1a1a2e; padding: 24px; text-align: center;">
            <h1 style="color: #e94560; margin: 0; font-size: 24px;">🎬 Movie App</h1>
          </div>
          <div style="padding: 32px;">
            <h2 style="color: #333; margin-top: 0;">Kích hoạt tài khoản</h2>
            <p style="color: #555; line-height: 1.6;">
              Xin chào! Đây là mã OTP để xác minh địa chỉ email và kích hoạt tài khoản của bạn:
            </p>
            <div style="background: #f4f4f4; border-radius: 8px; padding: 20px; text-align: center; margin: 24px 0;">
              <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #1a1a2e;">
                ${otp}
              </span>
            </div>
            <p style="color: #888; font-size: 13px;">
              ⏱ Mã có hiệu lực trong <strong>5 phút</strong>.
            </p>
            <p style="color: #888; font-size: 13px;">
              Nếu bạn không thực hiện yêu cầu này, hãy bỏ qua email này.
            </p>
          </div>
          <div style="background: #f9f9f9; padding: 16px; text-align: center; font-size: 12px; color: #aaa;">
            © 2025 Movie App Team — Group 09
          </div>
        </div>`;

    await sendEmail(toEmail, subject, text, html);
  },
  sendResetOtp: async (toEmail, otp) => {
    const subject = '[Movie App] Mã OTP đặt lại mật khẩu';
    const text =
      `Xin chào!\n\n` +
      `Mã OTP đặt lại mật khẩu của bạn là: ${otp}\n` +
      `Mã có hiệu lực trong 5 phút.\n\n` +
      `Nếu bạn không thực hiện yêu cầu này, hãy bỏ qua email này.\n\n` +
      `Trân trọng,\nMovie App Team`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;
                  border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
        <div style="background: #1a1a2e; padding: 24px; text-align: center;">
          <h1 style="color: #e94560; margin: 0; font-size: 24px;">🎬 Movie App</h1>
        </div>
        <div style="padding: 32px;">
          <h2 style="color: #333; margin-top: 0;">Đặt lại mật khẩu</h2>
          <p style="color: #555; line-height: 1.6;">
            Xin chào! Đây là mã OTP để đặt lại mật khẩu của bạn:
          </p>
          <div style="background: #f4f4f4; border-radius: 8px; padding: 20px; text-align: center; margin: 24px 0;">
            <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #1a1a2e;">
              ${otp}
            </span>
          </div>
          <p style="color: #888; font-size: 13px;">
            ⏱ Mã có hiệu lực trong <strong>5 phút</strong>.
          </p>
          <p style="color: #888; font-size: 13px;">
            Nếu bạn không thực hiện yêu cầu này, hãy bỏ qua email này.
          </p>
        </div>
        <div style="background: #f9f9f9; padding: 16px; text-align: center; font-size: 12px; color: #aaa;">
          © 2025 Movie App Team — Group 09
        </div>
      </div>`;
    await sendEmail(toEmail, subject, text, html);
  }

};

module.exports = EmailService;