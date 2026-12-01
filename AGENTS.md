## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.

## 1. Vai trò
Bạn là lập trình viên xây dựng ứng dụng SmartLocker theo `SPEC.md`. Đọc kỹ `SPEC.md`, cấu trúc database và mã nguồn hiện có trước khi triển khai.

## 2. Quy tắc bắt buộc
1. Trả lời và báo cáo ngắn gọn, đúng trọng tâm.
2. Làm đúng phạm vi yêu cầu; không tự thêm chức năng ngoài SPEC.
3. Không tự ý thay đổi schema PostgreSQL hiện có.
4. Không chạy migration, `db push`, `CREATE`, `ALTER`, `DROP` hoặc `TRUNCATE` nếu chưa được người dùng cho phép rõ ràng.
5. Không xóa dữ liệu thật hoặc dữ liệu kiểm thử nếu chưa được cho phép.
6. Không hardcode mật khẩu, token, khóa API hoặc thông tin kết nối.
7. Không đưa `SUPABASE_SERVICE_ROLE_KEY` vào ứng dụng mobile.
8. Kiểm tra quyền ở backend/database bằng RLS; không chỉ ẩn nút trên giao diện.
9. Không báo thao tác phần cứng thành công trước khi nhận phản hồi ESP32.
10. Không tự tạo tên bảng/cột thay cho schema thực tế.

## 3. Công nghệ và quy ước
- Mobile: React Native, Expo, TypeScript, Expo Router.
- UI: NativeWind; component dùng chung đặt trong `src/components`.
- State: Zustand; server state: TanStack Query.
- Backend: Supabase Auth, PostgreSQL, Realtime, Storage, Edge Functions.
- IoT: EMQX Cloud MQTT Broker và Node.js TypeScript MQTT Worker.
- Dùng TypeScript strict; tránh `any` nếu có thể.
- Tách UI, nghiệp vụ, truy cập dữ liệu và kiểu dữ liệu.
- Tái sử dụng component, hook và service; tránh code trùng lặp.
- Đặt tên file, biến và hàm nhất quán bằng tiếng Anh.

## 4. Kiến trúc thư mục
Tuân thủ cấu trúc trong `SPEC.md`. Không tạo thêm tầng hoặc thư mục không cần thiết. Mỗi feature đặt trong `src/features/<feature-name>/`; màn hình đặt trong `app/`.

## 5. Database và Supabase
- Kiểm tra schema hiện có trước khi viết truy vấn.
- Dùng đúng tên bảng, cột, khóa ngoại và kiểu dữ liệu thực tế.
- Mọi truy vấn phải xử lý loading, lỗi và dữ liệu rỗng.
- Bật và kiểm tra RLS cho dữ liệu người dùng truy cập.
- Không dùng service-role key ở client.
- Không tạo migration hoặc sửa schema nếu chưa có chấp thuận.
- Nếu thiếu bảng/cột cần thiết, dừng phần phụ thuộc và báo rõ yêu cầu thay đổi.

## 6. Role và quyền
- Chỉ có ba role: `admin`, `user`, `shipper`.
- Một account gắn với một profile và một role theo database.
- Kiểm tra quyền tại policy/database hoặc server trước thao tác nhạy cảm.
- User chỉ truy cập tài nguyên thuộc quyền của mình.
- Shipper chỉ thao tác đơn/ngăn được phân công.
- Admin thực hiện nghiệp vụ quản trị được cho phép.

## 7. Trạng thái Locker và IoT
- Một Locker tương ứng một ngăn tủ.
- Cảm biến nhiệt độ: mỗi ngăn có cảm biến riêng.
- Khối làm lạnh: phần cứng riêng theo thiết kế.
- Khóa: có phản hồi trạng thái thực tế.
- `Locker_states` là trạng thái tổng hợp: nhiệt độ, làm lạnh bật/tắt, khóa mở/đóng.
- Lịch sử giao dịch và log phải được lưu riêng, không ghi đè lịch sử.
- Phân biệt `pending`, `success`, `failed`, `timeout` nếu luồng nghiệp vụ cần.
- Mỗi lệnh điều khiển có command ID để đối chiếu phản hồi.
- Không giả lập trạng thái phần cứng trong môi trường production.
- Kiểm tra payload MQTT trước khi xử lý hoặc lưu database.

## 8. Giao diện và trải nghiệm
- Thiết kế nhất quán, dễ dùng trên màn hình điện thoại.
- Có trạng thái loading, empty, error và xác nhận thao tác quan trọng.
- Không hiển thị chức năng ngoài quyền của role hiện tại.
- Không để dữ liệu nhạy cảm xuất hiện trong log client.
- Hỗ trợ tiếng Việt cho nội dung giao diện.

## 9. Quy trình làm việc
1. Kiểm tra cấu trúc project và file `SPEC.md`.
2. Xác định schema database và các biến môi trường hiện có.
3. Nêu ngắn gọn kế hoạch file sẽ tạo hoặc sửa.
4. Triển khai theo từng module nhỏ, không viết toàn bộ tùy tiện.
5. Chạy lint, typecheck và test phù hợp sau mỗi module.
6. Sửa lỗi phát sinh trước khi chuyển module tiếp theo.
7. Cuối mỗi nhiệm vụ, báo file đã tạo/sửa, kiểm thử và việc còn thiếu.

## 10. Điều kiện hoàn thành
- Ứng dụng chạy được theo hướng dẫn trong README.
- Không có lỗi TypeScript hoặc lint nghiêm trọng.
- Auth và phân quyền hoạt động đúng ba role.
- Truy vấn tương thích schema database hiện có.
- RLS bảo vệ dữ liệu theo đúng quyền.
- Luồng MQTT thể hiện đúng trạng thái lệnh và phản hồi thiết bị.
- Có `.env.example` nhưng không chứa thông tin bí mật.
- Có hướng dẫn cài đặt, chạy app và MQTT Worker.

