# Retry Strategy

## Retry Flow

Khi `dembrandt <url>` thất bại, thực hiện retry theo thứ tự:

### Attempt 1: Default (Chromium headless)
```bash
dembrandt <url> --save-output
```

### Attempt 2: Switch browser (Firefox)
```bash
dembrandt <url> --save-output --browser=firefox
```
Firefox thường bypass Cloudflare và bot detection tốt hơn.

### Attempt 3: Slow mode + Firefox
```bash
dembrandt <url> --save-output --browser=firefox --slow
```
`--slow` tăng timeout 3x (24s hydration) cho JS-heavy sites.

### Attempt 4: Thông báo user
Nếu cả 3 attempts đều fail → thông báo user với lý do cụ thể và gợi ý:
- Kiểm tra URL có truy cập được không
- Thử lại sau (site có thể đang down)
- Site có thể dùng Canvas/WebGL (không hỗ trợ)

## Error Detection Patterns

| Error Pattern | Nguyên nhân | Retry Action |
|--------------|-------------|--------------|
| Timeout | JS-heavy site, slow network | `--slow` |
| Bot detection / Cloudflare | Anti-bot protection | `--browser=firefox` |
| Navigation failed | URL invalid hoặc site down | Thông báo user |
| Empty content | Site dùng Canvas/WebGL | Thông báo user (không retry) |
| Sandbox error | Docker/CI environment | `--no-sandbox` |

## Retry Rules

1. Mỗi URL retry tối đa 3 lần
2. Giữa mỗi retry, đợi 2 giây
3. Nếu URL fail sau 3 retries → skip URL, tiếp tục URL tiếp theo
4. Log mỗi retry attempt và kết quả
5. Cuối cùng báo cáo tổng hợp: bao nhiêu URL thành công / thất bại
