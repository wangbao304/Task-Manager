const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");

dotenv.config(); // đọc file .env (trên Vercel thì lấy từ Environment Variables)

const authRoutes = require("./src/routes/auth.routes");
const taskRoutes = require("./src/routes/task.routes");

const app = express();

app.use(cors());
app.use(express.json());

// Kiểm tra API còn sống: mở http://localhost:3000/api
app.get("/api", (req, res) => res.json({ message: "API đang chạy" }));

// Kết nối MongoDB 1 lần, các request sau dùng lại kết nối cũ
let connection = null;
function connectDB() {
  if (!connection) connection = mongoose.connect(process.env.MONGO_URI);
  return connection;
}

// Mọi request đều đợi có kết nối database rồi mới xử lý
app.use(async (req, res, next) => {
  try {
    await connectDB();
    return next();
  } catch (e) {
    connection = null; // lần sau thử kết nối lại
    return next(e);
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

// Bắt các lỗi được chuyển tới bằng next(e)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: "Đã có lỗi hệ thống." });
});

// Chạy trên máy (node server.js) thì mở cổng.
// Trên Vercel không cần: Vercel tự lấy "app" ở dòng module.exports bên dưới.
if (require.main === module) {
  const port = process.env.PORT || 3000;
  connectDB()
    .then(() => {
      console.log("Đã kết nối MongoDB");
      app.listen(port, () => console.log(`API chạy tại http://localhost:${port}`));
    })
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

module.exports = app;
