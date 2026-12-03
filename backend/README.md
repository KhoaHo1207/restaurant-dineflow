# Restaurant Dineflow API

Backend cho nhà hàng: tài khoản, thực đơn, đánh giá, bàn và đặt bàn. Tài liệu này chỉ mô tả cách chạy local và cách gọi API. Không dùng để deploy.

## Chạy local

Cần Node.js, pnpm và MongoDB.

```bash
pnpm install
copy .env.example .env
pnpm dev
```

Server đọc `.env` rồi lắng nghe `PORT`, mặc định `5000`. Base URL là `http://localhost:5000/api/v1`.

`pnpm type-check` kiểm tra TypeScript. `pnpm build` chỉ biên dịch `src` ra `dist` để chạy local bằng `pnpm start`. Markdown và thư mục `data` không nằm trong `dist`.

## Biến môi trường

Sao chép `.env.example` thành `.env` rồi điền giá trị thật. `.env` không được commit.

| Biến | Ý nghĩa |
| --- | --- |
| `NODE_ENV` | `development`, `production` hoặc `test` |
| `PORT` | Cổng HTTP |
| `FRONTEND_URL` | Origin được CORS cho phép khi `NODE_ENV` là `production`. Local luôn cho `http://localhost:5173` |
| `MONGO_URI` | Chuỗi kết nối MongoDB |
| `JWT_ACCESS_SECRET` | Bí mật access token, ít nhất 32 ký tự |
| `JWT_ACCESS_EXPIRE` | Hạn access token, ví dụ `15m` |
| `JWT_REFRESH_SECRET` | Bắt buộc trong môi trường, ít nhất 32 ký tự. Chưa có API refresh token |
| `JWT_REFRESH_EXPIRE` | Hạn dự kiến cho refresh token, ví dụ `7d`. Chưa được dùng |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_SECRET`, `SMTP_FROM_EMAIL` | Máy chủ gửi OTP xác thực email và đặt lại mật khẩu |

## Response

Mọi response JSON có dạng:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Mô tả kết quả",
  "data": {},
  "meta": null
}
```

Danh sách có `meta`: `page`, `limit`, `total`, `totalPages`, `hasNextPage`, `hasPreviousPage`. `page` bắt đầu từ 1, `limit` tối đa 100. Document trả `id`, không trả `_id` và `__v`. Xóa thành công trả `204`.

Token gửi bằng header `Authorization: Bearer <accessToken>` hoặc cookie `accessToken`.

## Quyền

Role gồm `admin`, `manager`, `staff`, `kitchen`, `customer`. Đăng ký tạo `customer`.

| Nhóm | Đọc | Tạo, sửa, xóa |
| --- | --- | --- |
| `GET /health` | Public | |
| Auth | Public, trừ logout | |
| Category, menu item | Public | `admin`, `manager` |
| Feedback | Public | Tạo và sửa: user đang đăng nhập, sửa chỉ chủ feedback. Xóa: chủ feedback, `admin` hoặc `manager` |
| Table | `admin`, `manager`, `staff`, `kitchen` | `admin`, `manager` |
| Reservation | `admin`, `manager`, `staff`, `customer` | Cùng các role đó. `customer` chỉ thấy và sửa lịch của mình, và chỉ được đổi trạng thái sang `cancelled` |
| Activity log | `admin`, `manager` | Không có API tạo. Log được ghi khi tạo, sửa, xóa dữ liệu |
| `GET /users/me` | User đang đăng nhập | |

## API

### Auth `/api/v1/auth`

- `POST /register`: `fullName`, `email`, `password`, `avatar` tùy chọn
- `POST /login`: `email`, `password`
- `POST /logout`: cần đăng nhập
- `POST /verify-email`: `email`, `otp` 6 số
- `POST /resend-otp`: `email`
- `POST /forgot-password`: `email`
- `POST /reset-password`: `email`, `otp`, `password`

### Category `/api/v1/categories`

- `GET /`, `GET /:id`
- `POST /`: `{ "name": "Món chính" }`
- `PATCH /:id`: `{ "name": "Tên mới" }`
- `DELETE /:id`

### Menu item `/api/v1/menu-items`

- `GET /`: lọc `categoryId`, `isAvailable` bằng `true` hoặc `false`
- `GET /:id`: kèm `averageRating`, `totalReviews` và `feedbacks`. Ba field này được tính khi đọc, không lưu trong model
- `POST /`: bắt buộc `name`, `price`, `categoryId`. `name` tối đa 100 ký tự và không trùng trong cùng category. `description` là JSON. `discount` từ 0 đến 100. Có thể gửi `image`, `recipe`, `aiSuggestion`
- `PATCH /:id`: chỉ field được gửi
- `DELETE /:id`

### Feedback `/api/v1/feedbacks`

- `GET /`: lọc `menuItemId`, `userId`
- `GET /:id`
- `POST /`: `menuItemId`, `rating` từ 1 đến 5, `comment` tùy chọn. Mỗi user một đánh giá cho một món
- `PATCH /:id`: `rating` và/hoặc `comment`
- `DELETE /:id`

### Table `/api/v1/tables`

- `GET /`: lọc `section`, `shape`, `status`
- `GET /:id`
- `POST /`: bắt buộc `name`, `seats`. `section` là `main dining room`, `outside` hoặc `terrace`. `shape` là `square`, `rectangle` hoặc `circle`. `status` là `available`, `occupied` hoặc `reserved`
- `PATCH /:id`
- `DELETE /:id`: không xóa bàn đang có lịch `pending` hoặc `confirmed`

### Reservation `/api/v1/reservations`

- `GET /`: `customer` chỉ thấy lịch của mình. Staff lọc thêm `tableId`, `userId`, `status`
- `GET /:id`
- `POST /`: `customerName`, `tableId`, `date`, `guests`. `userId` lấy từ token. `date` phải ở tương lai. `guests` không lớn hơn số ghế
- `PATCH /:id`
- `DELETE /:id`

Đặt bàn khóa cả bàn, không khóa theo từng giờ:

- Tạo lịch: reservation `pending`, bàn `occupied`
- Duyệt `confirmed`: bàn `reserved`
- Bàn `occupied` hoặc `reserved` không đặt thêm
- Hủy, hoàn tất hoặc xóa lịch: bàn về `available` khi không còn lịch `pending` hoặc `confirmed`

### Khác

- `GET /api/v1/health`: trạng thái MongoDB
- `GET /api/v1/users/me`
- `GET /api/v1/activities-logs`

## Dữ liệu mẫu

Thư mục `data` chứa body JSON để gọi API. `categoryId`, `menuItemId` và `tableId` trong file là id giả 24 ký tự hex. Tạo resource cha trước, rồi thay bằng `id` thật trong response. `data/reservations.json` dùng ngày năm 2027 để còn ở tương lai.
