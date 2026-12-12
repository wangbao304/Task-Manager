const authService = require("../services/auth.service");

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

// tra thong tin tk = token
async function getMe(req, res, next) {
  try {
    // req.user đuoc middleware auth lay ra tu token
    const user = await authService.getMe(req.user.id);
    if (!user) return res.status(404).json({ message: "Không tìm thấy tài khoản." });

    return res.json(user);
  } catch (e) {
    return next(e);
  }
}

// Quên mật khẩu: gửi mã về email
// Luôn trả cùng một câu trả lời, dù email có tài khoản hay không
async function forgotPassword(req, res, next) {
  try {
    const body = req.body || {};
    const email = String(body.email || "").trim().toLowerCase();
    if (!email || !email.includes("@")) return res.status(400).json({ message: "Email không hợp lệ." });

    await authService.forgotPassword(email);
    return res.json({ message: "Nếu email đã đăng ký, mã đặt lại mật khẩu đã được gửi." });
  } catch (e) {
    return next(e);
  }
}

// Đặt lại mật khẩu bằng mã trong email
async function resetPassword(req, res, next) {
  try {
    const body = req.body || {};
    const email = String(body.email || "").trim().toLowerCase();
    const code = String(body.code || "").trim();
    const password = String(body.password || "");

    if (!email || !code || !password) return res.status(400).json({ message: "Vui lòng nhập đủ email, mã và mật khẩu mới." });
    if (password.length < 6) return res.status(400).json({ message: "Mật khẩu tối thiểu 6 ký tự." });

    const ok = await authService.resetPassword(email, code, password);
    if (!ok) return res.status(400).json({ message: "Mã không đúng hoặc đã hết hạn." });

    return res.json({ message: "Đổi mật khẩu thành công. Vui lòng đăng nhập lại." });
  } catch (e) {
    return next(e);
  }
}

module.exports = { register, login, getMe, forgotPassword, resetPassword };
