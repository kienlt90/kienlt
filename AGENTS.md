# Quy tắc cho AI agent (Antigravity, Claude, ...)

Repo này có hai vùng code do hai công cụ khác nhau phát triển:

| Vùng | Ai phát triển | Quy tắc |
|---|---|---|
| Thư mục gốc (`main.html`, `index.html`, `app.js`, các file `*.html` khác) | Antigravity | Claude **không sửa** |
| `apps/` (gồm `apps/registry.js`) | Claude | Antigravity **không sửa, không xóa, không đổi tên, không di chuyển** |

## Điểm nối duy nhất giữa hai vùng

Ngay trước `</body>` trong `main.html` có dòng:

```html
<script src="apps/registry.js"></script>
```

- **Không xóa, không đổi đường dẫn dòng này** khi refactor `main.html`.
- `apps/registry.js` chèn thẻ vào `#modulesContainer` và đọc `#modules-count-text`, `localStorage['vnpt_his_session']`. Nếu cần đổi các id/khóa này, hãy ghi chú lại trong file này.

## Khi dọn dẹp repo

Không coi `apps/` là file thừa. Không dùng `git push --force` lên nhánh `main`.
