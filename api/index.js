// Vercel chạy file này cho mọi request bắt đầu bằng /api
// File chỉ lấy lại app Express đã viết trong thư mục backend
module.exports = require("../backend/server");
