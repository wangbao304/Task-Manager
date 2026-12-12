const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const mailService = require("./mail.service");

// Tao token chua id va email cua user, het han sau 1 ngay
function createToken(user) {
  return jwt.sign({ id: user._id, email: user.email }, 
    process.env.JWT_SECRET, { expiresIn: "1d" });
}

// tra ket qua tk mk khi tra token
function createResult(user) {
  return {
    token: createToken(user),
    user: { id: user._id, email: user.email },
  };
}

// tra tk mk neu da co nguoi dung
async function register(email, password) {
  const exists = await User.findOne({ email: email });
  if (exists) return null;

  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ email: email, password: hash });
  return createResult(user);
}

// Tra ve { token, user } hoac null sai mk email
async function login(email, password) {
  const user = await User.findOne({ email: email });
  if (!user) return null;

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return null;

  return createResult(user);
}

// lay thong tin user theo id
async function getMe(userId) {
  return User.findById(userId).select("-password -resetCode -resetExpires -resetAttempts");
}

// Quên mật khẩu bước 1: tạo mã 6 số, hạn 15 phút, gửi vào email
// Email chưa đăng ký thì không làm gì (không báo cho người ngoài biết email nào có tài khoản)
async function forgotPassword(email) {
  const user = await User.findOne({ email: email });
  if (!user) return;

  const code = String(crypto.randomInt(100000, 1000000));
  user.resetCode = await bcrypt.hash(code, 10);
  user.resetExpires = new Date(Date.now() + 15 * 60 * 1000);
  user.resetAttempts = 0;
  await user.save();

  await mailService.sendMail(
    email,
    "Mã đặt lại mật khẩu Task Manager",
    "Mã đặt lại mật khẩu của bạn là: " + code + "\nMã có hiệu lực trong 15 phút."
  );
}

// Quên mật khẩu bước 2: kiểm tra mã rồi đổi mật khẩu
// Trả về true nếu đổi thành công, false nếu mã sai / hết hạn / nhập sai quá 5 lần
async function resetPassword(email, code, newPassword) {
  const user = await User.findOne({ email: email });
  if (!user || !user.resetCode) return false;
  if (user.resetExpires < new Date() || user.resetAttempts >= 5) return false;

  const ok = await bcrypt.compare(code, user.resetCode);
  if (!ok) {
    user.resetAttempts = user.resetAttempts + 1;
    await user.save();
    return false;
  }

  user.password = await bcrypt.hash(newPassword, 10);
  user.resetCode = null;
  user.resetExpires = null;
  user.resetAttempts = 0;
  await user.save();
  return true;
}

module.exports = { register, login, getMe, forgotPassword, resetPassword };
