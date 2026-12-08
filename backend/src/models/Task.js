const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    status: { type: String, enum: ["todo", "doing", "done"], default: "todo" },
    dueDate: { type: Date, default: null },
    hasDueDate: { type: Boolean, default: false }, // dùng để sắp xếp: việc không có hạn nằm cuối
    deleted: { type: Boolean, default: false }, // true = đang nằm trong thùng rác
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // người tạo
  },
  { timestamps: true }
);

module.exports = mongoose.model("Task", taskSchema);
