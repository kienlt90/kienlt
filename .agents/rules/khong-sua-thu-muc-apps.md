---
trigger: always_on
---

Thư mục `apps/` (kể cả `apps/registry.js`) do Claude phát triển. Không sửa, xóa, đổi tên hay di chuyển bất kỳ file nào trong `apps/`.

Trong `main.html`, giữ nguyên dòng `<script src="apps/registry.js"></script>` ngay trước `</body>` và giữ nguyên các id `modulesContainer`, `modules-count-text`, khóa `localStorage` `vnpt_his_session`.

Chi tiết xem `AGENTS.md` ở thư mục gốc.
