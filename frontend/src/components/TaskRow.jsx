import { STATUS } from "../constants";
import { formatDate, isOverdue, isToday } from "../utils/date";

// Một dòng công việc. inTrash = true thì hiện nút Khôi phục / Xoá vĩnh viễn
export default function TaskRow({ task, inTrash, onToggle, onEdit, onDelete, onRestore, onDestroy }) {
  const done = task.status === "done";
  const overdue = isOverdue(task);

  // Nhãn: việc quá hạn hiện "Quá hạn" màu đỏ, còn lại hiện trạng thái
  let badgeClass = "badge " + task.status;
  let badgeText = STATUS[task.status];
  if (overdue) {
    badgeClass = "badge overdue";
    badgeText = "Quá hạn";
  }

  // Màu ngày: quá hạn = đỏ, hôm nay = xanh
  let dueClass = "due";
  if (overdue) dueClass = "due overdue";
  else if (isToday(task)) dueClass = "due today";

  return (
    <li className={done ? "task-row done" : "task-row"}>
      <div className="task-main">
        <input
          type="checkbox"
          className="checkbox"
          aria-label="Đánh dấu hoàn thành"
          checked={done}
          disabled={inTrash}
          onChange={() => onToggle(task)}
        />
        <div className="task-text">
          <span className="task-title">{task.title}</span>
          {task.description && <span className="task-desc">{task.description}</span>}
        </div>
      </div>

      <div className="task-meta">
        <span className={badgeClass}>{badgeText}</span>
        <span className={dueClass}>{formatDate(task.dueDate)}</span>
        <div className="task-actions">
          {inTrash ? (
            <>
              <button className="btn-link" onClick={() => onRestore(task)}>Khôi phục</button>
              <button className="btn-link danger" onClick={() => onDestroy(task)}>Xoá vĩnh viễn</button>
            </>
          ) : (
            <>
              <button className="btn-link" onClick={() => onEdit(task)}>Sửa</button>
              <button className="btn-link danger" onClick={() => onDelete(task)}>Xoá</button>
            </>
          )}
        </div>
      </div>
    </li>
  );
}
