import { VIEWS } from "../constants";
import Icon from "./Icon";

// counts: số việc của từng mục, ví dụ { all: 6, overdue: 1, today: 2, week: 3, trash: 0 }
export default function Sidebar({ active, counts, onSelect }) {
  return (
    <aside className="card sidebar">
      <div className="brand">
        <span className="brand-icon"><Icon name="check" /></span>
        <span className="brand-name">Công việc</span>
      </div>

      <nav className="nav">
        {VIEWS.map((view) => {
          const isOverdue = view.key === "overdue";
          return (
            <div key={view.key}>
              {view.key === "trash" && <div className="nav-divider" />}
              <button
                className={active === view.key ? "nav-item active" : "nav-item"}
                onClick={() => onSelect(view.key)}
              >
                <span className="nav-label">
                  <Icon name={view.icon} className={isOverdue ? "text-error" : ""} />
                  {view.label}
                </span>
                <span className={isOverdue ? "nav-count text-error" : "nav-count"}>
                  {counts ? counts[view.key] : ""}
                </span>
              </button>
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
