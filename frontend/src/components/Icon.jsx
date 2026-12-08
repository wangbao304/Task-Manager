// Icon từ bộ Material Symbols. Ví dụ: <Icon name="add" />
// Danh sách tên icon: https://fonts.google.com/icons
export default function Icon({ name, className }) {
  return (
    <span className={className ? "icon " + className : "icon"} aria-hidden="true">
      {name}
    </span>
  );
}
