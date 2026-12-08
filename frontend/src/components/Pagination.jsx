import Icon from "./Icon";

// Danh sách số trang cần hiện, ví dụ trang 2/9 -> [1, 2, 3, "...", 9]
function getPageNumbers(page, totalPages) {
  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    const nearCurrent = i >= page - 1 && i <= page + 1;
    if (i === 1 || i === totalPages || nearCurrent) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "...") {
      pages.push("...");
    }
  }
  return pages;
}

export default function Pagination({ page, totalPages, total, limit, onPageChange, onLimitChange }) {
  return (
    <footer className="pagination">
      <label className="page-size">
        Hiển thị
        <select value={limit} onChange={(e) => onLimitChange(Number(e.target.value))}>
          <option value="10">10</option>
          <option value="20">20</option>
          <option value="50">50</option>
        </select>
      </label>

      <div className="pages">
        <button className="page-btn" aria-label="Trang trước" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          <Icon name="chevron_left" />
        </button>
        {getPageNumbers(page, totalPages).map((p, index) =>
          p === "..." ? (
            <span key={"dots" + index} className="dots">…</span>
          ) : (
            <button key={p} className={p === page ? "page-btn current" : "page-btn"} onClick={() => onPageChange(p)}>
              {p}
            </button>
          )
        )}
        <button
          className="page-btn"
          aria-label="Trang sau"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <Icon name="chevron_right" />
        </button>
      </div>

      <span className="page-summary">Trang {page}/{totalPages} · {total} việc</span>
    </footer>
  );
}
