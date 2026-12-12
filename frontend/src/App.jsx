import { useState } from "react";
import Auth from "./pages/Auth";
import Tasks from "./pages/Tasks";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  // true = vừa đăng nhập xong -> trang công việc hiện popup "Việc hôm nay"
  const [justLoggedIn, setJustLoggedIn] = useState(false);

  function login(newToken) {
    localStorage.setItem("token", newToken);
    setToken(newToken);
    setJustLoggedIn(true);
  }

  function logout() {
    localStorage.removeItem("token");
    setToken(null);
  }

  // Có token -> trang công việc, chưa có -> trang đăng nhập
  if (token) return <Tasks onLogout={logout} showToday={justLoggedIn} />;
  return <Auth onLogin={login} />;
}
