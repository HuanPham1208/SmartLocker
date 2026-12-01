# PROJECT_ANALYSIS.md

## 1. Tổng quan
SmartLocker là dự án ứng dụng di động quản lý các ngăn tủ, tài khoản admin/user/shipper, phiên giao nhận, trạng thái thiết bị và khiếu nại. SPEC mô tả Expo/React Native phía mobile, Supabase làm backend dữ liệu và dịch vụ, EMQX làm MQTT broker; MQTT Worker làm cầu nối với ESP32-S3 và phần cứng cảm biến nhiệt độ, làm lạnh, khóa có phản hồi.

Phạm vi hiện có trong workspace chủ yếu là tài liệu, SQL và thiết kế Altium; chưa thấy mã ứng dụng hoặc worker.

## 2. Phân tích database
Nguồn sự thật được kiểm tra: `database/smartlocker.sql` (PostgreSQL 14+). SQL định nghĩa 11 bảng:

| Bảng | Vai trò |
|---|---|
| `role` | Danh mục role; `role_id` PK, `role_name` unique, CHECK giới hạn ADMIN/USER/SHIPPER. |
| `account` | Tài khoản đăng nhập; PK `account_id`, FK `role_id` → role; email/username unique; trạng thái và password_hash. |
| `user_profile` | Hồ sơ một-một với account; PK `profile_id`, `account_id` unique FK → account, cascade khi account bị xóa. |
| `controller_device` | ESP32/controller, mã thiết bị, MQTT client ID và trạng thái kết nối. |
| `locker` | Một hàng là một ngăn; FK tùy chọn `device_id` → controller_device, locker_code unique. Xóa controller giữ locker và đặt FK NULL. |
| `locker_states` | Trạng thái hiện tại một-một với locker; `locker_id` vừa PK vừa FK, gồm nhiệt độ, cooling_status, lock_status. |
| `trading_session` | Phiên đặt/gửi/nhận; FK locker bắt buộc và account tùy chọn cho người tạo, shipper, recipient. |
| `transaction_history` | Lịch sử sự kiện phiên; FK bắt buộc tới trading_session và locker; account tùy chọn; metadata JSONB. |
| `complaints` | Khiếu nại; FK account bắt buộc, session/locker/assignee tùy chọn. |
| `complaint_history` | Lịch sử trạng thái khiếu nại; FK complaint bắt buộc (cascade) và account tùy chọn. |
| `locker_log` | Log thiết bị/ngăn/sự kiện; các FK locker, device, account, session đều tùy chọn. |
| `activity_log` | Log hoạt động tài khoản; FK account tùy chọn, có INET, JSONB. |

**PK/FK và quan hệ:** khóa chính đều là identity BIGINT, ngoại trừ `locker_states` dùng `locker_id` làm PK/FK. Role 1:N account; account 1:0..1 profile; controller 1:N locker; locker 1:0..1 state; locker 1:N session/log/transaction; account liên kết session qua các vai trò created_by/shipper_id/recipient_id; session 1:N transaction; complaint 1:N complaint_history. Các FK history và log dùng hành vi xóa khác nhau: CASCADE cho profile/history khi cha bị xóa, RESTRICT cho lịch sử giao dịch, SET NULL cho nhiều tham chiếu tùy chọn.

**Account/Profile/Role:** schema SQL tự quản lý account và `password_hash`, role lưu ở bảng riêng với giá trị chữ hoa. Profile có đầy đủ thông tin cá nhân và unique account_id. Đây không phải cấu trúc Supabase Auth chuẩn dùng `auth.users`/UUID; chưa có FK tích hợp Supabase Auth trong SQL này. Cần quyết định cách đồng bộ danh tính trước khi triển khai Auth, tuyệt đối không tự đổi schema trong Phase này.

**Locker/Locker_states:** một locker ứng với một ngăn, có thể chưa gán controller. State là snapshot hiện tại; không có lịch sử state riêng, nhưng log có thể ghi sự kiện/số đo. `locker_states` hiện không có command_id hoặc timestamp từng phép đo ngoài updated_at.

**Transactions/Complaints/Logs:** transaction lưu loại sự kiện và kết quả SUCCESS/FAILED/REJECTED; chưa có PENDING/TIMEOUT hoặc command ID rõ ràng. Complaint hỗ trợ trạng thái xử lý và assignee nhưng schema không có cột/quan hệ attachment ảnh. `locker_log` và `activity_log` là hai log khác mục đích; complaint_history lưu thay đổi khiếu nại.

**Supabase compatibility:** cú pháp PostgreSQL (identity, timestamptz, JSONB, INET, CHECK, FK, index) phù hợp nền PostgreSQL của Supabase. Tuy nhiên SQL chỉ tạo bảng/index/seed role; không thấy bật RLS, policy, grants, trigger cập nhật updated_at, hay tích hợp `auth.users`. Tính tương thích SQL không đồng nghĩa đã sẵn sàng an toàn cho client Supabase. Không chạy SQL/migration trong Phase 1.

## 3. Phân tích kiến trúc và luồng dữ liệu
- Mobile Expo gửi HTTPS/Supabase SDK đến Supabase Auth và PostgreSQL; Realtime nhận cập nhật; Storage lưu avatar/ảnh minh chứng theo SPEC. Client dùng anon key và RLS.
- Thao tác nhạy cảm nên được kiểm quyền ở policy/server. Supabase Edge Functions có thể xử lý nghiệp vụ phù hợp nhưng SPEC chưa chốt chức năng cụ thể.
- MQTT Worker Node.js/TypeScript kết nối EMQX, nhận telemetry/response từ ESP32, kiểm tra thiết bị và payload, ghi trạng thái/log vào Supabase. Chiều ngược lại worker phát lệnh xuống broker.
- ESP32-S3 nhận lệnh điều khiển khóa/làm lạnh, đọc cảm biến và gửi phản hồi/th telemetry qua MQTT TLS. Chỉ xác nhận thành công sau phản hồi thiết bị.
- Topic/payload trong SPEC mới là đề xuất, chưa phải cấu hình đã triển khai. Cần command ID, xác thực thiết bị, chống payload sai/trùng và timeout ở thiết kế worker.

## 4. Công nghệ và cấu trúc hiện tại
SPEC yêu cầu React Native, Expo, TypeScript, Expo Router, NativeWind, Zustand, TanStack Query, Supabase JS, EMQX MQTT, Node.js TypeScript worker; Jest/RNTL được nêu cho kiểm thử. Workspace hiện có `SPEC.md`, `AGENTS.md`, `database/smartlocker.sql`, `database/SmartLocker Local.session.sql`, thư mục `Altium/V1` và `graphify-out/`. Không thấy package.json, app/, src/, mqtt-worker/, supabase/, README, .env.example hay cấuצי config app; không thể xác minh dependencies cài đặt hoặc biến môi trường thực tế. `AGENT.md` theo đường dẫn Downloads được yêu cầu đọc nhưng không thuộc workspace; các quy tắc trong `AGENTS.md` workspace đã được tham khảo.

Git status: không xác định được vì thư mục hiện tại không phải Git repository (`git status` trả fatal). Không thấy `.git` trong cấu trúc hiện tại.

Graphify: report cho biết 56 nodes, 86 edges, 10 communities, toàn bộ edges được đánh dấu EXTRACTED, không có import cycles. Graph phản ánh tài liệu và schema đã index; không thay thế kiểm tra SQL gốc. Lệnh query đã dùng để định hướng; `graphify-out/graph.json` có sẵn và được yêu cầu trong phân tích.

## 5. Cấu trúc thư mục đề xuất
Theo SPEC, tạo dần (không phải hiện trạng): `app/` cho Expo Router; `src/components`, `src/features/{auth,profile,lockers,transactions,complaints,notifications,admin}`, `src/hooks`, `src/lib`, `src/services`, `src/stores`, `src/types`, `src/constants`, `src/utils`; `supabase/functions/` và migrations chỉ sau khi được duyệt; `mqtt-worker/src/{mqtt,handlers,services,validators}`; `assets/`, `tests/`, `.env.example`, cấu hình Expo/TS và README. Cấu trúc database hiện tại cần xác nhận trước khi ánh xạ feature/query.

## 6. Vấn đề và rủi ro
1. Chưa có app/worker code, package manifests, README hoặc env example; trạng thái triển khai chưa bắt đầu.
2. Mô hình account/password_hash riêng khác mô hình Supabase Auth; cần quyết định tích hợp, không tự suy diễn.
3. Không thấy RLS/policies; không thể xác nhận phân quyền user/shipper/admin an toàn.
4. SQL chưa thể hiện command lifecycle (command ID, pending/timeout) dù SPEC yêu cầu đối chiếu phản hồi phần cứng.
5. Complaint schema chưa có attachment; Storage flow và quyền truy cập ảnh chưa được định nghĩa.
6. SQL role viết hoa trong khi quy ước ứng dụng dùng role chữ thường; cần mapping thống nhất.
7. `trading_session` có thể gán người nhận/shipper NULL; cần quy tắc nghiệp vụ và kiểm soát phân công ở backend.
8. SQL có BEGIN/COMMIT, CREATE TABLE/INDEX và seed; chỉ là file schema tham khảo, không thực thi khi chưa có phê duyệt.
9. SQL AST không được Graphify trích xuất trong lần build trước do thiếu tree_sitter_sql; graph report có thể thiếu chi tiết schema. Các kết luận database ở đây dựa trên SQL gốc.
10. Không có Git metadata nên không thể phân biệt file mới với thay đổi chưa commit.

## 7. Kế hoạch các Phase tiếp theo
1. Phase 2: xác nhận schema Supabase thực tế và phương án Auth/RLS; lập mapping role và bảng, không sửa schema nếu chưa duyệt.
2. Phase 3: khởi tạo Expo app theo SPEC, cấu hình TypeScript/NativeWind/Router, env example và client Supabase an toàn.
3. Phase 4: triển khai Auth/profile/role và truy vấn locker theo schema thực tế, kiểm soát RLS.
4. Phase 5: nghiệp vụ session, lịch sử giao dịch, shipper và complaint; xác định upload ảnh nếu schema/storage cho phép.
5. Phase 6: MQTT Worker, xác thực/payload validation, command ID, pending/success/failed/timeout và lưu log.
6. Phase 7: tích hợp ESP32-S3/EMQX, Realtime, kiểm thử, README và rà soát bảo mật.

Chưa có thao tác lập trình, cài dependencies, sửa database hay chạy migration trong Phase 1.
