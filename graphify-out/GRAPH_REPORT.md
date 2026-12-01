# Graph Report - SmartLocker  (2026-12-01)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 56 nodes · 86 edges · 10 communities (9 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- AGENTS.md
- SPEC.md — SmartLocker App
- smartlocker.sql
- account
- complaints
- locker
- locker_log
- 3. Vai trò và chức năng
- transaction_history

## God Nodes (most connected - your core abstractions)
1. `SPEC.md — SmartLocker App` - 11 edges
2. `trading_session` - 10 edges
3. `account` - 10 edges
4. `locker` - 8 edges
5. `locker_log` - 8 edges
6. `complaints` - 7 edges
7. `transaction_history` - 6 edges
8. `complaint_history` - 4 edges
9. `3. Vai trò và chức năng` - 4 edges
10. `activity_log` - 3 edges

## Surprising Connections (you probably didn't know these)
- `complaints` --references--> `trading_session`  [EXTRACTED]
  database/smartlocker.sql → database/smartlocker.sql  _Bridges community 2 → community 4_
- `locker_log` --references--> `trading_session`  [EXTRACTED]
  database/smartlocker.sql → database/smartlocker.sql  _Bridges community 2 → community 6_
- `trading_session` --references--> `account`  [EXTRACTED]
  database/smartlocker.sql → database/smartlocker.sql  _Bridges community 2 → community 3_
- `trading_session` --references--> `locker`  [EXTRACTED]
  database/smartlocker.sql → database/smartlocker.sql  _Bridges community 2 → community 5_
- `transaction_history` --references--> `trading_session`  [EXTRACTED]
  database/smartlocker.sql → database/smartlocker.sql  _Bridges community 2 → community 8_

## Import Cycles
- None detected.

## Communities (10 total, 1 thin omitted)

### Community 0 - "AGENTS.md"
Cohesion: 0.17
Nodes (11): 10. Điều kiện hoàn thành, 1. Vai trò, 2. Quy tắc bắt buộc, 3. Công nghệ và quy ước, 4. Kiến trúc thư mục, 5. Database và Supabase, 6. Role và quyền, 7. Trạng thái Locker và IoT (+3 more)

### Community 1 - "SPEC.md — SmartLocker App"
Cohesion: 0.18
Nodes (10): 10. Phạm vi triển khai, 1. Mục tiêu, 2. Công nghệ sử dụng, 4. Quy tắc nghiệp vụ chính, 5. Kiến trúc tổng thể, 6. Cấu trúc thư mục đề xuất, 7. Dữ liệu và phân quyền, 8. MQTT đề xuất (+2 more)

### Community 2 - "smartlocker.sql"
Cohesion: 0.60
Nodes (5): idx_session_locker, idx_session_recipient, idx_session_shipper, idx_session_status, trading_session

### Community 3 - "account"
Cohesion: 0.33
Nodes (6): account, activity_log, idx_account_role, idx_activity_account_time, role, user_profile

### Community 4 - "complaints"
Cohesion: 0.40
Nodes (5): complaint_history, complaints, idx_complaint_account, idx_complaint_history_time, idx_complaint_status

### Community 5 - "locker"
Cohesion: 0.50
Nodes (4): controller_device, idx_locker_device, locker, locker_states

### Community 6 - "locker_log"
Cohesion: 0.50
Nodes (4): idx_locker_log_device_time, idx_locker_log_locker_time, idx_locker_log_type_time, locker_log

### Community 7 - "3. Vai trò và chức năng"
Cohesion: 0.50
Nodes (4): 3.1. Người dùng, 3.2. Shipper, 3.3. Admin, 3. Vai trò và chức năng

### Community 8 - "transaction_history"
Cohesion: 0.67
Nodes (3): idx_transaction_locker_time, idx_transaction_session_time, transaction_history

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `SPEC.md — SmartLocker App` connect `SPEC.md — SmartLocker App` to `3. Vai trò và chức năng`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Why does `3. Vai trò và chức năng` connect `3. Vai trò và chức năng` to `SPEC.md — SmartLocker App`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Why does `account` connect `account` to `transaction_history`, `smartlocker.sql`, `complaints`, `locker_log`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._