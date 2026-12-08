const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// Hàm gọi API dùng chung: tự gắn token, đọc JSON, báo lỗi nếu thất bại
export async function api(path, options = {}) {
  const res = await fetch(API_URL + path, {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + localStorage.getItem("token"),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));

  // Token hết hạn hoặc sai -> đăng xuất (trừ lúc đang đăng nhập / đăng ký)
  if (res.status === 401 && !path.startsWith("/auth/login") && !path.startsWith("/auth/register")) {
    localStorage.removeItem("token");
    location.reload();
  }

  if (!res.ok) throw new Error(data.message || "Có lỗi xảy ra");
  return data;
}
