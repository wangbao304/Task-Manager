const authService = require("../services/auth.service");

// POST /api/auth/register
async function register(req, res, next) {
  try {
    const body = req.body || {};
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) return res.status(400).json({ message: "Vui lòng nhập email và mật khẩu." });
    if (!email.includes("@")) return res.status(400).json({ message: "Email không hợp lệ." });
    if (password.length < 6) return res.status(400).json({ message: "Mật khẩu tối thiểu 6 ký tự." });

    const result = await authService.register(email, password);
    if (!result) return res.status(400).json({ message: "Email đã được sử dụng." });

    return res.status(201).json(result);
  } catch (e) {
    return next(e);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const body = req.body || {};
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) return res.status(400).json({ message: "Vui lòng nhập email và mật khẩu." });

    const result = await authService.login(email, password);
    if (!result) return res.status(401).json({ message: "Sai email hoặc mật khẩu." });

    return res.json(result);
  } catch (e) {
    return next(e);
  }
}

// GET /api/auth/me  (cần token) - xem thông tin tài khoản đang đăng nhập
async function getMe(req, res, next) {
  try {
    // req.user được middleware auth lấy ra từ token
    const user = await authService.getMe(req.user.id);
    if (!user) return res.status(404).json({ message: "Không tìm thấy tài khoản." });

    return res.json(user);
  } catch (e) {
    return next(e);
  }
}

module.exports = { register, login, getMe };
