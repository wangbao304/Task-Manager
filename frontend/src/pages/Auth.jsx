import { useState } from "react";
import { api } from "../api";
import Icon from "../components/Icon";

export default function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const url = isLogin ? "/auth/login" : "/auth/register";
      const data = await api(url, { method: "POST", body: { email, password } });
      onLogin(data.token);
    } catch (err) {
      setError(err.message);
    }
  }

  function switchMode(e) {
    e.preventDefault();
    setIsLogin(!isLogin);
    setError("");
  }

  return (
    <form className="card auth" onSubmit={handleSubmit}>
      <div className="brand">
        <span className="brand-icon"><Icon name="check" /></span>
        <span className="brand-name">Task Manager</span>
      </div>

      <h2>{isLogin ? "Đăng nhập" : "Đăng ký"}</h2>

      <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input
        type="password"
        placeholder="Mật khẩu (ít nhất 6 ký tự)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />

      {error && <p className="error">{error}</p>}

      <button type="submit" className="btn-primary">{isLogin ? "Đăng nhập" : "Đăng ký"}</button>

      <p className="muted">
        {isLogin ? "Chưa có tài khoản? " : "Đã có tài khoản? "}
        <a href="#" onClick={switchMode}>{isLogin ? "Đăng ký" : "Đăng nhập"}</a>
      </p>
    </form>
  );
}
