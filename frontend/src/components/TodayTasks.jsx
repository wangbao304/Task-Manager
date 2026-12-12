import { useEffect, useState } from "react";
import { api } from "../api";
import { STATUS } from "../constants";
import { addDays, formatDate } from "../utils/date";

// Popup hiện ngay sau khi đăng nhập: danh sách việc có hạn chót hôm nay
export default function TodayTasks({ onClose, onViewAll }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Lấy việc có hạn hôm nay (không tính thùng rác)
  useEffect(() => {
    const today = addDays(0);
    api("/tasks?dueFrom=" + today + "&dueTo=" + today + "&limit=100")
      .then((data) => setTasks(data.items))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Đếm số việc chưa xong để hiện ở dòng tóm tắt
  let notDone = 0;
  for (const task of tasks) {
    if (task.status !== "done") notDone++;
  }

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="card modal" onClick={(e) => e.stopPropagation()}>
        <h3>Việc hôm nay</h3>
        <p className="muted today-summary">
          {formatDate(addDays(0))}
          {!loading && tasks.length > 0 && ` · còn ${notDone}/${tasks.length} việc chưa xong`}
        </p>

        {loading && <p className="muted">Đang tải...</p>}

        {!loading && tasks.length === 0 && (
          <p className="empty">Hôm nay không có việc nào đã lên lịch.</p>
        )}

        {!loading && tasks.length > 0 && (
          <ul className="today-list">
            {tasks.map((task) => (
              <li key={task._id} className={task.status === "done" ? "today-item done" : "today-item"}>
                <span className="task-title">{task.title}</span>
                <span className={"badge " + task.status}>{STATUS[task.status]}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="modal-actions">
          {tasks.length > 0 && (
            <button type="button" className="btn-secondary" onClick={onViewAll}>Xem trong danh sách</button>
          )}
          <button type="button" className="btn-primary" onClick={onClose}>Bắt đầu làm việc</button>
        </div>
      </div>
    </div>
  );
}
