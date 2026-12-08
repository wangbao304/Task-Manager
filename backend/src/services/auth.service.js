const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Tạo token chứa id và email của user, hết hạn sau 1 ngày
function createToken(user) {
  return jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "1d" });
}

// Kết quả trả về cho client: token + thông tin user (không có mật khẩu)
function createResult(user) {
  return {
    token: createToken(user),
    user: { id: user._id, email: user.email },
  };
}

// Trả về { token, user }, hoặc null nếu email đã có người dùng
async function register(email, password) {
  const exists = await User.findOne({ email: email });
  if (exists) return null;

  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ email: email, password: hash });
  return createResult(user);
}

// Trả về { token, user }, hoặc null nếu sai email / mật khẩu
async function login(email, password) {
  const user = await User.findOne({ email: email });
  if (!user) return null;

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return null;

  return createResult(user);
}

// Lấy thông tin user theo id (bỏ trường password)
async function getMe(userId) {
  return User.findById(userId).select("-password");
}

module.exports = { register, login, getMe };
