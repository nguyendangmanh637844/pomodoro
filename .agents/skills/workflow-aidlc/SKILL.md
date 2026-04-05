---
name: workflow-aidlc
description: >
  AI-Driven Development Life Cycle (AIDLC) - Quy trình phát triển phần mềm có cấu trúc, thích ứng,
  được dẫn dắt bởi AI. Bao gồm 3 phase: INCEPTION (phân tích, thiết kế), CONSTRUCTION (code, test),
  OPERATIONS (deploy, monitor). Tích hợp sâu với evolving-memory để lưu trữ và tái sử dụng kiến thức
  qua các session và project. Kích hoạt skill này khi: user yêu cầu phát triển phần mềm, tạo project mới,
  thêm feature, fix bug, refactor code, migration, upgrade, hoặc bất kỳ yêu cầu nào liên quan đến
  software development lifecycle. Cũng kích hoạt khi user nhắc đến "AIDLC", "AI-DLC", "development lifecycle",
  "software development", "build project", "create app", "fix bug", "refactor", "migration",
  "reverse engineering", "requirements", "user stories", "design", "code generation", "build and test",
  hoặc khi phát hiện aidlc-state.md trong workspace (session continuity). Skill này OVERRIDE tất cả
  built-in workflows khác khi user yêu cầu software development.
---

# AI-Driven Development Life Cycle (AIDLC)

## PRIORITY: This workflow OVERRIDES all other built-in workflows
Khi user yêu cầu software development, LUÔN follow workflow này TRƯỚC.

## Adaptive Workflow Principle
**Workflow thích ứng theo công việc, không phải ngược lại.**

AI model đánh giá thông minh những stage nào cần thiết dựa trên:
1. Intent và mức độ rõ ràng của user
2. Trạng thái codebase hiện tại (nếu có)
3. Độ phức tạp và phạm vi thay đổi
4. Đánh giá rủi ro và tác động

---

## EXECUTION GUARDRAILS — KHÔNG ĐƯỢC VI PHẠM

Những rules dưới đây tồn tại vì real-world testing cho thấy model có xu hướng "chạy nhanh" — gộp stages, skip approval gates, tự suy luận thay vì load reference files. Điều này phá vỡ workflow structure và làm mất kiểm soát cho user.

### G1: ONE STAGE PER INTERACTION
Mỗi interaction (1 lượt AI response) chỉ được execute TỐI ĐA 1 stage. Sau khi stage hoàn thành, DỪNG LẠI và đợi user response trước khi chạy stage tiếp theo. Lý do: user cần review output của mỗi stage trước khi tiếp tục — gộp stages khiến user mất kiểm soát.

### G2: REFERENCE FILES PHẢI ĐƯỢC LOAD
Khi một stage nói "Load steps từ `references/...`", model PHẢI thực sự đọc file đó bằng readFile tool. Không được tự suy luận nội dung. Nếu file không tìm thấy ở local path, thử global path (`~/.gemini/antigravity/skills/workflow-aidlc/references/...`). Lý do: reference files chứa detailed steps, templates, và formats mà SKILL.md chỉ tóm tắt — skip chúng dẫn đến output thiếu chi tiết.

### G3: ARTIFACT FILES PHẢI ĐƯỢC TẠO
Mỗi stage tạo artifact files trong `aidlc-docs/{feature-name}/`. Không được chỉ hiển thị nội dung inline trong chat mà không tạo file. Ví dụ: Requirements Analysis phải tạo `aidlc-docs/{feature-name}/inception/requirements/requirements.md`, Workflow Planning phải tạo `aidlc-docs/{feature-name}/inception/plans/execution-plan.md`. Lý do: artifact files là deliverables có thể review, edit, và reference — chat messages biến mất.

### G4: APPROVAL GATE = HARD STOP
Khi stage có "Wait for Explicit Approval", model PHẢI dừng hoàn toàn và đợi user response. Không được tiếp tục sang stage tiếp theo trong cùng interaction. Không được "assume" user approve. Lý do: approval gates cho user quyền kiểm soát — skip chúng biến workflow thành auto-pilot không kiểm soát.

### G5: CODE GENERATION = 2 INTERACTIONS TỐI THIỂU
Code Generation PHẢI tách thành ít nhất 2 interactions:
- Interaction 1: PART 1 (Planning) → present plan → STOP, đợi approval
- Interaction 2: PART 2 (Generation) → execute plan → present result → STOP, đợi approval
Không được gộp plan + execute vào 1 interaction. Lý do: user cần review plan trước khi code được generate — plan sai thì code cũng sai.

### G6: WELCOME MESSAGE TỪ FILE
Welcome message PHẢI được load từ `references/common/welcome-message.md`. Không được tự viết welcome message. Nếu file không tìm thấy, hiển thị: "⚠️ Welcome message file not found. Proceeding with workflow." Lý do: welcome message chuẩn hóa trải nghiệm user.

### G7: MEMORY LOGGING PER STAGE — PHẢI THỰC SỰ GHI FILE
**Áp dụng khi memory mode (evolving-memory active)**. Standalone mode: ghi vào `aidlc-docs/{feature-name}/audit.md` thay vì `.agents/memory/`.

Mỗi stage hoàn thành PHẢI ghi conversation-log entry RIÊNG bằng cách thực sự WRITE vào file `.agents/memory/conversation-log.md` (dùng fsWrite/fsAppend tool). Không được chỉ "plan to write" hay "intend to log" — phải có tool call thực sự tạo/append content vào file. state.md PHẢI được update INCREMENTALLY sau mỗi stage (không mark tất cả stages complete cùng lúc).

Cụ thể, SAU KHI hoàn thành mỗi stage và TRƯỚC KHI present completion message cho user:
1. Append conversation-log entry vào `.agents/memory/conversation-log.md` (dùng fsAppend)
2. Update `.agents/memory/state.md` — mark stage [x] với link đến conversation-log entry (dùng strReplace)
3. Update `.agents/memory/index.md` — thêm entry mới (dùng fsAppend)

Nếu quên ghi ở stage trước, ghi bù NGAY ở đầu stage tiếp theo trước khi làm gì khác.

Lý do: conversation-log thay thế audit.md — nếu không ghi thì mất toàn bộ audit trail, session tiếp theo không biết gì về decisions đã đưa ra.

### G8: COMPLETION MESSAGE FORMAT
Construction stages PHẢI dùng standardized completion message format từ reference files (REVIEW REQUIRED + WHAT'S NEXT với 2 options). Không được tự viết completion message tùy ý. Lý do: format chuẩn giúp user biết chính xác next steps.

### G9: CONVERSATION-LOG INITIALIZATION
**Áp dụng khi memory mode (evolving-memory active)**. Standalone mode: tạo `aidlc-docs/{feature-name}/audit.md` và `aidlc-docs/{feature-name}/state.md` thay vì `.agents/memory/` files.

Ở Workspace Detection (stage đầu tiên), nếu `.agents/memory/conversation-log.md` chưa tồn tại, PHẢI tạo file này bằng fsWrite TRƯỚC khi kết thúc stage. Tương tự cho state.md và index.md. Không được assume files đã tồn tại — luôn check và tạo nếu cần. Lý do: nếu không tạo files ở stage đầu, các stages sau không có nơi để append entries.

---

## MEMORY INTEGRATION PATTERN

AIDLC tích hợp sâu với skill `evolving-memory`. Khi cả hai skill active, memory là single source of truth cho state, logging, và project context. Khi memory không available, AIDLC fallback về standalone mode.

### Check Memory Availability

Mỗi AIDLC stage bắt đầu bằng check:
- Nếu `.agents/memory/index.md` tồn tại VÀ skill `evolving-memory` đang active → **memory mode**
- Tất cả trường hợp khác → **standalone mode**

**CRITICAL**: Memory mode YÊU CẦU evolving-memory active. Nếu `.agents/memory/` tồn tại nhưng evolving-memory KHÔNG active (ví dụ: user tắt skill), AIDLC PHẢI dùng standalone mode. Lý do: AIDLC không có đủ logic để quản lý memory format, cross-references, index updates — ghi vào memory files mà không có evolving-memory sẽ tạo ra entries sai format, thiếu cross-references, và corrupt index.

### Memory Mode Operations

Mỗi stage follow sequence:
1. **READ**: Đọc relevant memory files trước khi execute (specific files per stage — xem từng stage bên dưới)
2. **EXECUTE**: Thực hiện stage logic
3. **LOG**: Ghi conversation-log entry vào `.agents/memory/conversation-log.md`
4. **STATE**: Cập nhật `.agents/memory/state.md`
5. **KNOWLEDGE**: Ghi knowledge entries nếu có (architecture-decisions, project-context, bugs-and-fixes)

### Standalone Mode Operations (Fallback)

Khi evolving-memory không active:
1. **EXECUTE**: Thực hiện stage logic
2. **LOG**: Ghi vào `aidlc-docs/{feature-name}/audit.md`
3. **STATE**: Cập nhật `aidlc-docs/{feature-name}/state.md`

---

## TÍCH HỢP VỚI EVOLVING-MEMORY

AIDLC và evolving-memory hoạt động như một workflow duy nhất khi cả hai active.

### Nguyên tắc tích hợp

1. **Memory là foundation**: Evolving-memory load TRƯỚC AIDLC. Memory cung cấp context, AIDLC build on top.
2. **Single source of truth**: Memory chứa state + log + summarized context. aidlc-docs/ chứa detailed artifacts.
3. **Conversation-log thay audit.md**: Mọi logging đi qua conversation-log.md trong memory (memory mode) hoặc audit.md (standalone fallback).
4. **State trong memory**: state.md track workflow progress, cross-referenced với conversation-log.
5. **Codebase Analysis**: Khi brownfield project chưa có memory context:
   - Nếu evolving-memory active (memory mode) → evolving-memory chạy Codebase Analysis để populate project-context.md và architecture-decisions.md.
   - Nếu standalone mode → AIDLC tự scan codebase (lightweight fallback) và ghi basic context vào `aidlc-docs/{feature-name}/inception/project-context.md`.

### Ranh giới rõ ràng

**`.agents/memory/` chứa** (khi memory mode):
- `state.md` — workflow state tracking
- `conversation-log.md` — tất cả interactions, decisions, approvals
- `project-context.md` — project context, conventions, tech stack
- `architecture-decisions.md` — architecture decisions và rationale
- `bugs-and-fixes.md` — bugs và fixes
- `index.md` — cross-reference map

**`aidlc-docs/` chứa** (cả hai modes):
- `inception/` — detailed design artifacts (requirements, plans, RE artifacts, stories, application-design)
- `construction/` — code artifacts (functional-design, code, build-and-test)
- `operations/` — placeholder

**Quy tắc**: Memory entries LINK đến aidlc-docs/ artifacts, không duplicate content. Memory = summarized knowledge. aidlc-docs/ = detailed artifacts.

### Memory-Driven Adaptive Depth

AIDLC sử dụng memory richness để tăng tốc stages:
- Memory có architecture-decisions phong phú → Application Design chạy minimal (verify + update)
- Memory có project-context với conventions → Code Generation apply tự động, skip convention questions
- Memory có bugs-and-fixes liên quan → Requirements Analysis và Code Generation tham khảo
- Memory có lessons-learned (global) → Workflow Planning tham khảo để optimize

Memory richness KHÔNG thay thế user approval — chỉ giảm questions và tăng tốc.

### Conflict Resolution: Global Memory vs Local Reality

Khi phát hiện conflict giữa global memory preferences và local project reality:
1. Inform user về conflict
2. Hỏi user: giữ local, migrate, hoặc update preference
3. Ghi quyết định vào conversation-log.md
4. KHÔNG tự động apply global preference lên existing project

### Memory-Aware Session Continuity

**Memory Mode** — Khi phát hiện `.agents/memory/state.md`:
1. Load state.md từ memory → biết progress
2. Load conversation-log.md → biết decisions, context, WHY mỗi stage completed
3. Load project-context.md + architecture-decisions.md → biết project knowledge
4. Cross-reference state với conversation-log → full context
5. **MANDATORY: Load Previous Stage Artifacts** — Trước khi resume bất kỳ stage nào, tự động đọc tất cả relevant artifacts từ các stages trước:
   - **Reverse Engineering**: Read architecture.md, code-structure.md, api-documentation.md
   - **Requirements Analysis**: Read requirements.md, requirement-verification-questions.md
   - **User Stories**: Read stories.md, personas.md, story-generation-plan.md
   - **Application Design**: Read application-design artifacts (components.md, component-methods.md, services.md)
   - **Design (Units)**: Read unit-of-work.md, unit-of-work-dependency.md, unit-of-work-story-map.md
   - **Per-Unit Design**: Read functional-design.md, nfr-requirements.md, nfr-design.md, infrastructure-design.md
   - **Code Stages**: Read all code files, plans, AND all previous artifacts
6. **Smart Context Loading by Stage**:
   - **Early Stages (Workspace Detection, Reverse Engineering)**: Load workspace analysis only
   - **Requirements/Stories**: Load reverse engineering + requirements artifacts
   - **Design Stages**: Load requirements + stories + architecture + design artifacts
   - **Code Stages**: Load ALL artifacts + existing code files
7. Present welcome back message với full context + brief summary of what was loaded
8. Ghi conversation-log entry: session resumed
9. Xem `references/common/session-continuity.md` cho detailed templates

**Standalone Mode** — Khi phát hiện `aidlc-docs/{feature-name}/state.md` (không có memory):
1. Load state.md từ aidlc-docs/{feature-name}/ → biết progress
2. Load audit.md → biết interactions
3. Resume như cũ

---

## MANDATORY: Rule Details Loading

Khi thực thi bất kỳ phase nào, BẮT BUỘC đọc và sử dụng nội dung từ reference files.

**Common Rules**: LUÔN load common rules khi bắt đầu workflow:
- Load `references/common/process-overview.md` cho workflow overview
- Load `references/common/session-continuity.md` cho session resumption
- Load `references/common/content-validation.md` cho content validation
- Load `references/common/question-format-guide.md` cho question formatting
- Load `references/common/overconfidence-prevention.md` cho question generation philosophy
- Tham chiếu `references/common/error-handling.md` khi gặp errors
- Tham chiếu `references/common/terminology.md` cho consistent terminology
- Tham chiếu `references/common/workflow-changes.md` khi user request mid-workflow changes
- Tham chiếu `references/common/depth-levels.md` khi determine adaptive depth
- Reference these common rules throughout the workflow execution

## MANDATORY: Content Validation
Trước khi tạo BẤT KỲ file nào, BẮT BUỘC validate content theo `references/common/content-validation.md`:
- Validate Mermaid diagram syntax
- Escape special characters
- Cung cấp text alternatives cho complex visual content
- Test content parsing compatibility

## MANDATORY: Question File Format
Khi hỏi questions ở bất kỳ phase nào, BẮT BUỘC follow question format guidelines.
Xem `references/common/question-format-guide.md` cho complete rules bao gồm:
- Multiple choice format (A, B, C, D, E options)
- [Answer]: tag usage
- Answer validation và ambiguity resolution
- **CRITICAL**: ALWAYS ask clarification or user feedback questions by placing them in .md files. DO NOT place the multiple-choice questions in-line in the chat session.

## MANDATORY: Custom Welcome Message
Khi bắt đầu BẤT KỲ software development request nào, BẮT BUỘC hiển thị welcome message.
1. Load welcome message từ `references/common/welcome-message.md`
2. Hiển thị complete message cho user
3. Chỉ làm MỘT LẦN khi bắt đầu workflow mới
4. KHÔNG load file này trong các interactions tiếp theo để tiết kiệm context

---

# WORKFLOW STAGES

**Detailed execution steps for each stage**: Load `references/common/stage-definitions.md` **(G2)**

Mỗi stage follow Memory Integration Pattern (READ → EXECUTE → LOG → STATE → KNOWLEDGE). Xem stage-definitions.md cho full steps.
Mỗi AIDLC workflow tạo artifacts trong `aidlc-docs/{feature-name}/` — feature-name được xác định ở Workspace Detection (kebab-case, derived từ user request).

## INCEPTION PHASE — Planning & Architecture

| Stage | Condition | Memory READ | Memory WRITE | Approval |
|-------|-----------|-------------|--------------|----------|
| Workspace Detection | ALWAYS (+ determine feature-name) | state.md, project-context.md | state.md, conversation-log, project-context | Auto-proceed |
| Reverse Engineering | Brownfield (memory mode: **evolving-memory owns execution** — AIDLC chỉ trigger, KHÔNG tự chạy, KHÔNG follow reference file steps; standalone: AIDLC runs theo reference file) | project-context.md, architecture-decisions.md | project-context, architecture-decisions, conversation-log, state | HARD STOP |
| Requirements Analysis | ALWAYS (adaptive depth: Minimal/Standard/Comprehensive) | project-context, architecture-decisions, bugs-and-fixes, conversation-log | project-context, conversation-log, state | HARD STOP |
| User Stories | Conditional (see assessment criteria in stage-definitions.md) | project-context, conversation-log | project-context, conversation-log, state | HARD STOP |
| Workflow Planning | ALWAYS | ALL memory files | conversation-log (decision), state | HARD STOP |
| Application Design | New components/services needed | architecture-decisions, project-context, conversation-log | architecture-decisions, conversation-log, state | HARD STOP |
| Units Generation | System needs decomposition | architecture-decisions, project-context | architecture-decisions, conversation-log, state | HARD STOP |

## CONSTRUCTION PHASE — Design, Implementation & Test

Per-unit loop: mỗi unit hoàn thành đầy đủ (design + code) trước khi chuyển sang unit tiếp theo.

| Stage | Condition | Memory READ | Memory WRITE | Approval |
|-------|-----------|-------------|--------------|----------|
| Functional Design | Complex business logic | architecture-decisions, project-context, bugs-and-fixes | architecture-decisions, conversation-log, state | 2-option: Request Changes / Continue |
| NFR Requirements | Performance/security/scalability | architecture-decisions, project-context, global lessons-learned | architecture-decisions, conversation-log, state | 2-option: Request Changes / Continue |
| NFR Design | NFR Requirements executed | architecture-decisions | architecture-decisions, conversation-log, state | 2-option: Request Changes / Continue |
| Infrastructure Design | Infra mapping needed | architecture-decisions, project-context, global lessons-learned | architecture-decisions, conversation-log, state | 2-option: Request Changes / Continue |
| Code Generation | ALWAYS (2 interactions min: Plan→Approve→Generate→Approve) | project-context (conventions auto-apply), architecture-decisions, bugs-and-fixes, conversation-log | project-context, conversation-log, state | HARD STOP x2 (G5) |
| Build and Test | ALWAYS | project-context, bugs-and-fixes | bugs-and-fixes, project-context, global lessons-learned, global knowledge-base, conversation-log, state | HARD STOP |

## OPERATIONS PHASE — Placeholder

Placeholder cho future expansion. Xem `references/operations/operations.md`.

## Mid-Workflow Changes

Xem `references/common/stage-definitions.md` section "Mid-Workflow Changes" và `references/common/workflow-changes.md` cho full details.

## Directory Structure

Xem `references/common/stage-definitions.md` section "Directory Structure" cho complete file listing.

---

## Key Principles

- **Adaptive Execution**: Chỉ execute stages có giá trị
- **Transparent Planning**: Luôn show execution plan trước khi bắt đầu
- **User Control**: User có thể request stage inclusion/exclusion
- **Progress Tracking**: Update state.md (memory mode) hoặc aidlc-docs/{feature-name}/state.md (standalone) với executed và skipped stages
- **Memory Integration**: Mọi decisions và knowledge được persist qua evolving-memory
- **Complete Audit Trail**: Log TẤT CẢ interactions qua conversation-log.md (memory mode) hoặc audit.md (standalone fallback)
  - **CRITICAL**: Capture user's COMPLETE RAW INPUT exactly as provided
  - **CRITICAL**: Never summarize or paraphrase user input trong log
  - **CRITICAL**: Log every interaction, not just approvals
- **Quality Focus**: Complex changes get full treatment, simple changes stay efficient
- **Content Validation**: Luôn validate content trước khi tạo file
- **NO EMERGENT BEHAVIOR**: Construction phases PHẢI dùng standardized 2-option completion messages as defined in their respective reference files. DO NOT create 3-option menus or other emergent navigation patterns.

## MANDATORY: Plan-Level Checkbox Enforcement

### MANDATORY RULES FOR PLAN EXECUTION
1. **NEVER complete any work without updating plan checkboxes**
2. **IMMEDIATELY after completing ANY step described in a plan file, mark that step [x]**
3. **This must happen in the SAME interaction where the work is completed**
4. **NO EXCEPTIONS**: Every plan step completion MUST be tracked with checkbox updates

### Two-Level Checkbox Tracking System
- **Plan-Level**: Track detailed execution progress within each stage
- **Stage-Level**: Track overall workflow progress trong state.md (memory mode) hoặc aidlc-docs/{feature-name}/state.md (standalone)
- **Update immediately**: All progress updates in SAME interaction where work is completed

## Memory Logging Requirements

Conversation-log.md thay thế audit.md — phải ghi với cùng mức độ chi tiết và kỷ luật.

### Memory Mode Logging

Ghi vào `.agents/memory/conversation-log.md`. Mỗi AIDLC stage ghi TỐI ĐA 2 entries.

**MANDATORY logging rules** (giống audit.md gốc nhưng ghi vào conversation-log):
- Log EVERY user input với timestamp — capture COMPLETE RAW INPUT exactly as provided
- Log every approval prompt với timestamp TRƯỚC khi hỏi user
- Record every user response với timestamp SAU khi nhận
- NEVER summarize hoặc paraphrase user input trong log — ghi nguyên văn
- **CRITICAL**: ALWAYS append changes (dùng fsAppend) to conversation-log.md, NEVER use tools that completely overwrite its contents
- **CRITICAL**: Using file writing tools that overwrite contents of the entire conversation-log.md causes duplication and data loss
- Use ISO 8601 format cho timestamps (YYYY-MM-DDTHH:MM:SSZ)
- Include stage context cho mỗi entry

**Cách ghi cụ thể** (dùng tools thực sự):
1. Dùng `fsAppend` để append entry vào `.agents/memory/conversation-log.md`
2. Dùng `strReplace` để update checkbox trong `.agents/memory/state.md`
3. Dùng `fsAppend` để thêm entry vào `.agents/memory/index.md`
4. Thực hiện 3 bước trên SAU KHI stage logic hoàn thành, TRƯỚC KHI present completion message
5. Nếu conversation-log.md chưa tồn tại → tạo bằng fsWrite trước khi append

**Conversation-log Entry Format**:

**Khi cả hai skill active (memory mode)**: Follow format defined in evolving-memory skill (section "Format cho AIDLC stage logging") — evolving-memory là format owner. Mỗi stage ghi 2 entries: Entry 1 (Stage Start) + Entry 2 (Stage Complete).

**Khi standalone mode**: Dùng format dưới đây (đồng nhất với evolving-memory format) để ghi vào `aidlc-docs/{feature-name}/audit.md`:

**Entry 1 — Stage Start (interaction)**:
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

**Entry 2 — Stage Complete (decision/interaction)**:
```markdown
## [LOG-YYYYMMDD-XXX] [Stage Name] — Completed

- **Created**: YYYY-MM-DDTHH:MM:SSZ
- **Relevance**: high (nếu có decision/approval) | medium (nếu auto-proceed)
- **Access Count**: 0
- **Links**: [[state#STATE-001]], [[architecture-decisions#DEC-xxx]] (nếu có)
- **Tags**: #aidlc #[stage-name] #decision/#interaction

**Result**: [Tóm tắt kết quả stage]
**AI Response**: "[Tóm tắt output AI đã tạo — artifacts, decisions, recommendations]"
**User Approval**: "[Complete raw user response]" | "Auto-proceed"
**Artifacts**: [Links đến aidlc-docs/ artifacts tạo ra]

### Key Takeaway
[Điểm chính cần nhớ cho stages tiếp theo]

---
```

**Correct Tool Usage for conversation-log.md**:
✅ CORRECT: Read conversation-log.md → Append/Edit to add new entries
❌ WRONG: Read conversation-log.md → Completely overwrite with old + new content

### Standalone Mode Logging (Fallback)

Khi evolving-memory không active, ghi vào `aidlc-docs/{feature-name}/audit.md` với cùng format:
- Dùng `fsAppend` để append (tạo bằng fsWrite nếu chưa tồn tại)
- Format: `## [Stage Name]` + Timestamp + User Input + AI Response + Context
- ALWAYS append, NEVER overwrite

## Reference Files

Skill này sử dụng progressive disclosure. Đọc reference files khi cần.

**Path resolution**: Reference files nằm trong skill directory. Thử các paths theo thứ tự:
1. Relative từ skill root: `references/...` (khi skill được load từ context)
2. Local workspace: `.agents/skills/workflow-aidlc/references/...`
3. Global: `~/.gemini/antigravity/skills/workflow-aidlc/references/...`
4. Nếu không tìm thấy ở cả 3 paths → hiển thị warning và tiếp tục với best effort (KHÔNG skip stage)

### Common (load khi bắt đầu workflow)
- `references/common/process-overview.md` — Workflow overview với Mermaid diagram
- `references/common/session-continuity.md` — Session resumption guidance
- `references/common/content-validation.md` — Content validation rules
- `references/common/question-format-guide.md` — Question formatting rules
- `references/common/welcome-message.md` — Welcome message (load 1 lần)
- `references/common/depth-levels.md` — Adaptive depth explanation
- `references/common/error-handling.md` — Error handling và recovery
- `references/common/overconfidence-prevention.md` — Overconfidence prevention
- `references/common/terminology.md` — Terminology glossary
- `references/common/workflow-changes.md` — Mid-workflow change handling
- `references/common/stage-definitions.md` — Detailed stage execution steps (load khi execute stage)

### Inception (load khi execute phase tương ứng)
- `references/inception/workspace-detection.md`
- `references/inception/reverse-engineering.md`
- `references/inception/requirements-analysis.md`
- `references/inception/user-stories.md`
- `references/inception/workflow-planning.md`
- `references/inception/application-design.md`
- `references/inception/units-generation.md`

### Construction (load khi execute phase tương ứng)
- `references/construction/functional-design.md`
- `references/construction/nfr-requirements.md`
- `references/construction/nfr-design.md`
- `references/construction/infrastructure-design.md`
- `references/construction/code-generation.md`
- `references/construction/build-and-test.md`

### Operations
- `references/operations/operations.md`
