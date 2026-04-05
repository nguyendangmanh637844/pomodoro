# Dembrandt CLI Reference

## Overview

Dembrandt extract design system (colors, typography, spacing, borders, shadows, components) từ bất kỳ website nào thành design tokens. Dùng Playwright để render page và phân tích computed styles.

- npm: https://www.npmjs.com/package/dembrandt
- Requires: Node.js 18+

## Installation

### Kiểm tra đã cài chưa
```bash
npx dembrandt --help
```

### Cài đặt global
```bash
npm install -g dembrandt
```

## CLI Commands

### Basic extraction
```bash
dembrandt <url>
```

### Với options
```bash
dembrandt <url> [options]
```

## CLI Options

| Option | Mô tả |
|--------|--------|
| `--save-output` | Lưu JSON vào output/{domain}/TIMESTAMP.json |
| `--json-only` | Output raw JSON ra terminal (không format, không save) |
| `--dtcg` | Export W3C Design Tokens format (.tokens.json) |
| `--dark-mode` | Extract colors từ dark mode variant |
| `--mobile` | Mobile viewport (390x844, iPhone 12/13/14/15) |
| `--slow` | 3x longer timeouts (24s hydration) cho JS-heavy sites |
| `--no-sandbox` | Disable Chromium sandbox (Docker/CI) |
| `--browser=firefox` | Dùng Firefox thay Chromium (bypass Cloudflare) |

## Output Directory

Dembrandt mặc định lưu vào `output/{domain}/`. Skill này sẽ copy kết quả sang workspace directory:

```
docs/extract-design/{domain}.json
docs/extract-design/{domain}.tokens.json  (nếu dùng --dtcg)
```

**Quy trình lưu**:
1. Chạy `dembrandt <url> --save-output` → output tạm vào `output/{domain}/`
2. Copy file JSON mới nhất sang `docs/extract-design/{domain}.json`
3. Nếu dùng `--dtcg` → copy `.tokens.json` sang `docs/extract-design/{domain}.tokens.json`
4. Xóa thư mục tạm `output/{domain}/` sau khi copy xong
5. Nếu file đã tồn tại → hỏi user: overwrite hoặc tạo tên mới

## What Gets Extracted

- Colors (semantic, palette, CSS variables)
- Typography (fonts, sizes, weights, sources)
- Spacing (margin/padding scales)
- Borders (radius, widths, styles, colors)
- Shadows
- Components (buttons, badges, inputs, links)
- Breakpoints
- Icons & frameworks

## Color Confidence Levels

| Level | Meaning |
|-------|---------|
| High | Logo, brand elements, primary buttons |
| Medium | Interactive elements, icons, navigation |
| Low | Generic UI components (filtered from display) |

Terminal chỉ hiển thị high + medium confidence. Full palette trong JSON output.

## Limitations

- Dark mode cần `--dark-mode` flag (không auto-detect)
- Canvas/WebGL sites không analyze được
- JS-heavy sites cần hydration time (8s + 4s stabilization)
- Default viewport: 1920x1080 (dùng `--mobile` cho 390x844)
