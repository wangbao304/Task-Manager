const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Tao token chua id va email cua user, het han sau 1 ngay
function createToken(user) {
  return jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "1d" });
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
  return User.findById(userId).select("-password");
}

module.exports = { register, login, getMe };
