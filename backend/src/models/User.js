const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }, // mật khẩu đã mã hoá
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
