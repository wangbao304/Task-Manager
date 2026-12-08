// Đổi Date thành chuỗi "YYYY-MM-DD" theo giờ máy người dùng
export function toDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Ngày hôm nay cộng thêm n ngày (n = -1 là hôm qua)
export function addDays(n) {
  const date = new Date();
  date.setDate(date.getDate() + n);
  return toDateString(date);
}

// "2026-12-20..." -> "20/12/2026", không có hạn -> "—"
export function formatDate(dueDate) {
  if (!dueDate) return "—";
  const parts = dueDate.slice(0, 10).split("-");
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

// Hạn chót là hôm nay
export function isToday(task) {
  return Boolean(task.dueDate) && task.dueDate.slice(0, 10) === addDays(0);
}

// Quá hạn: có hạn chót, hạn trước hôm nay và chưa hoàn thành
export function isOverdue(task) {
  if (!task.dueDate || task.status === "done") return false;
  return task.dueDate.slice(0, 10) < addDays(0);
}
