# Task Manager

Ứng dụng web quản lý công việc cá nhân.

**Chức năng**
- Đăng ký, đăng nhập (JWT), quên mật khẩu (gửi mã qua email)
- Thêm, sửa, xoá công việc; thùng rác để khôi phục hoặc xoá vĩnh viễn
- Lọc theo trạng thái (Chưa làm / Đang làm / Hoàn thành) và hạn chót (Quá hạn, Hôm nay, 7 ngày tới, khoảng ngày tuỳ chọn)
- Sắp xếp, phân trang

**Công nghệ**
- Backend: Node.js, Express, MongoDB (Mongoose)
- Frontend: React, Vite

## Cách chạy

Cần Node.js 20+ và một database MongoDB (ví dụ MongoDB Atlas).

**1. Backend**

```bash
cd backend
npm install
```

Tạo file `backend/.env` theo mẫu `backend/.env.example`:

```
PORT=3000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/task-manager
JWT_SECRET=chuoi-bi-mat-bat-ky
MAIL_USER=email-cua-ban@gmail.com
MAIL_PASS=xxxxxxxxxxxxxxxx
```

`MAIL_USER`, `MAIL_PASS` dùng để gửi mã quên mật khẩu qua Gmail. `MAIL_PASS` là **App Password** của Gmail (Tài khoản Google → Bảo mật → Xác minh 2 bước → Mật khẩu ứng dụng), không phải mật khẩu đăng nhập Gmail. Nếu bỏ trống, mã sẽ được in ra terminal của backend.

```bash
npm run dev
```

API chạy tại http://localhost:3000/api

**2. Frontend** (mở terminal khác)

```bash
cd frontend
npm install
npm run dev
```

Mở http://localhost:5173
