# SPEC.md — SmartLocker App

## 1. Mục tiêu
Xây dựng ứng dụng di động quản lý tủ SmartLocker, phục vụ ba nhóm tài khoản: **Admin, Người dùng, Shipper**. Mỗi `Locker` đại diện cho **một ngăn tủ**. ESP32-S3 điều khiển phần cứng và gửi trạng thái về hệ thống.

## 2. Công nghệ sử dụng

| Thành phần | Công nghệ | Vai trò |
|---|---|---|
| Mobile app | React Native + Expo + TypeScript | Ứng dụng Android/iOS |
| Giao diện | NativeWind (Tailwind CSS) | Thiết kế giao diện nhất quán |
| Điều hướng | Expo Router | Quản lý màn hình và luồng điều hướng |
| Quản lý trạng thái | Zustand | Lưu trạng thái giao diện và phiên đăng nhập |
| Gọi dữ liệu | Supabase JS + TanStack Query | Truy vấn, cache và đồng bộ dữ liệu |
| Backend/BaaS | Supabase | Dịch vụ backend và quản lý dự án |
| Database | PostgreSQL trên Supabase | Lưu tài khoản, hồ sơ, tủ, giao dịch, khiếu nại |
| Xác thực | Supabase Auth | Đăng nhập, đăng xuất, quản lý phiên |
| Đồng bộ trực tiếp | Supabase Realtime | Cập nhật trạng thái tủ và giao dịch |
| Lưu trữ | Supabase Storage | Lưu ảnh đại diện và ảnh minh chứng |
| Giao tiếp IoT | MQTT qua EMQX Cloud | Truyền lệnh và dữ liệu ESP32-S3 |
| MQTT Worker | Node.js + TypeScript | Nhận MQTT, kiểm tra dữ liệu, ghi PostgreSQL |
| Kiểm thử | Jest + React Native Testing Library | Kiểm thử logic và thành phần giao diện |
| Quản lý mã nguồn | Git + GitHub | Quản lý phiên bản và cộng tác |

**Lưu ý kiến trúc:** Supabase cung cấp PostgreSQL, Auth, Realtime, Storage và Edge Functions; không thay thế MQTT Broker. ESP32-S3 giao tiếp qua EMQX Cloud. Một dịch vụ MQTT Worker riêng nhận/gửi bản tin và trao đổi dữ liệu với Supabase. Không đặt `service_role key` trong ứng dụng di động.

## 3. Vai trò và chức năng

Mỗi mô tả chức năng được viết ngắn gọn, khoảng 10 từ.

### 3.1. Người dùng
| Chức năng | Mô tả |
|---|---|
| Đăng ký | Tạo tài khoản mới bằng email và thông tin cá nhân. |
| Đăng nhập | Xác thực tài khoản và truy cập các chức năng được cấp. |
| Hồ sơ | Xem và cập nhật thông tin cá nhân của tài khoản. |
| Tìm tủ | Xem danh sách ngăn tủ khả dụng theo khu vực. |
| Đặt ngăn | Chọn ngăn phù hợp và tạo yêu cầu sử dụng. |
| Mở khóa | Gửi yêu cầu mở khóa ngăn tủ đã được cấp quyền. |
| Theo dõi tủ | Theo dõi nhiệt độ, trạng thái khóa và làm lạnh. |
| Lịch sử | Xem lịch sử đặt, nhận, gửi và mở tủ. |
| Khiếu nại | Gửi khiếu nại kèm nội dung và hình ảnh minh chứng. |
| Thông báo | Nhận thông báo về giao dịch và trạng thái ngăn. |

### 3.2. Shipper
| Chức năng | Mô tả |
|---|---|
| Đăng nhập | Đăng nhập bằng tài khoản shipper được quản trị cấp. |
| Danh sách giao | Xem các đơn giao hàng được phân công hiện tại. |
| Chọn ngăn | Chọn ngăn được hệ thống cho phép sử dụng giao hàng. |
| Gửi hàng | Mở ngăn được cấp quyền và xác nhận gửi hàng thành công. |
| Xác nhận | Ghi nhận mã đơn, thời gian và trạng thái giao hàng. |
| Lịch sử giao | Xem lại các lượt giao hàng đã thực hiện trước đó. |
| Báo sự cố | Gửi báo cáo khi ngăn tủ gặp lỗi vận hành. |

### 3.3. Admin
| Chức năng | Mô tả |
|---|---|
| Tổng quan | Theo dõi số lượng tài khoản, ngăn tủ và giao dịch. |
| Quản lý tài khoản | Tạo, xem, cập nhật và khóa tài khoản hệ thống. |
| Quản lý ngăn | Tạo, cập nhật và quản lý trạng thái từng ngăn. |
| Phân quyền | Gán vai trò Admin, Người dùng hoặc Shipper cho tài khoản. |
| Giám sát | Theo dõi nhiệt độ, khóa và trạng thái làm lạnh. |
| Điều khiển | Gửi lệnh mở khóa hoặc bật tắt làm lạnh từ xa. |
| Giao dịch | Tra cứu và kiểm tra toàn bộ lịch sử giao dịch. |
| Khiếu nại | Tiếp nhận, xử lý và cập nhật trạng thái khiếu nại. |
| Nhật ký | Tra cứu lịch sử thao tác và sự kiện hệ thống. |
| Cấu hình | Cập nhật cấu hình vận hành cho từng ngăn tủ. |

## 4. Quy tắc nghiệp vụ chính
1. Hệ thống cố định ba role: `admin`, `user`, `shipper`.
2. Một tài khoản có một role và liên kết một profile.
3. Một `Locker` tương ứng duy nhất một ngăn tủ vật lý.
4. Mỗi ngăn có cảm biến nhiệt độ riêng (`one_each`).
5. Khối làm lạnh được thiết kế riêng (`separate`) theo cấu hình phần cứng.
6. Khóa có phản hồi trạng thái thực tế (`feedback`).
7. Bảng `Locker_states` lưu trạng thái tổng hợp: nhiệt độ, làm lạnh bật/tắt, khóa mở/đóng.
8. Lưu lịch sử giao dịch và nhật ký sự kiện; không chỉ ghi đè trạng thái hiện tại.
9. Chỉ tài khoản có quyền hợp lệ mới được điều khiển ngăn tủ.
10. Mọi lệnh điều khiển phải ghi nhận người gửi, thời gian, kết quả.
11. Trạng thái hiển thị phải phân biệt trạng thái lệnh và phản hồi phần cứng.
12. Không tự giả định lệnh thành công nếu ESP32 chưa phản hồi xác nhận.

## 5. Kiến trúc tổng thể

```text
React Native App (Expo)
        |
        | HTTPS / Supabase SDK
        v
Supabase
  ├── Auth
  ├── PostgreSQL
  ├── Realtime
  ├── Storage
  └── Edge Functions (nghiệp vụ phù hợp)
        ^
        | Supabase client / HTTPS
        |
Node.js MQTT Worker  <---->  EMQX Cloud (MQTT Broker)
                                  ^
                                  | MQTT TLS
                                  v
                              ESP32-S3
                                  |
                  ┌───────────────┼────────────────┐
                  |               |                |
             DS18B20         Khối làm lạnh     Khóa có feedback
```

## 6. Cấu trúc thư mục đề xuất

```text
smartlocker-app/
├── app/                         # Expo Router screens
│   ├── (auth)/                  # Login, register, forgot password
│   ├── (user)/                  # Màn hình người dùng
│   ├── (shipper)/               # Màn hình shipper
│   ├── (admin)/                 # Màn hình quản trị
│   └── _layout.tsx
├── src/
│   ├── components/              # Thành phần giao diện dùng chung
│   ├── features/
│   │   ├── auth/
│   │   ├── profile/
│   │   ├── lockers/
│   │   ├── transactions/
│   │   ├── complaints/
│   │   ├── notifications/
│   │   └── admin/
│   ├── hooks/                   # Custom hooks
│   ├── lib/                     # Supabase client, query client
│   ├── navigation/              # Điều hướng bổ trợ nếu cần
│   ├── services/                # Các hàm gọi Supabase/Edge Functions
│   ├── stores/                  # Zustand stores
│   ├── types/                   # TypeScript types
│   ├── constants/               # Hằng số, role, trạng thái
│   └── utils/                   # Hàm tiện ích
├── assets/                      # Ảnh, icon, font
├── supabase/
│   ├── migrations/              # SQL migrations được duyệt
│   ├── functions/               # Supabase Edge Functions
│   └── seed.sql                 # Dữ liệu mẫu không nhạy cảm
├── mqtt-worker/
│   ├── src/
│   │   ├── mqtt/                # MQTT connect, subscribe, publish
│   │   ├── handlers/            # Xử lý telemetry và command response
│   │   ├── services/            # Tương tác Supabase
│   │   ├── validators/          # Kiểm tra payload
│   │   └── index.ts
│   ├── package.json
│   └── tsconfig.json
├── tests/
├── .env.example
├── app.json
├── package.json
├── tsconfig.json
└── README.md
```

## 7. Dữ liệu và phân quyền
- Các nhóm dữ liệu chính: `accounts`, `profiles`, `lockers`, `locker_states`, `transactions`, `complaints`, `logs`.
- Tên cột và quan hệ thực tế phải căn cứ SQL schema được cung cấp; không tự ý suy diễn.
- Bật Row Level Security (RLS) cho các bảng truy cập từ ứng dụng.
- Người dùng chỉ xem dữ liệu cá nhân và giao dịch thuộc quyền.
- Shipper chỉ xem và thao tác các đơn được phân công.
- Admin được phép quản trị theo chính sách RLS đã định nghĩa.
- Không để ứng dụng tự quyết định quyền bằng cách chỉ ẩn nút giao diện.

## 8. MQTT đề xuất
- Topic thiết bị: `smartlocker/{locker_id}/telemetry`
- Topic lệnh: `smartlocker/{locker_id}/command`
- Topic phản hồi: `smartlocker/{locker_id}/response`
- Payload JSON phải có `locker_id`, `timestamp`, `event` và dữ liệu tương ứng.
- Worker xác thực thiết bị, kiểm tra payload, lưu trạng thái và nhật ký.
- Lệnh mở khóa/làm lạnh cần mã định danh lệnh để đối chiếu phản hồi.
- Dùng MQTT over TLS và thông tin xác thực riêng cho thiết bị.

## 9. Biến môi trường
Ứng dụng:
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

MQTT Worker:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `MQTT_BROKER_URL`
- `MQTT_USERNAME`
- `MQTT_PASSWORD`

Chỉ lưu biến bí mật ở môi trường server. Không commit `.env`.

## 10. Phạm vi triển khai
1. Khởi tạo Expo app, cấu hình TypeScript và giao diện nền.
2. Kết nối Supabase Auth, profile và phân quyền role.
3. Xây dựng chức năng người dùng và quản lý ngăn tủ.
4. Xây dựng giao dịch, shipper và khiếu nại.
5. Xây dựng MQTT Worker và tích hợp ESP32-S3.
6. Bổ sung Realtime, nhật ký, kiểm thử và hoàn thiện UI.
