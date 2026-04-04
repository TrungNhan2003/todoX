import nodemailer from 'nodemailer';
import AppError from '../utils/AppError.js';
import logger from '../utils/logger.js';

// Create SMTP transporter
const createTransporter = () => {
  const host = process.env.SMTP_HOST || 'smtp.mailtrap.io';
  const port = parseInt(process.env.SMTP_PORT || '587');
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    logger.error('[Email] SMTP_USER and SMTP_PASS must be set in .env');
    throw AppError.internal('Cấu hình email chưa đầy đủ');
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // true for 465, false for other ports
    auth: {
      user,
      pass,
    },
  });
};

/**
 * Send email via SMTP
 */
const sendEmail = async (to, subject, html) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `"${process.env.SMTP_FROM_NAME || 'TodoX'}" <${process.env.SMTP_FROM_EMAIL || 'noreply@todox.com'}>`,
    to,
    subject,
    html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    logger.info(`Email sent to ${to} via SMTP (message_id: ${info.messageId})`);
    return info;
  } catch (error) {
    logger.error(`[Email] Failed to send email to ${to}: ${error.message}`);
    throw new Error(`Email sending failed: ${error.message}`);
  }
};

/**
 * Send verification email
 */
export const sendVerificationEmail = async (email, fullName, verificationToken) => {
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const verificationLink = `${frontendUrl}/verify?token=${verificationToken}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Chào ${fullName},</h2>
      <p style="color: #555; font-size: 16px; line-height: 1.6;">
        Cảm ơn bạn đã đăng ký tài khoản tại <strong>TodoX</strong>.
        Vui lòng nhấn vào nút bên dưới để xác thực tài khoản của bạn:
      </p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${verificationLink}"
           style="background-color: #3b82f6; color: white; padding: 14px 28px;
                  text-decoration: none; border-radius: 8px; font-size: 16px;
                  font-weight: bold; display: inline-block;">
          Xác thực tài khoản
        </a>
      </div>
      <p style="color: #555; font-size: 14px; line-height: 1.6;">
        Hoặc copy và paste đường link sau vào trình duyệt:
      </p>
      <p style="color: #3b82f6; font-size: 14px; word-break: break-all;">
        ${verificationLink}
      </p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
      <p style="color: #999; font-size: 12px;">
        Nếu bạn không đăng ký tài khoản tại TodoX, vui lòng bỏ qua email này.
      </p>
    </div>
  `;

  try {
    await sendEmail(email, 'Xác thực tài khoản TodoX', html);
    return { success: true };
  } catch (error) {
    logger.error(`[Mailtrap] Failed to send verification email to ${email}: ${error.message}`);

    // In development, log the link so dev can still test
    if (process.env.NODE_ENV === 'development') {
      logger.warn(`[DEV MODE] Verification link for ${email}: ${verificationLink}`);
      return { success: true, devMode: true, verificationLink };
    }

    throw AppError.internal('Không thể gửi email xác thực. Vui lòng thử lại sau.');
  }
};

/**
 * Send welcome email after verification
 */
export const sendWelcomeEmail = async (email, fullName) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Chào ${fullName}! 🎉</h2>
      <p style="color: #555; font-size: 16px; line-height: 1.6;">
        Tài khoản của bạn đã được xác thực thành công.
        Chào mừng bạn đến với <strong>TodoX</strong>!
      </p>
      <p style="color: #555; font-size: 16px; line-height: 1.6;">
        Bây giờ bạn có thể bắt đầu quản lý công việc và dự án của mình.
      </p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
      <p style="color: #999; font-size: 12px;">
        Đây là email tự động, vui lòng không trả lời.
      </p>
    </div>
  `;

  try {
    await sendEmail(email, 'Chào mừng bạn đến với TodoX! 🎉', html);
    return { success: true };
  } catch (error) {
    logger.error(`[Mailtrap] Failed to send welcome email to ${email}: ${error.message}`);
    // Don't throw - welcome email is not critical
    return { success: false };
  }
};

export default {
  sendVerificationEmail,
  sendWelcomeEmail,
};
