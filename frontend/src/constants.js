// Trạng thái công việc
export const STATUS = {
  todo: "Chưa làm",
  doing: "Đang làm",
  done: "Hoàn thành",
};

// Các mục ở sidebar (icon là tên trong bộ Material Symbols)
export const VIEWS = [
  { key: "all", label: "Tất cả", icon: "format_list_bulleted" },
  { key: "overdue", label: "Quá hạn", icon: "warning" },
  { key: "today", label: "Hôm nay", icon: "wb_sunny" },
  { key: "week", label: "7 ngày tới", icon: "calendar_month" },
  { key: "trash", label: "Thùng rác", icon: "delete" },
];

// Lựa chọn trong ô "Hạn chót"
export const DUE_OPTIONS = {
  all: "Tất cả",
  overdue: "Quá hạn",
  today: "Hôm nay",
  week: "7 ngày tới",
  custom: "Chọn khoảng ngày...",
};

// Lựa chọn trong ô "Sắp xếp"
export const SORT_OPTIONS = {
  dueDate: "Hạn chót",
  newest: "Mới tạo",
  title: "Tên công việc",
};
