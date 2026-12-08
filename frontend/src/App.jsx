import { useState } from "react";
import Auth from "./pages/Auth";
import Tasks from "./pages/Tasks";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));

  function login(newToken) {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  }

  function logout() {
    localStorage.removeItem("token");
    setToken(null);
  }

  // Có token -> trang công việc, chưa có -> trang đăng nhập
  if (token) return <Tasks onLogout={logout} />;
  return <Auth onLogin={login} />;
}
