const taskService = require("../services/task.service");

const STATUSES = ["todo", "doing", "done"];

// Chỉ lấy những trường được phép từ body (không cho client tự đặt "user")
function getTaskData(body) {
  return {
    title: body.title,
    description: body.description,
    status: body.status,
    dueDate: body.dueDate,
  };
}

async function getTasks(req, res, next) {
  try {
    const result = await taskService.getTasks(req.user.id, req.query);
    return res.json(result);
  } catch (e) {
    return next(e);
  }
}

async function getTask(req, res, next) {
  try {
    const task = await taskService.getTask(req.user.id, req.params.id);
    if (!task) return res.status(404).json({ message: "Không tìm thấy công việc." });

    return res.json(task);
  } catch (e) {
    return next(e);
  }
}

async function createTask(req, res, next) {
  try {
    const data = getTaskData(req.body || {});
    if (!data.title) return res.status(400).json({ message: "Vui lòng nhập tiêu đề." });
    if (data.status && !STATUSES.includes(data.status)) {
      return res.status(400).json({ message: "Trạng thái không hợp lệ." });
    }

    const task = await taskService.createTask(req.user.id, data);
    return res.status(201).json(task);
  } catch (e) {
    return next(e);
  }
}

async function updateTask(req, res, next) {
  try {
    const data = getTaskData(req.body || {});
    if (data.title === "") return res.status(400).json({ message: "Vui lòng nhập tiêu đề." });
    if (data.status && !STATUSES.includes(data.status)) {
      return res.status(400).json({ message: "Trạng thái không hợp lệ." });
    }

    const task = await taskService.updateTask(req.user.id, req.params.id, data);
    if (!task) return res.status(404).json({ message: "Không tìm thấy công việc." });

    return res.json(task);
  } catch (e) {
    return next(e);
  }
}

// chuyen vao thung rac
async function deleteTask(req, res, next) {
  try {
    const task = await taskService.deleteTask(req.user.id, req.params.id);
    if (!task) return res.status(404).json({ message: "Không tìm thấy công việc." });

    return res.json({ message: "Đã chuyển vào thùng rác." });
  } catch (e) {
    return next(e);
  }
}

// khoi phuc tu thung rac
async function restoreTask(req, res, next) {
  try {
    const task = await taskService.restoreTask(req.user.id, req.params.id);
    if (!task) return res.status(404).json({ message: "Không tìm thấy công việc." });

    return res.json(task);
  } catch (e) {
    return next(e);
  }
}

// xoa vv
async function destroyTask(req, res, next) {
  try {
    const task = await taskService.destroyTask(req.user.id, req.params.id);
    if (!task) return res.status(404).json({ message: "Không tìm thấy công việc trong thùng rác." });

    return res.json({ message: "Đã xoá vĩnh viễn." });
  } catch (e) {
    return next(e);
  }
}

// so trang
async function countTasks(req, res, next) {
  try {
    let today = String(req.query.today || "").slice(0, 10);
    // khong gui hoac gui sai thi dung ngay cua server
    if (!today || isNaN(new Date(today).getTime())) today = new Date().toISOString().slice(0, 10);

    const counts = await taskService.countTasks(req.user.id, today);
    return res.json(counts);
  } catch (e) {
    return next(e);
  }
}

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask, restoreTask, destroyTask, countTasks };
