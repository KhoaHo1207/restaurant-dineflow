# Source map

Đọc file này trước khi sửa backend. File nằm ngoài `src` và không được biên dịch vào `dist`.

## Stack

Express 5, TypeScript nodenext, Mongoose 9, Zod 4, JWT, pnpm. Alias `@/*` là `src/*`. Import nội bộ dùng đuôi `.js`. `strict`, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`.

## Luồng một request

`server.ts` kết nối MongoDB, `syncIndexes()` theo schema, rồi listen. `app.ts` gắn helmet, morgan, JSON tối đa 1mb, cookie, CORS. `routes/index.route.ts` mount `/api/v1`. `middlewares/validate.ts` parse body, params, query. `middlewares/error-handler.ts` đổi lỗi thành response. `utils/async-handler.ts` bắt lỗi async. `utils/api-response.ts` tạo envelope `success`, `statusCode`, `message`, `data`, `meta`.

Route viết theo thứ tự `requireAuth`, `requireRole`, `validate`, controller. Controller không khai báo danh sách role được vào route.

## Auth

`requireAuth` đọc Bearer hoặc cookie `accessToken`. Payload là `{ userId, role }`, gắn vào `req.user`. Role hợp lệ nằm ở `models/user.model.ts`: `admin`, `manager`, `staff`, `kitchen`, `customer`. Role lạ trong token bị từ chối. `requireRole` trả 401 khi chưa có user và 403 khi sai role.

Register tạo `customer`. Avatar rỗng thì `utils/avatar.ts` gọi ui-avatars: chữ cái tên (từ cuối) rồi chữ cái họ (từ đầu). Login ký `user.role`. Logout xóa cookie, không thu hồi Bearer đang giữ. `JWT_REFRESH_SECRET` và `JWT_REFRESH_EXPIRE` được validate lúc khởi động, nhưng chưa có route refresh token.

OTP và mật khẩu chỉ ở model User. `utils/document.ts` xóa chúng khỏi JSON cùng `_id` và `__v`, rồi thêm `id`.

## Thư mục

- `src/models`: schema, enum, model. Enum export const array và type.
- `src/validators`: Zod. ObjectId và phân trang ở `validators/common.ts`. Schema update là partial, không có default, body rỗng bị `refine` từ chối.
- `src/controllers`: nghiệp vụ, activity log, `sendResponse`.
- `src/routes`: HTTP và quyền.
- `src/types/auth.ts`: `AuthUser` và `Express.Request.user`.
- `src/config`: `env.ts` validate biến môi trường, `connectDB.ts`, `cookie.ts`.

## Resource

| Route | File chính | Quy tắc dễ gãy |
| --- | --- | --- |
| `/auth` | `controllers/auth.controller.ts` | Không trả OTP. Email đưa về chữ thường |
| `/users/me` | `controllers/user.controller.ts` | Chỉ các field hồ sơ đã chọn |
| `/categories` | `controllers/category.controller.ts` | Ghi: admin, manager. Slug tạo từ name |
| `/menu-items` | `controllers/menu-item.controller.ts` | Ghi: admin, manager. Đọc public. Tên unique theo `categoryId`, tối đa 100 ký tự. `averageRating`, `totalReviews`, `feedbacks` chỉ tính ở GET |
| `/feedbacks` | `controllers/feedback.controller.ts` | `userId` từ token. Unique `(userId, menuItemId)`. Sửa: chủ. Xóa: chủ, admin, manager |
| `/tables` | `controllers/table.controller.ts` | Đọc: admin, manager, staff, kitchen. Ghi: admin, manager |
| `/reservations` | `controllers/reservation.controller.ts` | Role: admin, manager, staff, customer |
| `/activities-logs` | `controllers/activities-log.controller.ts` | Chỉ admin, manager. `createActivitiesLog` là hàm nội bộ, không phải route |

## Đặt bàn và bàn

Một bàn chỉ có một lịch `pending` hoặc `confirmed`. Index partial unique trên `tableId`.

- Tạo: reservation `pending`, claim bàn `available` thành `occupied`.
- Duyệt `confirmed`: bàn `reserved`. Customer không được gửi status này.
- `occupied` hoặc `reserved`: không đặt và không nhận lịch khác.
- Hủy, hoàn tất, xóa: nếu không còn lịch active thì bàn `available`.
- Đổi bàn: claim bàn mới trước, rồi trả bàn cũ.
- Kiểm tra ghế khi đổi `guests` hoặc `tableId`. Hủy không kiểm tra lại ghế.
- Không hạ `seats` thấp hơn `guests` của lịch active. Không sửa `Table.status` khi lịch active đang giữ bàn. Không xóa bàn khi còn lịch active.

`date` trên reservation là một thời điểm, không có khoảng ngồi. Trùng chỗ được chặn bằng trạng thái bàn, không bằng so sánh giờ.

## Việc không có trong source

Không có model Order. Xóa category hoặc menu item không xóa document con. Activity log không có API tạo từ client.
