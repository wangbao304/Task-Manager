const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    status: { type: String, enum: ["todo", "doing", "done"], default: "todo" },
    dueDate: { type: Date, default: null },
    hasDueDate: { type: Boolean, default: false }, // dung de sap xep: viec khong co thoi han sap xep cuoi cung
    deleted: { type: Boolean, default: false }, // true: thung rac
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Task", taskSchema);
