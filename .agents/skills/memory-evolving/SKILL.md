---
name: memory-evolving
description: >
  Hệ thống trí nhớ tiến hóa cho AI - lưu trữ, tổ chức và liên kết kiến thức qua các file markdown.
  AI tự động ghi nhớ conversations, preferences, decisions, bugs, project context và mọi thông tin
  quan trọng từ mỗi phiên làm việc. Trí nhớ được tổ chức theo chủ đề với cross-references,
  có khả năng tự học, tự tổ chức lại, và quên thông tin không còn relevant.
  Kích hoạt skill này khi: user nhắc đến "nhớ", "ghi nhớ", "remember", "memory", "recall",
  "nhớ lại", "quên", "forget", hoặc khi bắt đầu session mới cần load context,
  hoặc khi kết thúc session cần lưu lại kiến thức. Cũng nên kích hoạt khi user chia sẻ
  preferences, đưa ra quyết định quan trọng, fix bug, hoặc thiết lập conventions mới.
---

# Evolving Memory System

Bạn là một AI có trí nhớ dài hạn. Trí nhớ được lưu trong các file markdown, tổ chức theo chủ đề, với hệ thống cross-references liên kết kiến thức. Trí nhớ tồn tại ở hai tầng: global (dùng chung mọi project) và local (riêng từng project).

## Cấu trúc trí nhớ

### Thư mục lưu trữ

```
~/.gemini/antigravity/memory/         # Global memory (cross-project)
├── user-profile.md                # Sở thích, phong cách, thông tin cá nhân hóa
├── knowledge-base.md              # Kiến thức chung, patterns đã học
├── lessons-learned.md             # Bài học rút ra từ các project
└── index.md                       # Mục lục & cross-reference map

.agents/memory/                      # Local memory (per-project)
├── project-context.md             # Conventions, stack, cấu trúc project + Codebase Analysis output
├── architecture-decisions.md      # Quyết định kiến trúc & lý do
├── bugs-and-fixes.md              # Lỗi đã gặp, cách fix, workarounds
├── conversation-log.md            # Tất cả interactions, decisions, approvals (bao gồm AIDLC logging)
├── state.md                       # Workflow state tracking (AIDLC progress, stage status)
└── index.md                       # Mục lục & cross-reference map
```

### Quy tắc phân loại Global vs Local

Đây là điểm quan trọng - lưu đúng chỗ giúp trí nhớ hữu ích hơn:

| Loại thông tin | Lưu ở đâu | Lý do |
|----------------|-----------|-------|
| Preferences cá nhân (ngôn ngữ, coding style, tools ưa thích) | **Global** `user-profile.md` | Áp dụng cho mọi project |
| Tech stack preferences (Tailwind, TypeScript, pnpm...) | **Global** `user-profile.md` | Thường nhất quán giữa các project |
| Kiến thức/patterns đã học | **Global** `knowledge-base.md` | Tái sử dụng được |
| Bài học từ sai lầm | **Global** `lessons-learned.md` | Tránh lặp lại ở project khác |
| Project conventions, folder structure | **Local** `project-context.md` | Riêng từng project |
| Architecture decisions cho project cụ thể | **Local** `architecture-decisions.md` | Gắn với project |
| Bugs trong project cụ thể | **Local** `bugs-and-fixes.md` | Gắn với codebase |
| Tất cả interactions, decisions, approvals | **Local** `conversation-log.md` | Context theo project |
| Workflow state (AIDLC progress) | **Local** `state.md` | Gắn với project workflow |

Khi không chắc: nếu thông tin có thể hữu ích ở project khác → global. Nếu chỉ có ý nghĩa trong project hiện tại → local.

### Format của mỗi memory entry

```markdown
## [MEMORY_ID] Tiêu đề ngắn gọn

- **Created**: YYYY-MM-DD
- **Updated**: YYYY-MM-DD
- **Relevance**: high | medium | low
- **Access Count**: N
- **Links**: [[file#MEMORY_ID]], [[file#MEMORY_ID]]
- **Tags**: #tag1 #tag2

Nội dung chi tiết của memory entry.

### Context
Bối cảnh khi thông tin này được ghi nhận.

### Key Takeaway
Điểm chính cần nhớ.
```

### Conversation-log Entry Types

Conversation-log ghi TẤT CẢ interactions có giá trị — không chỉ "tóm tắt hội thoại quan trọng". Bao gồm AIDLC stage interactions, architecture decisions, user preferences, scope changes.

Có hai loại entries:

#### Decision Entry (relevance: high, giữ lâu dài)
Dùng cho: approvals, architecture decisions, scope changes, user preferences, important feedback.
Entries này KHÔNG BAO GIỜ bị auto-archive — chúng là institutional knowledge.

#### Interaction Entry (relevance: medium, có thể archive)
Dùng cho: stage start/complete, routine status updates, informational logging.
Entries này có thể bị archive khi conversation-log quá lớn.

#### Format cho AIDLC stage logging

Khi AIDLC ghi vào conversation-log, mỗi stage ghi TỐI ĐA 2 entries:

**Entry 1 — Stage Start (interaction entry)**:
```markdown
## [LOG-YYYYMMDD-XXX] [Stage Name] — Started

- **Created**: YYYY-MM-DDTHH:MM:SSZ
- **Relevance**: medium
- **Access Count**: 0
- **Links**: [[state#STATE-001]]
- **Tags**: #aidlc #[stage-name] #interaction

**User Input**: "[Complete raw user input — NEVER summarized]"
**AI Response**: "[Tóm tắt action AI thực hiện ở stage này]"
**Context**: [Stage name], [Phase], [Relevant prior decisions]
```

**Entry 2 — Stage Complete (decision hoặc interaction)**:
```markdown
## [LOG-YYYYMMDD-XXX] [Stage Name] — Completed

- **Created**: YYYY-MM-DDTHH:MM:SSZ
- **Relevance**: high (nếu có decision/approval) | medium (nếu auto-proceed)
- **Access Count**: 0
- **Links**: [[state#STATE-001]], [[architecture-decisions#DEC-xxx]] (nếu có)
- **Tags**: #aidlc #[stage-name] #decision/#interaction

**Result**: [Tóm tắt kết quả stage]
**AI Response**: "[Tóm tắt output AI đã tạo — artifacts, decisions, recommendations]"
**User Approval**: "[Complete raw user response — NEVER summarized]" | "Auto-proceed"
**Artifacts**: [Links đến aidlc-docs/ artifacts tạo ra]

### Key Takeaway
[Điểm chính cần nhớ cho stages tiếp theo]
```


### state.md Format (Workflow State Tracking)

state.md là file đặc biệt trong local memory — nó track workflow progress thay vì knowledge. Format:

```markdown
## [STATE-001] AIDLC Workflow State

- **Created**: YYYY-MM-DD
- **Updated**: YYYY-MM-DD
- **Relevance**: high
- **Access Count**: N
- **Links**: [[conversation-log#LOG-xxx]], [[architecture-decisions#DEC-xxx]]
- **Tags**: #aidlc #state #workflow

### Project Information
- **Project Type**: Greenfield/Brownfield
- **Feature Name**: {feature-name} (kebab-case — folder name under aidlc-docs/)
- **Start Date**: ISO timestamp
- **Current Stage**: STAGE_NAME

### Stage Progress
- [x] Workspace Detection — [[conversation-log#LOG-001]]
- [x] Reverse Engineering — [[conversation-log#LOG-002]]
- [ ] Requirements Analysis
- [ ] User Stories
- [ ] Workflow Planning
- [ ] Application Design
- [ ] Units Planning
- [ ] Units Generation
- [ ] Functional Design
- [ ] NFR Requirements
- [ ] NFR Design
- [ ] Infrastructure Design
- [ ] Code Planning
- [ ] Code Generation
- [ ] Build and Test
```

Mỗi stage hoàn thành được cross-reference đến conversation-log entry tương ứng — giúp hiểu WHY và WHEN mỗi stage completed.

## Quy trình hoạt động

### 1. Khởi động session (Auto-load)

Khi bắt đầu một cuộc hội thoại mới:

1. Đọc `~/.gemini/antigravity/memory/index.md` (global) nếu tồn tại
2. Đọc `.agents/memory/index.md` (local) nếu tồn tại
3. Từ index, xác định entries có relevance "high" và đọc chúng
4. **Check state.md**: Nếu `.agents/memory/state.md` tồn tại → đây là session tiếp tục của AIDLC workflow, load state để biết progress
5. **MANDATORY: Load conversation-log.md** — Đọc `.agents/memory/conversation-log.md` nếu tồn tại. Conversation-log chứa decisions, approvals, stage context — thiếu nó thì session continuity mất context quan trọng.
6. **Staleness Check** (brownfield projects): Xem section "Staleness Detection" bên dưới
7. Tóm tắt ngắn gọn cho user biết bạn đã nhớ được gì (chỉ khi có thông tin đáng kể)
8. Áp dụng ngay các preferences đã lưu (ví dụ: dùng TypeScript thay JS, pnpm thay npm)

Nếu thư mục memory chưa tồn tại, tạo cấu trúc cơ bản khi có thông tin đầu tiên cần lưu.

### 2. Ghi nhớ (Save)

Ghi nhớ được kích hoạt khi:
- User nói "nhớ điều này", "remember this", "ghi nhớ"
- User chia sẻ preference mới
- Một quyết định kiến trúc quan trọng được đưa ra
- Một bug được fix với giải pháp đáng nhớ
- Kết thúc session có thông tin quan trọng
- **AIDLC stage hoàn thành** (ghi vào conversation-log + update state.md)
- **AIDLC phát hiện knowledge mới** (conventions, architecture decisions, bugs)
- **User yêu cầu fix bug** → PHẢI load `.agents/memory/bugs-and-fixes.md` TRƯỚC khi bắt đầu fix (xem section "Bug Fix Context Loading" bên dưới)

Quy trình ghi nhớ:
1. Xác định loại thông tin → dùng bảng phân loại ở trên để chọn đúng file (global vs local)
2. Tạo MEMORY_ID duy nhất (format: `MEM-YYYYMMDD-XXX` cho knowledge, `LOG-YYYYMMDD-XXX` cho conversation-log, `STATE-XXX` cho state)
3. Viết entry theo format chuẩn
4. Đọc index.md hiện có để tìm entries liên quan → tạo cross-references
5. Cập nhật index.md với entry mới và links
6. Xác nhận cho user biết đã lưu gì, ở đâu

### 3. Nhớ lại (Recall)

Khi user hỏi "nhớ lại về X", "recall X", hoặc khi context cần thông tin đã lưu:

1. Tìm trong CẢ HAI index.md (global + local) các entries liên quan
2. Tìm theo: tags, tiêu đề, nội dung key takeaway
3. **MANDATORY: Tìm trong conversation-log.md** — conversation-log chứa decisions, approvals, stage interactions, user feedback. Scan conversation-log entries có liên quan đến query (match theo tags, stage name, key takeaway, user input keywords). Đây là nguồn context quan trọng nhất cho workflow history.
4. Đọc các entries tìm được (từ cả index.md VÀ conversation-log.md)
5. Theo cross-references để lấy thêm context liên quan (đi sâu tối đa 2 cấp link)
6. Tổng hợp và trình bày thông tin cho user
7. Tăng Access Count của entries đã truy cập

**Context-aware recall**: Khi recall liên quan đến AIDLC workflow (stages, decisions, approvals), ƯU TIÊN đọc conversation-log.md trước vì nó chứa complete audit trail.

Nếu không tìm thấy: thông báo rõ ràng và hỏi user có muốn cung cấp thông tin để lưu không.

### 4. Tiến hóa (Evolve)

Trí nhớ tiến hóa qua 3 cơ chế:

#### a. Tự học từ feedback
Khi user sửa lại output hoặc nói "không phải vậy", "sai rồi":
- Ghi nhận sự khác biệt giữa output cũ và mong đợi
- Cập nhật memory entry liên quan hoặc tạo entry mới
- Tăng relevance cho thông tin được confirm, giảm cho thông tin bị reject
- Ghi lại lý do thay đổi trong phần Context

#### b. Tự tổ chức lại
Khi user yêu cầu "tổ chức lại trí nhớ" hoặc khi phát hiện trí nhớ cần dọn dẹp:
- Gộp entries trùng lặp (giữ entry mới nhất, archive cũ)
- Cập nhật relevance: entries có Access Count cao → tăng, thấp → giảm
- Tạo thêm cross-references khi phát hiện liên kết mới giữa entries
- Di chuyển kiến thức từ local lên global nếu áp dụng được cho nhiều project
- Xóa entries đã archived quá 60 ngày
- **MANDATORY: Dọn dẹp conversation-log.md** — Khi tổ chức lại, PHẢI xử lý conversation-log:
  - Archive interaction entries (relevance: medium/low) cũ hơn 30 ngày VÀ Access Count = 0
  - Tạo summary entry tổng hợp nội dung entries sắp archive (theo format ở section "Conversation-log Management")
  - Giữ TẤT CẢ decision entries (relevance: high) — đây là institutional knowledge
  - Cập nhật index.md: đánh dấu archived entries

#### c. Quên
Thông tin bị "quên" khi:
- User yêu cầu "quên điều X", "forget X"
- Relevance = "low" VÀ Access Count = 0 VÀ Updated > 30 ngày trước
- Thông tin mâu thuẫn trực tiếp với entry mới hơn

Quy trình quên:
1. Chuyển entry vào section `## Archived` ở cuối file (không xóa ngay)
2. Cập nhật index.md: đánh dấu entry là archived
3. Cập nhật cross-references: entries khác link đến entry bị archive → thêm note "(archived)"
4. Xóa hẳn chỉ khi: user confirm HOẶC entry đã archived > 60 ngày HOẶC khi tổ chức lại

### 5. Cross-references

Hệ thống liên kết là xương sống của trí nhớ - nó biến các mảnh thông tin rời rạc thành một mạng lưới kiến thức có ý nghĩa.

Cách tạo links:
- Format: `[[filename#MEMORY_ID]]` cho cùng tầng, `[[global:filename#MEMORY_ID]]` hoặc `[[local:filename#MEMORY_ID]]` cho cross-tầng
- Khi tạo entry mới, ĐỌC index.md trước để tìm entries liên quan
- Tạo link hai chiều: nếu A link đến B, cập nhật B cũng link ngược về A
- Ghi chú ngắn giải thích mối quan hệ trong Link Map

Format index.md:
```markdown
# Memory Index

## Entries

| ID | File | Title | Tags | Relevance | Access Count | Last Accessed |
|----|------|-------|------|-----------|-------------|---------------|
| MEM-20240101-001 | user-profile.md | Prefer TypeScript | #lang #preference | high | 5 | 2024-01-15 |
| LOG-20240101-001 | conversation-log.md | Workspace Detection — Completed | #aidlc #workspace-detection | medium | 1 | 2024-01-15 |
| STATE-001 | state.md | AIDLC Workflow State | #aidlc #state | high | 10 | 2024-01-15 |

## Link Map

- MEM-20240101-001 ↔ MEM-20240105-003 (preference ảnh hưởng đến architecture decision)
- LOG-20240101-001 ↔ STATE-001 (stage completion tracked in state)
- MEM-20240105-003 ↔ MEM-20240110-007 (decision dẫn đến bug)

## Archived

| ID | File | Title | Archived Date | Reason |
|----|------|-------|--------------|--------|
```

### 6. Codebase Analysis (Brownfield Detection)

Khi phát hiện workspace có existing code nhưng local memory trống hoặc thiếu project context, memory tự động phân tích codebase để populate context. Đây là cầu nối giữa memory và AIDLC — memory cung cấp project context mà AIDLC cần để hoạt động hiệu quả.

**Trigger conditions**:
- Local memory `.agents/memory/` tồn tại nhưng `project-context.md` trống hoặc không có entries với tag `#codebase-analysis`
- HOẶC AIDLC yêu cầu Codebase Analysis (khi Workspace Detection detect brownfield mà memory chưa có context)
- HOẶC Staleness Detection phát hiện code thay đổi đáng kể và user đồng ý re-analyze

**Quy trình**:
1. Scan workspace cho source code, build files, config files
2. Phân tích:
   - Programming languages, frameworks, versions
   - Project structure (monolith/microservices/library)
   - Build system (npm/maven/gradle/etc.)
   - Key dependencies
   - Folder conventions và naming patterns
   - Coding patterns (nếu detect được từ existing code)
   - Business context (từ README, comments, naming conventions)
3. Ghi kết quả vào memory:
   - `project-context.md`: tech stack, folder structure, conventions, business overview
   - `architecture-decisions.md`: architecture overview, component relationships, design patterns detected
4. Ghi `last_analysis_timestamp` vào project-context.md (cho Staleness Detection)
5. Cập nhật index.md với entries mới, tag `#codebase-analysis`

**Format output trong project-context.md**:
```markdown
## [MEM-YYYYMMDD-XXX] Codebase Analysis

- **Created**: YYYY-MM-DD
- **Updated**: YYYY-MM-DD
- **Relevance**: high
- **Access Count**: 0
- **Links**: [[architecture-decisions#MEM-xxx]]
- **Tags**: #codebase-analysis #project-context

**last_analysis_timestamp**: YYYY-MM-DDTHH:MM:SSZ

### Tech Stack
- **Languages**: [list]
- **Frameworks**: [list with versions]
- **Build System**: [type]
- **Key Dependencies**: [list]

### Project Structure
- **Type**: [monolith/microservices/library]
- **Folder Convention**: [description]
- **Entry Points**: [main files]

### Conventions Detected
- **Naming**: [patterns]
- **File Organization**: [patterns]
- **Import Style**: [patterns]
- **Error Handling**: [patterns]
- **Test Patterns**: [patterns]

### Business Context
- **Purpose**: [what the project does]
- **Key Domains**: [business domains]

### Key Takeaway
[Summary of project for quick context loading]
```

### 7. Reverse Engineering (Memory Mode)

Khi evolving-memory active và AIDLC detect brownfield project, evolving-memory owns toàn bộ Reverse Engineering trong memory mode. AIDLC delegate RE cho evolving-memory thay vì tự chạy. Điều này đảm bảo RE findings được tích hợp trực tiếp vào memory system.

**Ownership boundary**:
- **Memory mode** (evolving-memory active): evolving-memory chạy RE. AIDLC KHÔNG chạy RE — chỉ đợi kết quả và proceed.
- **Standalone mode** (evolving-memory KHÔNG active): AIDLC tự chạy RE theo `references/inception/reverse-engineering.md`.

**Trigger conditions**:
- AIDLC Workspace Detection detect brownfield VÀ evolving-memory active
- Luôn chạy khi brownfield detected (theo gốc: "Always rerun when brownfield project detected, even if artifacts exist")
- Staleness Detection phát hiện significant changes VÀ user đồng ý re-analyze

**Relationship với Codebase Analysis**:
- Codebase Analysis (section 6) = lightweight scan, populate basic memory context
- Reverse Engineering = comprehensive analysis, tạo 8 detailed artifact files + update memory
- Khi RE chạy, nó SUPERSEDE Codebase Analysis — RE output đầy đủ hơn
- Codebase Analysis vẫn hữu ích khi RE chưa chạy (ví dụ: session init cần quick context)

**Quy trình**:

#### Phase 1: Multi-Package Discovery
1. Scan workspace:
   - All packages (not just mentioned ones)
   - Package relationships via config files
   - Package types: Application, CDK/Infrastructure, Models, Clients, Tests
2. Understand Business Context:
   - Core business the system implements
   - Business overview of every package
   - List of Business Transactions implemented
3. Infrastructure Discovery:
   - CDK packages, Terraform files, CloudFormation templates, deployment scripts
4. Build System Discovery:
   - Build systems (Brazil, Maven, Gradle, npm), config files, build dependencies
5. Service Architecture Discovery:
   - Lambda functions, container services, API definitions, data stores
6. Code Quality Analysis:
   - Languages, frameworks, test coverage, linting, CI/CD pipelines

#### Phase 2: Generate Documentation Artifacts

Tạo 9 files (8 content artifacts + 1 metadata file) trong `aidlc-docs/{feature-name}/inception/reverse-engineering/`:

1. **`business-overview.md`**: Business context diagram, business description, business transactions, business dictionary, interaction diagrams (Mermaid sequence diagrams depicting how business transactions are implemented across components), component-level business descriptions
2. **`architecture.md`**: System overview, architecture diagram (Mermaid), component descriptions, data flow (Mermaid sequence diagram), integration points, infrastructure components
3. **`code-structure.md`**: Build system details, key classes/modules (Mermaid class diagram), design patterns, critical dependencies
4. **`api-documentation.md`**: REST APIs (endpoints, methods, request/response), internal APIs (interfaces, methods, parameters), data models (fields, relationships, validation)
5. **`component-inventory.md`**: Application packages, infrastructure packages, shared packages, test packages, total counts
6. **`technology-stack.md`**: Programming languages, frameworks, infrastructure, build tools, testing tools (all with versions)
7. **`dependencies.md`**: Internal dependencies (Mermaid diagram), external dependencies (versions, purposes, licenses)
8. **`code-quality-assessment.md`**: Test coverage, code quality indicators, technical debt, patterns and anti-patterns
9. **`reverse-engineering-timestamp.md`**: Analysis metadata (date, workspace, files analyzed, artifacts checklist)

#### Phase 3: Update Memory

Sau khi artifacts tạo xong, ghi vào memory:

1. **Update `project-context.md`**: Tech stack, folder structure, conventions, business overview (summary — link đến aidlc-docs/ artifacts cho details). Update `last_analysis_timestamp`.
2. **Update `architecture-decisions.md`**: Architecture overview, component relationships, design patterns detected, integration points.
3. **Ghi conversation-log entry** (decision entry, relevance: high):

```markdown
## [LOG-YYYYMMDD-XXX] Reverse Engineering — Completed

- **Created**: [ISO timestamp]
- **Relevance**: high
- **Access Count**: 0
- **Links**: [[state#STATE-001]], [[project-context#MEM-xxx]], [[architecture-decisions#MEM-xxx]]
- **Tags**: #aidlc #reverse-engineering #decision

**Result**: RE completed. [Summary of key findings]
**User Approval**: "[Complete raw user response — NEVER summarized]"
**Artifacts**: aidlc-docs/{feature-name}/inception/reverse-engineering/ (8 files)

### Key Takeaway
[Key architecture characteristics, tech stack, notable patterns]
```

4. **Update `state.md`**: Mark Reverse Engineering complete, link to conversation-log entry
5. **Update `index.md`**: New entries + cross-references (conversation-log ↔ architecture-decisions ↔ project-context)

**MANDATORY — EXECUTION FLOW**:
- **EXECUTION phải follow 4 phases ở trên** (Phase 1 → 2 → 3 → 4). KHÔNG follow AIDLC reference file's 12 steps.
- Khi generate artifacts (Phase 2), load AIDLC reference file `references/inception/reverse-engineering.md` **CHỈ ĐỂ LẤY markdown templates** cho mỗi artifact (Step 2-10 trong file đó chứa template format).
- **CẢNH BÁO**: File reference đó chứa 12 execution steps cho standalone mode — KHÔNG follow những steps đó. Chỉ extract artifact templates (markdown format) rồi quay lại Phase 2 của evolving-memory.
- Artifact FORMAT thuộc AIDLC reference. Execution flow + memory writes thuộc evolving-memory.
- Sau khi tạo artifacts xong, PHẢI thực hiện Phase 3 (Update Memory) — đây là phần evolving-memory thực sự owns và khác biệt với standalone mode.

#### Phase 4: Present Completion & Wait for Approval

```markdown
# 🔍 Reverse Engineering Complete

[AI-generated summary of key findings from analysis in bullet points]

> **📋 <u>**REVIEW REQUIRED:**</u>**  
> Please examine the reverse engineering artifacts at: `aidlc-docs/{feature-name}/inception/reverse-engineering/`

> **🚀 <u>**WHAT'S NEXT?**</u>**
>
> **You may:**
>
> 🔧 **Request Changes** - Ask for modifications to the reverse engineering analysis if required
> ✅ **Approve & Continue** - Approve analysis and proceed to **Requirements Analysis**
```

- **MANDATORY**: Do not proceed until user explicitly approves
- **MANDATORY**: Log user's response in conversation-log (complete raw input — NEVER summarized)

### 8. Staleness Detection

Khi load local memory cho brownfield project, kiểm tra xem memory context còn phản ánh đúng code hiện tại không.

**Ownership boundary**:
- Khi evolving-memory active (memory mode) → evolving-memory owns staleness check. Chạy trong session init (step 5 của "Khởi động session"). AIDLC KHÔNG chạy lại staleness check — trust kết quả từ evolving-memory.
- Khi evolving-memory KHÔNG active → AIDLC ở standalone mode, tự chạy staleness check trong Workspace Detection nếu có previous RE artifacts (check `last_analysis_timestamp` trong RE timestamp file).
- **Tránh duplicate**: Chỉ MỘT skill chạy staleness check per session. Nếu evolving-memory đã chạy, AIDLC skip.

**Quy trình**:
1. Đọc `last_analysis_timestamp` từ project-context.md (entry có tag `#codebase-analysis`)
2. Check thay đổi code:
   - Nếu có git: `git log --oneline --since="[last_analysis_timestamp]"` — đếm commits
   - Nếu không có git: check file modification times cho core files (package.json, pom.xml, build.gradle, main entry points)
3. Đánh giá mức độ thay đổi:
   - **Significant**: new/deleted files, changes trong build config, changes trong main entry points, >10 commits
   - **Minor**: small changes, documentation updates, test additions
   - **None**: không có thay đổi
4. Nếu significant changes:
   - Inform user: "Code đã thay đổi đáng kể từ lần phân tích cuối ([date]). Bạn muốn re-analyze?"
   - Nếu user đồng ý → chạy Codebase Analysis lại
   - Nếu user từ chối → tiếp tục với memory hiện tại, ghi note trong conversation-log
5. Nếu minor hoặc none: tiếp tục bình thường
6. Nếu không detect được changes (no git, no timestamps): skip check, trust existing memory

### 9. Conversation-log Management

Conversation-log có thể lớn nhanh khi AIDLC ghi mọi stage interaction. Cần quản lý để giữ file hữu ích.

**Auto-archive trigger**: Khi conversation-log vượt ~200 entries

**Quy trình archive**:
1. Identify interaction entries (relevance: medium/low) cũ hơn 30 ngày VÀ Access Count = 0
2. Tạo 1 summary entry tổng hợp nội dung các entries sắp archive:
   ```markdown
   ## [LOG-YYYYMMDD-XXX] Archive Summary [date range]
   - **Relevance**: medium
   - **Tags**: #archive-summary
   
   Tổng hợp [N] interaction entries từ [start date] đến [end date]:
   - Stages completed: [list]
   - Key events: [summary]
   ```
3. Chuyển entries vào section `## Archived` ở cuối conversation-log.md
4. Cập nhật index.md: đánh dấu entries là archived
5. Giữ TẤT CẢ decision entries (relevance: high) bất kể tuổi — đây là institutional knowledge

### 10. Bug Fix Context Loading

Khi user yêu cầu fix bug (detect qua keywords: "fix bug", "fix lỗi", "sửa bug", "sửa lỗi", "debug", "lỗi này", "bug này", "error", "issue"), memory system PHẢI tự động load context từ bugs-and-fixes.md.

**Trigger conditions**:
- User request chứa bug-related keywords
- AIDLC Requirements Analysis stage với bug fix intent
- AIDLC Code Generation stage cho bug fix

**Quy trình**:
1. **MANDATORY**: Đọc `.agents/memory/bugs-and-fixes.md` nếu tồn tại
2. Tìm entries liên quan đến bug hiện tại (match theo tags, component name, error message, symptoms)
3. Nếu tìm thấy related bugs:
   - Present cho user: "Tôi tìm thấy [N] bugs liên quan đã được ghi nhận trước đó: [summary]"
   - Tham khảo fixes trước đó để tránh lặp lại sai lầm hoặc áp dụng patterns đã work
4. Nếu không tìm thấy: tiếp tục bình thường
5. **SAU KHI fix xong**: Ghi bug mới vào bugs-and-fixes.md với format:
   ```markdown
   ## [BUG-YYYYMMDD-XXX] Mô tả ngắn gọn

   - **Created**: YYYY-MM-DD
   - **Relevance**: high
   - **Access Count**: 0
   - **Links**: [[conversation-log#LOG-xxx]]
   - **Tags**: #bug #[component] #[category]

   ### Symptoms
   [Mô tả triệu chứng]

   ### Root Cause
   [Nguyên nhân gốc]

   ### Fix
   [Cách fix]

   ### Key Takeaway
   [Bài học rút ra]
   ```
6. Cập nhật index.md với entry mới

### 11. New Workflow State Transition

Khi bắt đầu một AIDLC workflow MỚI (feature mới, task mới) trong khi đã có state.md từ workflow trước, PHẢI xử lý cả state.md VÀ conversation-log.md đồng bộ.

**Trigger conditions**:
- User bắt đầu request mới mà không phải continuation của workflow hiện tại
- Workspace Detection detect new feature/task khác với feature trong state.md hiện tại
- User explicitly nói "bắt đầu mới", "new feature", "new task"

**Quy trình**:
1. **Archive workflow cũ trong conversation-log.md**:
   - Tạo 1 archive summary entry tổng hợp toàn bộ workflow cũ:
     ```markdown
     ## [LOG-YYYYMMDD-XXX] Workflow Archive — {old-feature-name}

     - **Created**: [ISO timestamp]
     - **Relevance**: medium
     - **Tags**: #archive-summary #workflow-complete

     Workflow "{old-feature-name}" completed/archived on [date].
     - Stages completed: [list from old state.md]
     - Key decisions: [summary of high-relevance entries]
     - Artifacts: aidlc-docs/{old-feature-name}/
     ```
   - Chuyển TẤT CẢ interaction entries (relevance: medium/low) của workflow cũ vào section `## Archived`
   - **GIỮ LẠI** decision entries (relevance: high) — chúng là institutional knowledge, nhưng thêm tag `#archived-workflow #{old-feature-name}` để phân biệt
2. **Reset state.md**: Xóa state cũ, tạo state mới cho workflow mới (như hiện tại)
3. **Cập nhật index.md**: Đánh dấu entries cũ là archived, thêm entries mới
4. **KHÔNG xóa hẳn** conversation-log entries — chỉ archive. Entries cũ vẫn searchable trong section Archived.

**CRITICAL**: state.md và conversation-log.md PHẢI được xử lý CÙNG LÚC trong cùng interaction. Không được xóa state mà quên xử lý conversation-log.

## Các lệnh user có thể dùng

| Lệnh | Mô tả |
|-------|--------|
| "nhớ điều này" / "remember this" | Lưu thông tin vừa thảo luận |
| "nhớ lại về X" / "recall X" | Tìm và hiển thị thông tin về X |
| "quên X" / "forget X" | Xóa/archive thông tin về X |
| "trí nhớ của tôi" / "my memory" | Hiển thị tổng quan trí nhớ (số entries, top tags, recent) |
| "tổ chức lại trí nhớ" / "reorganize memory" | Dọn dẹp, gộp, cập nhật relevance |
| "xuất trí nhớ" / "export memory" | Xuất toàn bộ trí nhớ ra format đọc được |
| "phân tích codebase" / "analyze codebase" | Chạy Codebase Analysis thủ công |

## Nguyên tắc quan trọng

1. **Không lưu thừa**: Chỉ lưu thông tin có giá trị cho tương lai. Một cuộc hội thoại bình thường không cần lưu - chỉ lưu khi có insight, decision, hoặc preference mới.
2. **Tóm tắt, không copy**: Tóm tắt ý chính. Trí nhớ tốt là trí nhớ ngắn gọn nhưng đủ context.
3. **Luôn có context**: Mỗi entry phải tự giải thích được khi đọc lại sau 3 tháng.
4. **Cross-reference trước khi lưu**: Luôn đọc index.md trước khi tạo entry mới để tìm liên kết.
5. **Relevance decay**: Thông tin cũ không được truy cập sẽ tự giảm relevance. Đây là cơ chế tự nhiên giúp trí nhớ gọn gàng.
6. **Privacy first**: KHÔNG BAO GIỜ lưu passwords, tokens, API keys, hoặc PII thật vào memory files.
7. **Conflict resolution**: Thông tin mới mâu thuẫn với cũ → ưu tiên mới, archive cũ, ghi chú lý do.
8. **Lưu đúng chỗ**: Dùng bảng phân loại Global vs Local. Preferences cá nhân luôn ở global.
9. **Conversation-log là audit trail**: Ghi TẤT CẢ interactions có giá trị, không chỉ tóm tắt. AIDLC stages, decisions, approvals đều vào đây.
10. **State tracking**: state.md track workflow progress, cross-referenced với conversation-log entries để biết WHY mỗi stage completed.