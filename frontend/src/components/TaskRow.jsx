import { STATUS } from "../constants";
import { formatDate, isOverdue, isToday } from "../utils/date";
import Icon from "./Icon";

// Một dòng công việc, chia 5 cột: ô tích | tên | trạng thái | hạn chót | thao tác
// inTrash = true thì nút thao tác là Khôi phục / Xoá vĩnh viễn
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
  let dueClass = "col-due due";
  if (overdue) dueClass = "col-due due overdue";
  else if (isToday(task)) dueClass = "col-due due today";

  // Màu cả dòng: xong = nền xám + gạch ngang, quá hạn = viền trái đỏ + nền hồng
  let rowClass = "task-row";
  if (done) rowClass = "task-row done";
  else if (overdue) rowClass = "task-row overdue";

  return (
    <li className={rowClass}>
      <input
        type="checkbox"
        className="checkbox col-check"
        aria-label="Đánh dấu hoàn thành"
        checked={done}
        disabled={inTrash}
        onChange={() => onToggle(task)}
      />

      <div className="col-title task-text">
        <span className="task-title">{task.title}</span>
        {task.description && <span className="task-desc">{task.description}</span>}
      </div>

      <div className="col-status">
        <span className={badgeClass}>{badgeText}</span>
      </div>

      <span className={dueClass}>{formatDate(task.dueDate)}</span>

      <div className="col-actions">
        {inTrash ? (
          <>
            <button className="icon-btn" title="Khôi phục" aria-label="Khôi phục" onClick={() => onRestore(task)}>
              <Icon name="restore_from_trash" />
            </button>
            <button className="icon-btn danger" title="Xoá vĩnh viễn" aria-label="Xoá vĩnh viễn" onClick={() => onDestroy(task)}>
              <Icon name="delete_forever" />
            </button>
          </>
        ) : (
          <>
            <button className="icon-btn" title="Sửa" aria-label="Sửa" onClick={() => onEdit(task)}>
              <Icon name="edit" />
            </button>
            <button className="icon-btn danger" title="Xoá" aria-label="Xoá" onClick={() => onDelete(task)}>
              <Icon name="delete" />
            </button>
          </>
        )}
      </div>
    </li>
  );
}
