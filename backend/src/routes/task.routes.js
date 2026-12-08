const router = require("express").Router();
const taskController = require("../controllers/task.controller");
const auth = require("../middleware/auth");

// Mọi route đều cần đăng nhập (đi qua middleware auth trước)
router.get("/", auth, taskController.getTasks);
router.get("/counts", auth, taskController.countTasks); // phải đặt trước "/:id"
router.get("/:id", auth, taskController.getTask);
router.post("/", auth, taskController.createTask);
router.patch("/:id", auth, taskController.updateTask);
router.delete("/:id", auth, taskController.deleteTask); // vào thùng rác
router.patch("/:id/restore", auth, taskController.restoreTask); // khôi phục
router.delete("/:id/permanent", auth, taskController.destroyTask); // xoá vĩnh viễn

module.exports = router;
