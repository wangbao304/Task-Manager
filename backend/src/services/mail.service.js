const nodemailer = require("nodemailer");

// Gửi email bằng tài khoản Gmail khai báo trong .env (MAIL_USER, MAIL_PASS = App Password)
// Chưa khai báo thì chỉ in nội dung ra terminal, tiện khi chạy thử trên máy
async function sendMail(to, subject, text) {
  if (!process.env.MAIL_USER || !process.env.MAIL_PASS) {
    console.log(`[Chưa cấu hình email] Gửi tới ${to}: ${text}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS },
  });

  await transporter.sendMail({
    from: `Task Manager <${process.env.MAIL_USER}>`,
    to: to,
    subject: subject,
    text: text,
  });
}

module.exports = { sendMail };
