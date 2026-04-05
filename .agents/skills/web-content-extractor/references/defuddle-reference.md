# Defuddle CLI Reference

## Overview

Defuddle là thư viện JavaScript extract nội dung chính từ web pages, loại bỏ clutter (comments, sidebars, headers, footers, ads). Output là clean HTML hoặc Markdown.

- GitHub: https://github.com/kepano/defuddle
- npm: https://www.npmjs.com/package/defuddle

## Installation

### Kiểm tra đã cài chưa
```bash
npx defuddle --help
```

### Cài đặt global
```bash
npm install -g defuddle
```

**CRITICAL**: Defuddle cần Node.js. Nếu `npm` không có → thông báo user cài Node.js trước.

## CLI Usage

### Parse URL ra Markdown (dùng chính)
```bash
npx defuddle parse "https://example.com/article" --markdown
```

### Parse URL ra JSON (có metadata)
```bash
npx defuddle parse "https://example.com/article" --json
```

### Parse và lưu file
```bash
npx defuddle parse "https://example.com/article" --markdown --output result.md
```

### Lấy property cụ thể
```bash
npx defuddle parse "https://example.com/article" --property title
```

## CLI Options

| Option | Alias | Mô tả |
|--------|-------|--------|
| `--output <file>` | `-o` | Lưu output vào file |
| `--markdown` | `-m` | Chuyển content sang Markdown |
| `--md` | | Alias cho --markdown |
| `--json` | `-j` | Output JSON với metadata + content |
| `--property <name>` | `-p` | Lấy property cụ thể (title, description, domain) |
| `--debug` | | Bật debug mode |

## Quy trình Agent Sử Dụng

### Bước 1: Kiểm tra & Cài đặt
```bash
npx defuddle --help
```
Nếu lệnh thất bại → chạy `npm install -g defuddle`

### Bước 2: Extract Content
Với mỗi URL, chạy:
```bash
npx defuddle parse "<URL>" --markdown
```
Output markdown sẽ in ra stdout → agent capture và lưu vào file.

### Bước 3: Lấy Title cho Filename
```bash
npx defuddle parse "<URL>" --property title
```
Dùng title để tạo tên file kebab-case.

## Naming Convention cho Output Files

Tạo tên file từ title hoặc URL:
1. Lấy title bằng `--property title`
2. Chuyển sang kebab-case: lowercase, thay spaces bằng dashes
3. Loại bỏ ký tự đặc biệt
4. Giới hạn 60 ký tự
5. Thêm .md extension

Ví dụ:
- Title: "Getting Started with React" → `getting-started-with-react.md`
- URL: `https://example.com/blog/my-post` → `my-post.md`

## Response Properties (JSON mode)

| Property | Type | Mô tả |
|----------|------|--------|
| title | string | Tiêu đề bài viết |
| content | string | Nội dung đã clean |
| author | string | Tác giả |
| description | string | Mô tả/tóm tắt |
| domain | string | Tên miền |
| published | string | Ngày xuất bản |
| wordCount | number | Số từ |
| parseTime | number | Thời gian parse (ms) |

## Error Handling

| Lỗi | Nguyên nhân | Xử lý |
|------|-------------|--------|
| `command not found` | Defuddle chưa cài | Chạy `npm install -g defuddle` |
| `npm not found` | Node.js chưa cài | Thông báo user cài Node.js |
| Timeout / network error | URL không truy cập được | Skip URL, thông báo user |
| Empty output | Trang không có nội dung chính | Thông báo user |
