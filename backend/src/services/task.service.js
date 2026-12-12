const mongoose = require("mongoose");
const Task = require("../models/Task");

// Lấy danh sách công việc của user: lọc, sắp xếp và phân trang
// query: status, dueFrom, dueTo, overdue, trash, sort, page, limit
async function getTasks(userId, query) {
  let page = Number(query.page) || 1;
  let limit = Number(query.limit) || 20;
  if (page < 1) page = 1;
  if (limit < 1 || limit > 100) limit = 20;

  const filter = { user: userId };

  // Thùng rác: chỉ lấy việc đã xoá. Ngược lại: lấy việc chưa xoá
  if (query.trash === "true") filter.deleted = true;
  else filter.deleted = { $ne: true }; // $ne = "khác"

  // Trạng thái. Nếu xem "quá hạn" mà không chọn trạng thái thì bỏ việc đã hoàn thành
  if (query.status) filter.status = query.status;
  else if (query.overdue === "true") filter.status = { $ne: "done" };

  // Hạn chót trong khoảng ngày
  if (query.dueFrom || query.dueTo) {
    filter.dueDate = {};
    if (query.dueFrom) filter.dueDate.$gte = new Date(query.dueFrom); // từ ngày
    if (query.dueTo) filter.dueDate.$lte = new Date(query.dueTo + "T23:59:59Z"); // đến hết ngày
  }

  // Sắp xếp (1 = tăng dần, -1 = giảm dần)
  let sort = { hasDueDate: -1, dueDate: 1, createdAt: -1 }; // mặc định: hạn chót gần nhất lên đầu
  if (query.sort === "newest") sort = { createdAt: -1 };
  if (query.sort === "title") sort = { title: 1 };

  // .exec() cho 2 câu truy vấn chạy cùng lúc, rồi mới await lấy kết quả
  // (await từng câu thì câu sau phải đợi câu trước xong -> chậm gấp đôi)
  const tasksQuery = Task.find(filter)
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(limit)
    .exec();
  const totalQuery = Task.countDocuments(filter).exec();
  const tasks = await tasksQuery;
  const total = await totalQuery;

  return { items: tasks, total: total, page: page, totalPages: Math.ceil(total / limit) || 1 };
}

// Các hàm dưới trả về null nếu không tìm thấy công việc của user này
async function getTask(userId, id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Task.findOne({ _id: id, user: userId });
}

async function createTask(userId, data) {
  data.user = userId; // gắn người tạo cho công việc
  data.hasDueDate = Boolean(data.dueDate);
  return Task.create(data);
}

async function updateTask(userId, id, data) {
  if (!mongoose.isValidObjectId(id)) return null;
  if (data.dueDate !== undefined) data.hasDueDate = Boolean(data.dueDate);
  return Task.findOneAndUpdate({ _id: id, user: userId }, data, { new: true });
}

// Xoá = chuyển vào thùng rác
async function deleteTask(userId, id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Task.findOneAndUpdate({ _id: id, user: userId }, { deleted: true }, { new: true });
}

// Khôi phục từ thùng rác
async function restoreTask(userId, id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Task.findOneAndUpdate({ _id: id, user: userId }, { deleted: false }, { new: true });
}

// Xoá vĩnh viễn (chỉ xoá được việc đang ở trong thùng rác)
async function destroyTask(userId, id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Task.findOneAndDelete({ _id: id, user: userId, deleted: true });
}

// Đếm số việc cho từng mục
async function countTasks(userId, today) {
  const start = new Date(today); // 00:00 hôm nay
  const end = new Date(today + "T23:59:59Z"); // hết hôm nay
  const weekEnd = new Date(end);
  weekEnd.setUTCDate(weekEnd.getUTCDate() + 6); // hết ngày thứ 7 (tính cả hôm nay)

  const notDeleted = { $ne: true };

  // Gửi cả 5 câu đếm cùng lúc (.exec()), sau đó mới await từng kết quả
  const allQuery = Task.countDocuments({ user: userId, deleted: notDeleted }).exec();
  const overdueQuery = Task.countDocuments({
    user: userId,
    deleted: notDeleted,
    status: { $ne: "done" },
    dueDate: { $lt: start },
  }).exec();
  const todayQuery = Task.countDocuments({ user: userId, deleted: notDeleted, dueDate: { $gte: start, $lte: end } }).exec();
  const weekQuery = Task.countDocuments({ user: userId, deleted: notDeleted, dueDate: { $gte: start, $lte: weekEnd } }).exec();
  const trashQuery = Task.countDocuments({ user: userId, deleted: true }).exec();

  return {
    all: await allQuery,
    overdue: await overdueQuery,
    today: await todayQuery,
    week: await weekQuery,
    trash: await trashQuery,
  };
}

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask, restoreTask, destroyTask, countTasks };
