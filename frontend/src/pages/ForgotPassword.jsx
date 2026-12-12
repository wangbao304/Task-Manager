import { useState } from "react";
import { api } from "../api";

// Quên mật khẩu, 2 bước:
// 1. Nhập email -> server gửi mã 6 số vào email
// 2. Nhập mã + mật khẩu mới -> đổi mật khẩu, quay lại trang đăng nhập
export default function ForgotPassword({ initialEmail, onBack, onDone }) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState(initialEmail || "");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendCode(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api("/auth/forgot-password", { method: "POST", body: { email } });
      setMessage(data.message);
      setStep(2);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  async function resetPassword(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api("/auth/reset-password", { method: "POST", body: { email, code, password } });
      onDone(data.message, email);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  function goBack(e) {
    e.preventDefault();
    onBack();
  }

  return (
    <form className="card auth" onSubmit={step === 1 ? sendCode : resetPassword}>
      <div className="auth-title">
        <h1>Task Manager</h1>
        <h2>Quên mật khẩu</h2>
      </div>

      {step === 1 && (
        <>
          <p className="muted">Nhập email đã đăng ký, chúng tôi sẽ gửi mã đặt lại mật khẩu.</p>
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        </>
      )}

      {step === 2 && (
        <>
          <p className="notice">{message} Mã có hiệu lực trong 15 phút.</p>
          <input
            placeholder="Mã 6 số"
            inputMode="numeric"
            maxLength="6"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
            autoFocus
          />
          <input
            type="password"
            placeholder="Mật khẩu mới (ít nhất 6 ký tự)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </>
      )}

      {error && <p className="error">{error}</p>}

      <button type="submit" className="btn-primary" disabled={loading}>
        {loading ? "Đang xử lý..." : step === 1 ? "Gửi mã" : "Đổi mật khẩu"}
      </button>

      <p className="muted auth-switch">
        {step === 2 && (
          <>
            <a href="#" onClick={(e) => { e.preventDefault(); setStep(1); setError(""); }}>Gửi lại mã</a>
            {" · "}
          </>
        )}
        <a href="#" onClick={goBack}>Quay lại đăng nhập</a>
      </p>
    </form>
  );
}
