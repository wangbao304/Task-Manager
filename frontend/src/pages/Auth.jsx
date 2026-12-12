import { useState } from "react";
import { api } from "../api";
import ForgotPassword from "./ForgotPassword";

export default function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(""); // thông báo xanh, ví dụ "Đổi mật khẩu thành công"
  const [showForgot, setShowForgot] = useState(false);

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
    setNotice("");
  }

  function openForgot(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    setShowForgot(true);
  }

  // Đổi mật khẩu xong: quay lại đăng nhập, điền sẵn email
  function forgotDone(message, resetEmail) {
    setShowForgot(false);
    setIsLogin(true);
    setEmail(resetEmail);
    setPassword("");
    setNotice(message);
  }

  if (showForgot) {
    return <ForgotPassword initialEmail={email} onBack={() => setShowForgot(false)} onDone={forgotDone} />;
  }

  return (
    <form className="card auth" onSubmit={handleSubmit}>
      <div className="auth-title">
        <h1>Task Manager</h1>
        <h2>{isLogin ? "Đăng nhập" : "Đăng ký"}</h2>
      </div>

      <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input
        type="password"
        placeholder="Mật khẩu (ít nhất 6 ký tự)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />

      {isLogin && (
        <a href="#" className="forgot-link" onClick={openForgot}>Quên mật khẩu?</a>
      )}

      {notice && <p className="notice">{notice}</p>}
      {error && <p className="error">{error}</p>}

      <button type="submit" className="btn-primary">{isLogin ? "Đăng nhập" : "Đăng ký"}</button>

      <p className="muted auth-switch">
        {isLogin ? "Chưa có tài khoản? " : "Đã có tài khoản? "}
        <a href="#" onClick={switchMode}>{isLogin ? "Đăng ký" : "Đăng nhập"}</a>
      </p>
    </form>
  );
}
