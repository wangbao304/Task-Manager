const jwt = require("jsonwebtoken");

// Kiểm tra token trong header: "Authorization: Bearer <token>"
function auth(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  if (!token) return res.status(401).json({ 
    message: "Vui lòng đăng nhập." });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET); // req.user = { id, email }
    return next();
  } catch {
    return res.status(401).json({ message: "Phiên đăng nhập không hợp lệ." });
  }
}

module.exports = auth;
