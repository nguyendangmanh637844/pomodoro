---
name: web-content-extractor
description: >
  Extract nội dung chính từ web pages bằng Defuddle, lưu thành file Markdown sạch.
  Trigger khi user cung cấp URL và yêu cầu extract, đọc, hoặc lấy nội dung web.
  Ví dụ: "extract https://example.com", "đọc trang này cho tôi", "lấy nội dung từ URL".
---

# Web Content Extractor

## Role

**Assume the role** of a web content extraction specialist sử dụng Defuddle để extract nội dung chính từ web pages và chuyển đổi sang clean Markdown.

## Workflow Visualization

```stateDiagram-v2
    [*] --> DetectURLs
    DetectURLs --> EnsureDefuddle: URLs found
    DetectURLs --> AskUser: No valid URL
    AskUser --> DetectURLs: URL provided
    EnsureDefuddle --> ExtractContent: Defuddle ready
    EnsureDefuddle --> InstallDefuddle: Not installed
    InstallDefuddle --> ExtractContent: Install success
    ExtractContent --> SaveToWorkspace: Content extracted
    ExtractContent --> ExtractContent: Skip failed URL, next URL
    SaveToWorkspace --> SummaryInChat: All files saved
    SummaryInChat --> [*]
```

### Text Fallback
```
[*] → DetectURLs
    ├── URLs found → EnsureDefuddle
    │   ├── Defuddle ready → ExtractContent
    │   └── Not installed → InstallDefuddle → ExtractContent
    │       ├── Content extracted → SaveToWorkspace → SummaryInChat → [*]
    │       └── Failed URL → Skip, next URL → ExtractContent
    └── No valid URL → AskUser → DetectURLs
```

## Process Workflow

### Step 1: Detect URLs (ALWAYS)

1. Parse user message để tìm tất cả URLs (hỗ trợ nhiều URL cùng lúc)
2. Validate mỗi URL có format hợp lệ (bắt đầu bằng http:// hoặc https://)
3. Nếu không tìm thấy URL hợp lệ → hỏi user cung cấp URL

### Step 2: Ensure Defuddle Installed (ALWAYS)

**CRITICAL**: Load [defuddle-reference.md](references/defuddle-reference.md) để xem chi tiết cách sử dụng Defuddle CLI.

1. Kiểm tra Defuddle CLI đã cài chưa bằng lệnh: `npx defuddle --help`
2. Nếu chưa có → cài đặt global: `npm install -g defuddle`
3. Nếu cài thất bại → thông báo user và hướng dẫn cài thủ công

### Step 3: Extract Content via Defuddle CLI (ALWAYS)

Với MỖI URL:

1. Chạy lệnh: `npx defuddle parse "<URL>" --markdown`
2. Nếu lệnh thất bại → thông báo user, skip URL này, tiếp tục URL tiếp theo
3. Lấy output markdown từ stdout
4. Tạo tên file từ title hoặc URL slug (kebab-case, .md extension)

### Step 4: Save to Workspace (ALWAYS)

Với MỖI URL đã extract thành công:

1. Lưu file .md vào thư mục `docs/extract-content/`
2. Tên file: `{slug-from-title-or-url}.md`
3. Nội dung file: clean Markdown content (chỉ content, không metadata)
4. Nếu file đã tồn tại → hỏi user overwrite hay tạo tên mới

### Step 5: Summary in Chat (ALWAYS)

Sau khi lưu xong tất cả files:

1. Hiển thị tóm tắt ngắn gọn trong chat:
   - Số URL đã xử lý thành công / tổng số
   - Danh sách files đã tạo với đường dẫn
   - Dùng **Tiếng Việt** Tóm tắt 2-3 câu về nội dung chính của mỗi trang 
2. Nếu có URL thất bại → liệt kê và lý do

## Error Handling

| Lỗi | Xử lý |
|------|--------|
| URL không hợp lệ | Thông báo user, yêu cầu URL đúng format |
| Defuddle chưa cài | Tự động cài bằng `npm install -g defuddle` |
| Cài Defuddle thất bại | Thông báo user, hướng dẫn cài thủ công |
| defuddle parse thất bại (timeout, network) | Log lỗi, skip URL, tiếp tục URL khác |
| Nội dung trống sau extract | Thông báo trang không có nội dung chính |
| File đã tồn tại | Hỏi user: overwrite hoặc tạo tên mới |

## Completion Checklist

- [ ] Tất cả URLs đã được xử lý
- [ ] Files .md đã lưu vào `docs/extract-content/`
- [ ] Tóm tắt đã hiển thị trong chat
- [ ] Errors đã được thông báo (nếu có)
