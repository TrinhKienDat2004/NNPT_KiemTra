# User-Role API (Express + Mongoose)

## Chạy dự án

- **Cài dependency**:

```bash
npm install
```

- **Tạo file `.env`** (copy từ `.env.example`):

```env
MONGO_URI=mongodb://localhost:27017/user_role_db
PORT=3000
```

- **Chạy server**:

```bash
npm run dev
```

Server mặc định: `http://localhost:3000`

---

## Schema yêu cầu (đã code)

### `Role`
- `name`: string, required, unique
- `description`: string, default `""`
- `isDeleted`: boolean, default `false` (xoá mềm)
- `timestamps`: `createdAt`, `updatedAt`

### `User`
- `username`: string, required, unique
- `password`: string, required
- `email`: string, required, unique
- `fullName`: string, default `""`
- `avatarUrl`: string, default `"https://i.sstatic.net/l60Hf.png"`
- `status`: boolean, default `false`
- `role`: ObjectId (ref `Role`)
- `loginCount`: number, default `0`, min `0`
- `isDeleted`: boolean, default `false` (xoá mềm)
- `timestamps`: `createdAt`, `updatedAt`

---

## Endpoints (đúng yêu cầu bài)

### 1) CRUD cho Role (xoá mềm)

- **Create Role**: `POST /roles`

Body (JSON):
```json
{
  "name": "admin",
  "description": "Quản trị hệ thống"
}
```

- **Get all Role**: `GET /roles`
- **Get Role by id**: `GET /roles/:id`
- **Update Role**: `PUT /roles/:id`

Body (JSON) ví dụ:
```json
{
  "description": "Mô tả mới"
}
```

- **Soft delete Role**: `DELETE /roles/:id`

---

### 1) CRUD cho User (xoá mềm) + getAll query username (includes)

- **Create User**: `POST /users`

Body (JSON):
```json
{
  "username": "dat01",
  "password": "123456",
  "email": "dat01@gmail.com",
  "fullName": "Đạt",
  "role": "ROLE_ID_HERE"
}
```

Ghi chú:
- Nếu gửi `role`, hệ thống sẽ **check role tồn tại và chưa xoá mềm**.

- **Get all User**: `GET /users`
  - Query theo username (includes, không phân biệt hoa/thường): `GET /users?username=da`

- **Get User by id**: `GET /users/:id`
- **Update User**: `PUT /users/:id`

Body (JSON) ví dụ:
```json
{
  "fullName": "Đạt updated",
  "loginCount": 2,
  "role": "ROLE_ID_HERE"
}
```

- **Soft delete User**: `DELETE /users/:id`

---

### 2) Enable user (POST /enable)

- **Enable**: `POST /users/enable`

Body (JSON):
```json
{
  "email": "dat01@gmail.com",
  "username": "dat01"
}
```

Nếu đúng thông tin, `status` sẽ chuyển thành `true`.

---

### 3) Disable user (POST /disable)

- **Disable**: `POST /users/disable`

Body (JSON):
```json
{
  "email": "dat01@gmail.com",
  "username": "dat01"
}
```

Nếu đúng thông tin, `status` sẽ chuyển thành `false`.

---

### 4) Lấy tất cả user theo role id

- **Get users by role**: `GET /roles/:id/users`

Ví dụ:
- `GET /roles/ROLE_ID_HERE/users`

---

## Postman test nhanh (gợi ý flow chấm bài)

1) **Tạo Role**
- `POST /roles`

2) **Tạo User** (gán `role` bằng id role vừa tạo)
- `POST /users`

3) **Get all users** (test query includes)
- `GET /users?username=dat`

4) **Enable/Disable**
- `POST /users/enable`
- `POST /users/disable`

5) **Get users by role**
- `GET /roles/:id/users`

6) **Soft delete**
- `DELETE /users/:id`
- `DELETE /roles/:id`

# User-Role API (Node.js + Express + MongoDB)

Hướng dẫn cài đặt và test API bằng Postman (tiếng Việt).

1. Yêu cầu

- Node.js (v16+)
- MongoDB chạy local hoặc URI ngoài

2. Cài đặt

```bash
cd d:\DuAnMonHoc_4MonC\CC&MTPTPM\NNPT_KiemTra
npm install
cp .env.example .env   # hoặc tạo file .env với MONGO_URI và PORT
npm run dev
```

Server chạy mặc định `http://localhost:3000`

3. Endpoints chính

- POST /roles -> tạo role
  - body JSON: { "name": "admin", "description": "..." }

- GET /roles -> lấy tất cả role (không gồm soft-deleted)
- GET /roles/:id -> lấy role theo id
- PUT /roles/:id -> cập nhật role
- DELETE /roles/:id -> xóa mềm role (isDeleted = true)

- POST /users -> tạo user
  - body JSON mẫu:
    {
    "username": "user1",
    "password": "123456",
    "email": "user1@example.com",
    "fullName": "Nguyen A",
    "avatarUrl": "https://...",
    "role": "<roleId>"
    }

- GET /users -> lấy tất cả users (không gồm soft-deleted)
  - query param: `?username=chuoi` để tìm username includes (không phân biệt hoa thường)
- GET /users/:id -> lấy user theo id
- PUT /users/:id -> cập nhật user (các trường cho phép: password, fullName, avatarUrl, status, role, loginCount, email, username)
- DELETE /users/:id -> xóa mềm user (isDeleted = true)

- POST /users/enable -> body { "email": "...", "username": "..." } -> set status = true
- POST /users/disable -> body { "email": "...", "username": "..." } -> set status = false

- GET /roles/:id/users -> lấy tất cả users có role = id (không gồm soft-deleted)

4. Test bằng Postman (ví dụ):

- Tạo role:
  POST http://localhost:3000/roles
  Body JSON: { "name": "admin", "description": "Quản trị" }

- Tạo user:
  POST http://localhost:3000/users
  Body JSON: { "username": "user1", "password": "123", "email": "u1@example.com", "role": "<roleId>" }

- Bật user:
  POST http://localhost:3000/users/enable
  Body JSON: { "email": "u1@example.com", "username": "user1" }

- Kiểm tra users theo role:
  GET http://localhost:3000/roles/<roleId>/users

5. Ghi chú

- Mật khẩu hiện lưu plain-text (để bài tập). Trong sản xuất nên hash (bcrypt).
- Soft-delete dùng `isDeleted` để giữ dữ liệu.
