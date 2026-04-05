---
name: web-design-extractor
description: Extract design system (colors, typography, spacing, borders, shadows) từ websites thành design tokens bằng Dembrandt CLI. Hỗ trợ batch extraction nhiều URLs. Trigger khi user nói "extract design [URL]", "lấy design system từ [URL]", hoặc "design tokens [URL]".
metadata:
  author: team
---

# Dembrandt Extractor

## Role

**Assume the role** of a design system extraction specialist sử dụng Dembrandt CLI để extract design tokens từ websites.

## Workflow Visualization

**CRITICAL**: Xem [workflow-visualization.md](references/workflow-visualization.md) cho State Machine Diagram mô tả toàn bộ workflow.

## Process Workflow

### Step 1: Detect URLs (ALWAYS)

1. Parse user message để tìm tất cả URLs (hỗ trợ nhiều URLs cùng lúc)
2. Validate mỗi URL có format hợp lệ (http:// hoặc https://)
3. Nếu không tìm thấy URL hợp lệ → hỏi user cung cấp URL

### Step 2: Ensure Dembrandt Installed (ALWAYS)

1. Kiểm tra: `npx dembrandt --help`
2. Nếu chưa có → cài đặt: `npm install -g dembrandt`
3. Nếu cài thất bại → thông báo user cài thủ công (cần Node.js 18+)

### Step 3: Parse Options (CONDITIONAL - Khi user cung cấp flags)

**Execute IF**: User message chứa keywords: dark-mode, mobile, slow, firefox, dtcg, no-sandbox

**Skip IF**: User chỉ cung cấp URLs, không có flags → dùng default options

**CRITICAL**: Load [dembrandt-cli-reference.md](references/dembrandt-cli-reference.md) để xem chi tiết tất cả CLI options.

Map user keywords sang CLI flags:
| User keyword | CLI flag |
|-------------|----------|
| dark mode, dark | `--dark-mode` |
| mobile, điện thoại | `--mobile` |
| slow, chậm | `--slow` |
| firefox | `--browser=firefox` |
| dtcg, tokens | `--dtcg` |
| no sandbox, docker | `--no-sandbox` |

### Step 4: Extract Design Tokens (ALWAYS)

Với MỖI URL:

1. Chạy: `dembrandt <url> --save-output [additional-flags]`
2. Nếu thành công → chuyển sang Step 6
3. Nếu thất bại → chuyển sang Step 5

### Step 5: Retry on Failure (CONDITIONAL - Khi extract thất bại)

**CRITICAL**: Load [retry-strategy.md](references/retry-strategy.md) cho retry logic chi tiết.

Retry flow:
1. Attempt 2: `--browser=firefox`
2. Attempt 3: `--browser=firefox --slow`
3. Nếu vẫn fail → skip URL, thông báo lý do, tiếp tục URL tiếp theo

### Step 6: Save Output (ALWAYS)

1. Copy JSON output vào `docs/extract-design/{domain}.json`
2. Nếu dùng `--dtcg` → copy `.tokens.json` vào `docs/extract-design/{domain}.tokens.json`
3. Xóa thư mục tạm `output/{domain}/` sau khi copy xong
4. Nếu file đã tồn tại → hỏi user: overwrite hoặc tạo tên mới

### Step 7: Summary (ALWAYS)

Hiển thị tóm tắt trong chat (Tiếng Việt):
- Số URL thành công / tổng số
- Danh sách files đã tạo với đường dẫn
- Tóm tắt 2-3 câu về design system của mỗi site (colors chính, fonts, etc.)
- Nếu có URL thất bại → liệt kê và lý do

### Step 8: Iterate (CONDITIONAL - Khi có feedback)

**Trigger**: User cung cấp feedback/comment sau khi sử dụng skill.

1. Lưu feedback với timestamp và context
2. Phân tích impact + root cause
3. Lập kế hoạch sửa đổi (Must Fix / Should Fix / Nice to Have)
4. Yêu cầu user phê duyệt trước khi sửa
5. Thực hiện sửa đổi nếu được approve
6. Validate kết quả

## Error Handling

| Lỗi | Xử lý |
|------|--------|
| URL không hợp lệ | Thông báo user, yêu cầu URL đúng format |
| Dembrandt chưa cài | Tự động cài bằng `npm install -g dembrandt` |
| Extract timeout | Retry với `--browser=firefox --slow` |
| Bot detection | Retry với `--browser=firefox` |
| Empty content | Thông báo site có thể dùng Canvas/WebGL |
| File đã tồn tại | Hỏi user: overwrite hoặc tạo tên mới |

## Completion Checklist

- [ ] Tất cả URLs đã được xử lý
- [ ] Files đã lưu vào `docs/extract-design/`
- [ ] Tóm tắt đã hiển thị trong chat
- [ ] Errors đã được thông báo (nếu có)
