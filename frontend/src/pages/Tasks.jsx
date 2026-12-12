import { useEffect, useState } from "react";
import { api } from "../api";
import Icon from "../components/Icon";
import Pagination from "../components/Pagination";
import Sidebar from "../components/Sidebar";
import TaskForm from "../components/TaskForm";
import TaskRow from "../components/TaskRow";
import TodayTasks from "../components/TodayTasks";
import { DUE_OPTIONS, SORT_OPTIONS, STATUS, VIEWS } from "../constants";
import { addDays } from "../utils/date";

export default function Tasks({ onLogout, showToday }) {
  // Dữ liệu từ server
  const [tasks, setTasks] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [counts, setCounts] = useState(null); // số việc ở sidebar
  const [email, setEmail] = useState("");

  // Bộ lọc
  const [inTrash, setInTrash] = useState(false);
  const [status, setStatus] = useState(""); // "" = tất cả
  const [due, setDue] = useState("all");
  const [dueFrom, setDueFrom] = useState("");
  const [dueTo, setDueTo] = useState("");
  const [sort, setSort] = useState("dueDate");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  // Popup thêm / sửa
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [error, setError] = useState("");

  // Popup "Việc hôm nay": chỉ hiện khi vừa đăng nhập (tải lại trang thì không hiện)
  const [showTodayPopup, setShowTodayPopup] = useState(showToday);

  // Lấy email người dùng 1 lần khi mở trang
  useEffect(() => {
    api("/auth/me")
      .then((user) => setEmail(user.email))
      .catch(() => {});
  }, []);

  // Tải lại danh sách mỗi khi bộ lọc thay đổi
  useEffect(() => {
    loadTasks();
  }, [inTrash, status, due, dueFrom, dueTo, sort, page, limit]);

  function loadTasks() {
    const params = new URLSearchParams();
    params.set("page", page);
    params.set("limit", limit);
    params.set("sort", sort);
    if (inTrash) params.set("trash", "true");
    // Tab "Quá hạn" không phải trạng thái lưu trong database, nên gửi riêng ở dưới
    if (status && status !== "overdue") params.set("status", status);

    // Đổi lựa chọn "Hạn chót" thành khoảng ngày
    if (due === "overdue") {
      params.set("dueTo", addDays(-1));
      params.set("overdue", "true");
    }
    if (due === "today") {
      params.set("dueFrom", addDays(0));
      params.set("dueTo", addDays(0));
    }
    if (due === "week") {
      params.set("dueFrom", addDays(0));
      params.set("dueTo", addDays(6));
    }
    if (due === "custom") {
      if (dueFrom) params.set("dueFrom", dueFrom);
      if (dueTo) params.set("dueTo", dueTo);
    }

    // Tab "Quá hạn": việc chưa xong, hạn chót trước hôm nay
    if (status === "overdue") {
      params.set("overdue", "true");
      const yesterday = addDays(-1);
      if (!params.get("dueTo") || params.get("dueTo") > yesterday) params.set("dueTo", yesterday);
    }

    api("/tasks?" + params.toString())
      .then((data) => {
        setTasks(data.items);
        setTotal(data.total);
        setTotalPages(data.totalPages);
        setError("");
        // Xoá hết việc ở trang cuối -> lùi về trang trước
        if (page > data.totalPages) setPage(data.totalPages);
      })
      .catch((err) => setError(err.message));

    // Cập nhật số đếm ở sidebar
    api("/tasks/counts?today=" + addDays(0))
      .then(setCounts)
      .catch(() => {});
  }

  // ----- Bộ lọc -----
  function selectView(key) {
    setInTrash(key === "trash");
    setDue(key === "trash" ? "all" : key);
    setPage(1);
  }

  function changeStatus(value) {
    setStatus(value);
    setPage(1);
  }

  function changeDue(value) {
    setDue(value);
    setPage(1);
  }

  function clearFilters() {
    setStatus("");
    setDue("all");
    setDueFrom("");
    setDueTo("");
    setSort("dueDate");
    setPage(1);
  }

  // ----- Thêm / sửa -----
  function openAddForm() {
    setEditingTask(null);
    setShowForm(true);
  }

  function openEditForm(task) {
    setEditingTask(task);
    setShowForm(true);
  }

  async function saveTask(data) {
    if (editingTask) {
      await api("/tasks/" + editingTask._id, { method: "PATCH", body: data });
    } else {
      await api("/tasks", { method: "POST", body: data });
    }
    setShowForm(false);
    loadTasks();
  }

  // ----- Hành động trên từng dòng -----
  async function runAction(request) {
    try {
      await request;
      loadTasks();
    } catch (err) {
      setError(err.message);
      loadTasks();
    }
  }

  // Tích / bỏ tích: đổi trên màn hình ngay, không đợi server trả lời
  // Sau đó mới gửi lên server; lỗi thì loadTasks() sẽ đưa về đúng dữ liệu thật
  function toggleDone(task) {
    const newStatus = task.status === "done" ? "todo" : "done";

    const newTasks = tasks.map((item) => {
      if (item._id !== task._id) return item;
      const copy = Object.assign({}, item); // tạo bản sao rồi mới sửa, không sửa trực tiếp state
      copy.status = newStatus;
      return copy;
    });
    setTasks(newTasks);

    runAction(api("/tasks/" + task._id, { method: "PATCH", body: { status: newStatus } }));
  }

  function deleteTask(task) {
    runAction(api("/tasks/" + task._id, { method: "DELETE" }));
  }

  function restoreTask(task) {
    runAction(api("/tasks/" + task._id + "/restore", { method: "PATCH" }));
  }

  function destroyTask(task) {
    if (!confirm(`Xoá vĩnh viễn "${task.title}"? Không thể hoàn tác.`)) return;
    runAction(api("/tasks/" + task._id + "/permanent", { method: "DELETE" }));
  }

  // Tên của mục đang chọn ở sidebar
  const activeView = inTrash ? "trash" : due;
  const currentView = VIEWS.find((v) => v.key === activeView);
  const heading = currentView ? currentView.label : "Công việc";

  return (
    <div className="layout">
      {/* Nền trang trí phía sau, chỉ có ở trang quản lý */}
      <div className="page-bg" />

      <Sidebar active={activeView} counts={counts} onSelect={selectView} />

      <main className="main">
        {/* Tiêu đề + tài khoản + nút thêm */}
        <header className="header">
          <div>
            <h1>{heading}</h1>
            <p>Theo dõi trạng thái, hạn chót và tiến độ công việc cá nhân.</p>
          </div>

          <div className="header-actions">
            <div className="user-pill">
              {email && <span className="muted user-email">{email}</span>}
              {email && <span className="dot">·</span>}
              <button className="btn-link" onClick={onLogout}>Đăng xuất</button>
            </div>
            {!inTrash && (
              <button className="btn-primary" onClick={openAddForm}>
                <Icon name="add" />
                Thêm việc
              </button>
            )}
          </div>
        </header>

        <section className="card board">
          {/* Tab trạng thái */}
          <div className="tabs" role="tablist">
            <button className={status === "" ? "tab active" : "tab"} onClick={() => changeStatus("")}>
              Tất cả
            </button>
            {Object.keys(STATUS).map((key) => (
              <button key={key} className={status === key ? "tab active" : "tab"} onClick={() => changeStatus(key)}>
                {STATUS[key]}
              </button>
            ))}
            {/* Tab màu đỏ để dễ chú ý, kèm số việc quá hạn */}
            <button
              className={status === "overdue" ? "tab tab-overdue active" : "tab tab-overdue"}
              onClick={() => changeStatus("overdue")}
            >
              Quá hạn
              {counts && counts.overdue > 0 && <span className="tab-count">{counts.overdue}</span>}
            </button>
          </div>

          {/* Hạn chót + sắp xếp */}
          <div className="filters">
            <div className="filter-group">
              <label htmlFor="due-filter">Hạn chót:</label>
              <select id="due-filter" value={due} onChange={(e) => changeDue(e.target.value)}>
                {Object.keys(DUE_OPTIONS).map((key) => (
                  <option key={key} value={key}>{DUE_OPTIONS[key]}</option>
                ))}
              </select>

              {due === "custom" && (
                <span className="date-range">
                  <input type="date" value={dueFrom} onChange={(e) => { setDueFrom(e.target.value); setPage(1); }} />
                  →
                  <input type="date" value={dueTo} onChange={(e) => { setDueTo(e.target.value); setPage(1); }} />
                </span>
              )}

              <button className="clear-btn" onClick={clearFilters}>Xoá bộ lọc</button>
            </div>

            <div className="filter-group">
              <label htmlFor="sort-select">Sắp xếp:</label>
              <select id="sort-select" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
                {Object.keys(SORT_OPTIONS).map((key) => (
                  <option key={key} value={key}>{SORT_OPTIONS[key]}</option>
                ))}
              </select>
            </div>
          </div>

          {error && <p className="error">{error}</p>}

          {/* Danh sách */}
          {tasks.length === 0 ? (
            <p className="empty">{inTrash ? "Thùng rác trống." : "Không có công việc nào."}</p>
          ) : (
            <ul className="task-list">
              {/* Dòng tiêu đề cột, cùng cách chia cột với TaskRow */}
              <li className="task-head" aria-hidden="true">
                <span />
                <span>Công việc</span>
                <span>Trạng thái</span>
                <span>Hạn chót</span>
                <span className="col-actions">Thao tác</span>
              </li>
              {tasks.map((task) => (
                <TaskRow
                  key={task._id}
                  task={task}
                  inTrash={inTrash}
                  onToggle={toggleDone}
                  onEdit={openEditForm}
                  onDelete={deleteTask}
                  onRestore={restoreTask}
                  onDestroy={destroyTask}
                />
              ))}
            </ul>
          )}

          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={(value) => { setLimit(value); setPage(1); }}
          />
        </section>
      </main>

      {showTodayPopup && (
        <TodayTasks
          onClose={() => setShowTodayPopup(false)}
          onViewAll={() => { selectView("today"); setShowTodayPopup(false); }}
        />
      )}

      {showForm && <TaskForm task={editingTask} onSave={saveTask} onClose={() => setShowForm(false)} />}
    </div>
  );
}
