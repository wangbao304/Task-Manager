import { useState } from "react";
import { STATUS } from "../constants";
import { addDays, formatDate } from "../utils/date";

// Popup thêm / sửa công việc. task = null là thêm mới
export default function TaskForm({ task, onSave, onClose }) {
  const [title, setTitle] = useState(task ? task.title : "");
  const [description, setDescription] = useState(task ? task.description : "");
  const [status, setStatus] = useState(task ? task.status : "todo");
  const [dueDate, setDueDate] = useState(task && task.dueDate ? task.dueDate.slice(0, 10) : "");
  const [error, setError] = useState("");

  // Hạn chót trước hôm nay mà việc chưa xong -> hiện cảnh báo
  const isPastDate = dueDate !== "" && dueDate < addDays(0) && status !== "done";

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await onSave({ title, description, status, dueDate: dueDate || null });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="modal-bg" onClick={onClose}>
      {/* stopPropagation: bấm trong form thì không đóng popup */}
      <form className="card modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <h3>{task ? "Sửa công việc" : "Thêm công việc"}</h3>

        <label htmlFor="task-title">Tiêu đề</label>
        <input id="task-title" value={title} onChange={(e) => setTitle(e.target.value)} required autoFocus />

        <label htmlFor="task-desc">Mô tả</label>
        <textarea id="task-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows="3" />

        <div className="form-row">
          <div>
            <label htmlFor="task-status">Trạng thái</label>
            <select id="task-status" value={status} onChange={(e) => setStatus(e.target.value)}>
              {Object.keys(STATUS).map((key) => (
                <option key={key} value={key}>{STATUS[key]}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="task-due">Hạn chót</label>
            <input
              id="task-due"
              type="date"
              className={isPastDate ? "input-warning" : ""}
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </div>

        {isPastDate && (
          <p className="warning">
            ⚠ Hạn chót {formatDate(dueDate)} đã qua. Công việc này sẽ bị tính là quá hạn.
          </p>
        )}

        {error && <p className="error">{error}</p>}

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>Huỷ</button>
          <button type="submit" className="btn-primary">{task ? "Lưu" : "Thêm"}</button>
        </div>
      </form>
    </div>
  );
}
