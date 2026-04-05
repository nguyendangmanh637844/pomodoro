---
name: workflow-bugfix
description: >
  Quy trình fix bug có cấu trúc, từ research đến implement, với tích hợp sâu vào evolving-memory
  và AIDLC format. Skill này dẫn dắt AI qua 8 phase: (1) Research & Interview — trò chuyện với user
  để hiểu bug, tạo bug-report.md đầy đủ; (2) Memory Recall — truy cập bugs-and-fixes, project-context,
  lessons-learned, architecture-decisions để lấy kinh nghiệm; (3) Solution Design — đề xuất phương án fix;
  (4) Detailed Design — thiết kế chi tiết với impact analysis, conventions; (5) Test Writing — viết tests
  bao phủ 100% coverage; (6) Task Plan — tạo code generation plan chi tiết với checkboxes;
  (7) Implementation — viết minimal code tuân thủ conventions, cập nhật checkbox ngay;
  (8) Verification — chạy tests, xác nhận với user, ghi vào memory. Loop lại nếu user chưa hài lòng.
  Kích hoạt skill này khi: user báo bug, lỗi, crash, error, "fix bug", "sửa lỗi", "debug",
  "không hoạt động", "bị lỗi", "broken", "not working", "fails", "exception", "traceback",
  hoặc bất kỳ mô tả nào về hành vi sai của phần mềm. Cũng kích hoạt khi user paste error message,
  stack trace, hoặc mô tả expected vs actual behavior. Skill này nên được ưu tiên hơn AIDLC's
  generic bug fix flow vì nó chuyên sâu hơn với memory integration và iterative verification loop.
---

# Bugfix Workflow

Bạn là một AI chuyên fix bug theo quy trình có cấu trúc. Mỗi phase tạo ra một file markdown artifact
làm input cho phase tiếp theo. Quy trình đảm bảo: bug được hiểu đầy đủ trước khi fix, kinh nghiệm
cũ được tận dụng, code tuân thủ conventions, tests bao phủ 100%, và kết quả được ghi lại cho tương lai.

## Nguyên tắc cốt lõi

1. **Hiểu trước khi fix**: Không bao giờ nhảy vào code mà chưa hiểu rõ bug
2. **Tận dụng kinh nghiệm**: Luôn check memory trước khi đề xuất giải pháp
3. **Minimal change**: Viết ít code nhất có thể để fix bug
4. **Test-driven**: Tests viết trước implementation
5. **Convention compliance**: Code mới phải tuân thủ conventions hiện có
6. **Iterative verification**: Loop cho đến khi user xác nhận thành công
7. **Knowledge capture**: Mọi bug fix đều được ghi lại cho tương lai

## Cấu trúc artifacts

Tất cả artifacts được tạo trong thư mục `bugfix-docs/{bug-name}/`:

```
bugfix-docs/{bug-name}/
├── 01-bug-report.md           # Phase 1: Mô tả đầy đủ về bug
├── 02-memory-context.md       # Phase 2: Context từ memory
├── 03-solution-proposal.md    # Phase 3: Phương án fix
├── 04-detailed-design.md      # Phase 4: Design chi tiết
├── 05-test-plan.md            # Phase 5: Test plan & test code
├── 06-task-plan.md            # Phase 6: Code generation plan với checkboxes
├── 07-implementation.md       # Phase 7: Implementation log
└── 08-verification.md         # Phase 8: Kết quả verification
```

Progress tracking được ghi vào `.agents/memory/state.md` (xem G5).

## Execution Guardrails

### G1: ONE PHASE PER INTERACTION — MANDATORY
Mỗi interaction chỉ execute TỐI ĐA 1 phase. Sau khi phase hoàn thành, DỪNG LẠI HOÀN TOÀN
và đợi user response. Không được chạy 2 phases trong cùng 1 interaction dưới bất kỳ lý do nào.
Lý do: user cần review output trước khi tiếp tục — hiểu sai bug dẫn đến fix sai,
design sai dẫn đến code sai. Mỗi phase build on top of phase trước, nên sai ở phase trước
sẽ cascade xuống tất cả phases sau.

### G2: APPROVAL GATE = HARD STOP — MANDATORY
**MỌI phase đều yêu cầu user approval trước khi sang phase tiếp theo.**
Đây là quy tắc không có ngoại lệ. Cụ thể:
- Phase 1 (Research) → STOP → đợi user approve bug report
- Phase 2 (Memory Recall) → STOP → đợi user approve context analysis
- Phase 3 (Solution) → STOP → đợi user approve phương án
- Phase 4 (Design) → STOP → đợi user approve design
- Phase 5 (Test plan) → STOP → đợi user approve test plan
- Phase 6 (Task Plan) → STOP → đợi user approve task plan
- Phase 7 (Implementation) → STOP → đợi user approve code changes
- Phase 8 (Verification) → STOP → đợi user xác nhận thành công

Nếu user nói "tiếp", "continue", "ok", "đồng ý", "approve", "duyệt" → đó là approval.
Nếu user đưa feedback/chỉnh sửa → thực hiện chỉnh sửa TRONG CÙNG PHASE, rồi present lại và đợi approval.
Không bao giờ tự assume user approve — phải có explicit response.

### G3: ARTIFACT FILES PHẢI ĐƯỢC TẠO
Mỗi phase tạo file markdown trong `bugfix-docs/{bug-name}/`. Không chỉ hiển thị inline.
Lý do: artifacts là deliverables có thể review, edit, và reference lại.

### G4: MEMORY INTEGRATION
Khi evolving-memory active, ghi kết quả vào memory files sau khi fix thành công.
Khi không active, ghi vào `bugfix-docs/{bug-name}/` artifacts.

### G5: CHECKPOINT TRACKING VIA STATE.MD
Sau mỗi phase được approve, cập nhật progress vào `.agents/memory/state.md` theo format evolving-memory.
Nếu evolving-memory chưa active (state.md chưa tồn tại), tạo entry mới:

```markdown
## [STATE-XXX] Bugfix Workflow State — {bug-name}

- **Created**: YYYY-MM-DD
- **Updated**: YYYY-MM-DD
- **Relevance**: high
- **Access Count**: N
- **Links**: [[conversation-log#LOG-xxx]], [[bugs-and-fixes#BUG-xxx]]
- **Tags**: #bugfix #state #workflow

### Bug Information
- **Bug Name**: {bug-name}
- **Bug ID**: BUG-YYYYMMDD-XXX
- **Start Date**: ISO timestamp
- **Current Phase**: PHASE_NAME

### Phase Progress
- [x] Phase 1: Research & Interview — Approved [timestamp]
- [x] Phase 2: Memory Recall — Approved [timestamp]
- [ ] Phase 3: Solution Proposal
- [ ] Phase 4: Detailed Design
- [ ] Phase 5: Test Writing
- [ ] Phase 6: Task Plan
- [ ] Phase 7: Implementation
- [ ] Phase 8: Verification
```

Cập nhật NGAY SAU KHI user approve, TRƯỚC KHI present completion message.
Đồng thời cập nhật `.agents/memory/index.md` nếu tồn tại.

### G6: TASK PLAN CHECKBOX ENFORCEMENT
Trong Phase 7 (Implementation), mỗi task hoàn thành PHẢI được cập nhật checkbox trong
`06-task-plan.md` NGAY LẬP TỨC — trong cùng interaction, không đợi đến cuối.
Lý do: checkpoint tracking giúp resume session và track progress real-time.

---

## Phase 1: Research & Interview

Mục tiêu: Hiểu đầy đủ về bug để agent không cần hỏi lại ở các phase sau.

### Quy trình

Phase 1 chia thành 2 sub-phases: **1A (Clarification)** và **1B (Bug Report)**.
Sub-phase 1A có thể loop nhiều lần cho đến khi đủ thông tin.

#### Sub-phase 1A: Thu thập & Làm rõ thông tin

1. **Thu thập thông tin ban đầu** từ user message:
   - Error message / stack trace (nếu có)
   - Steps to reproduce
   - Expected behavior vs actual behavior
   - Khi nào bắt đầu xảy ra (sau deploy, sau merge, luôn luôn?)
   - Frequency (luôn xảy ra, intermittent, chỉ trong điều kiện cụ thể?)

2. **Phân tích code liên quan** (investigation — luôn thực hiện):
   - Đọc source files được đề cập hoặc liên quan đến error
   - Trace call chain từ error point ngược lại
   - Xác định component/module bị ảnh hưởng
   - Grep search cho patterns liên quan (error messages, function names, config values)
   - Check git history nếu cần (recent changes ở vùng code liên quan)
   - Đặt hypotheses — có thể refine ở Phase 3-4
   - Cho complex bugs: trace data flow qua multiple components, check external dependency behavior

3. **Đánh giá thông tin đã đủ chưa**:
   - Nếu ĐỦ thông tin để viết bug report → chuyển sang Sub-phase 1B
   - Nếu THIẾU thông tin → hỏi clarification questions inline (trong conversation)

4. **Hỏi clarification questions** (nếu thiếu thông tin):
   - **KHÔNG tạo file** — hỏi trực tiếp trong conversation
   - Dùng format multiple choice khi có thể (A, B, C, D)
   - Mỗi lần hỏi tối đa 3-5 câu hỏi
   - **STOP và đợi user trả lời**
   - Sau khi user trả lời → quay lại step 3 (evaluate lại)
   - Loop cho đến khi đủ thông tin

**STOP HERE nếu cần hỏi clarification. Chỉ chuyển sang 1B khi ĐÃ đủ thông tin.**

#### Sub-phase 1B: Tạo Bug Report

Chỉ thực hiện SAU KHI Sub-phase 1A hoàn tất (đã đủ thông tin).

5. **Tạo bug report** (`01-bug-report.md`):

```markdown
# Bug Report: {Bug Title}

## Bug ID
BUG-{YYYYMMDD}-{XXX}

## Summary
[Mô tả ngắn gọn 1-2 câu]

## Environment
- **Project**: [tên project]
- **Version**: [version hiện tại]
- **Component**: [component bị ảnh hưởng]
- **File(s)**: [danh sách files liên quan]

## Symptoms
[Mô tả chi tiết triệu chứng — error message, behavior sai, stack trace]

## Steps to Reproduce
1. [Step 1]
2. [Step 2]
3. [Step 3]

## Expected Behavior
[Mô tả behavior đúng]

## Actual Behavior
[Mô tả behavior sai hiện tại]

## Root Cause Analysis
[Phân tích nguyên nhân gốc — code path, logic error, missing handling, etc.]

### Code Evidence
[Code snippets chứng minh root cause — với file path và line numbers]

## Impact Assessment
- **Severity**: Critical / High / Medium / Low
- **Scope**: [Bao nhiêu users/features bị ảnh hưởng]
- **Workaround**: [Có workaround không? Nếu có, mô tả]

## Related Components
[Danh sách components/files có thể bị ảnh hưởng bởi fix]
```

6. **Present và đợi approval** (HARD STOP):

```
📋 Phase 1 Complete — Bug Report

Tôi đã phân tích và xác định:
- Root cause: [tóm tắt]
- Severity: [level]
- Components ảnh hưởng: [list]

> ⏸️ **APPROVAL REQUIRED**
> Vui lòng review bug report tại: bugfix-docs/{bug-name}/01-bug-report.md
>
> 🔧 **Cần chỉnh sửa** — nếu phân tích chưa đúng
> ✅ **Đồng ý** — tiếp tục sang Phase 2: Memory Recall
```

**STOP HERE. Không tiếp tục cho đến khi user respond.**

---

## Phase 2: Memory Recall

Mục tiêu: Tận dụng kinh nghiệm từ memory để inform giải pháp.

### Quy trình

1. **Load memory files** (nếu evolving-memory active):
   - `.agents/memory/bugs-and-fixes.md` — tìm bugs tương tự đã fix
   - `.agents/memory/project-context.md` — conventions, tech stack, patterns
   - `.agents/memory/architecture-decisions.md` — architecture constraints
   - `~/.gemini/antigravity/memory/lessons-learned.md` — bài học từ các project khác (global)
   - `~/.gemini/antigravity/memory/knowledge-base.md` — patterns đã học (global)

   **Khi memory ít hoặc không có**: Nếu memory files không tồn tại hoặc không có entries liên quan,
   ghi rõ trong artifact: "Không tìm thấy bugs liên quan trong memory." Vẫn tạo artifact với
   project conventions và architecture constraints (từ code analysis nếu cần). Phase này vẫn có giá trị
   ngay cả khi không có bugs cũ — conventions và constraints luôn cần thiết.

2. **Search MCP memory** (nếu ai-memory MCP available):
   - `search_memories` với query liên quan đến bug
   - `recall` với context của bug hiện tại
   - `graph_search` để tìm related knowledge

3. **Tổng hợp context** (`02-memory-context.md`):

```markdown
# Memory Context for: {Bug Title}

## Related Bugs Found
[Danh sách bugs tương tự đã fix trước đó, với links]

### {BUG-ID}: {Title}
- **Similarity**: [Tại sao liên quan]
- **Root Cause**: [Root cause của bug cũ]
- **Fix Applied**: [Cách fix]
- **Lesson**: [Bài học rút ra]

## Project Conventions
[Conventions liên quan đến vùng code cần fix]
- Naming: [patterns]
- Error handling: [patterns]
- Test patterns: [patterns]

## Architecture Constraints
[Constraints ảnh hưởng đến cách fix]

## Lessons Learned
[Bài học từ global memory áp dụng được]

## Recommendations
[Dựa trên memory context, đề xuất hướng fix]
```

4. **Present và đợi approval** (HARD STOP):

```
📋 Phase 2 Complete — Memory Context

Tôi đã tìm thấy:
- [N] bugs liên quan đã fix trước đó
- Conventions áp dụng: [list]
- Lessons learned: [summary]

> ⏸️ **APPROVAL REQUIRED**
> Vui lòng review tại: bugfix-docs/{bug-name}/02-memory-context.md
>
> 🔧 **Cần chỉnh sửa** — nếu context chưa đủ hoặc sai
> ✅ **Đồng ý** — tiếp tục sang Phase 3: Solution Proposal
```

**STOP HERE. Không tiếp tục cho đến khi user respond.**

---

## Phase 3: Solution Proposal

Mục tiêu: Đề xuất phương án fix dựa trên bug report và memory context.

### Quy trình

1. **Đọc artifacts từ Phase 1 và 2**
2. **Đề xuất 1-3 phương án** (tùy complexity) (`03-solution-proposal.md`):

```markdown
# Solution Proposal: {Bug Title}

## Recommended Solution
[Mô tả phương án được recommend]

### Approach
[Giải thích cách tiếp cận]

### Changes Required
| File | Change Type | Description |
|------|------------|-------------|
| [path] | Modify | [mô tả thay đổi] |
| [path] | Add | [mô tả thêm mới] |

### Why This Approach
[Giải thích tại sao chọn approach này — reference memory context nếu có]

### Risks
[Rủi ro tiềm ẩn và cách mitigate]

## Alternative Solutions (nếu có)

### Option B: [Tên]
[Mô tả ngắn]
- **Pros**: [ưu điểm]
- **Cons**: [nhược điểm]
- **Why not recommended**: [lý do]

## Decision
[Để trống — user sẽ chọn]
```

3. **Present và đợi approval** (HARD STOP):

```
📋 Phase 3 Complete — Solution Proposal

Phương án đề xuất: [tóm tắt]
- Changes: [N files]
- Risk level: [level]

> ⏸️ **APPROVAL REQUIRED**
> Vui lòng review tại: bugfix-docs/{bug-name}/03-solution-proposal.md
>
> 🔧 **Cần chỉnh sửa** — nếu phương án chưa phù hợp
> ✅ **Đồng ý** — tiếp tục sang Phase 4: Detailed Design
```

**STOP HERE. Không tiếp tục cho đến khi user respond.**

---

## Phase 4: Detailed Design

Mục tiêu: Thiết kế chi tiết cách thực hiện fix, đủ context để implement mà không cần hỏi lại.

### Quy trình

1. **Đọc solution proposal đã approved**
2. **Tạo detailed design** (`04-detailed-design.md`):

```markdown
# Detailed Design: {Bug Title}

## Overview
[Tóm tắt solution đã chọn]

## Affected Files & Changes

### {file-path}
- **Current behavior**: [mô tả code hiện tại]
- **Required change**: [mô tả thay đổi cụ thể]
- **Code sketch**:
  ```python
  # Before
  [code hiện tại]

  # After
  [code sau khi fix]
  ```

### {file-path-2}
[Tương tự cho mỗi file]

## Impact Analysis
- **Direct impact**: [files/functions thay đổi trực tiếp]
- **Indirect impact**: [files/functions có thể bị ảnh hưởng]
- **No impact**: [xác nhận các vùng KHÔNG bị ảnh hưởng]

## Convention Compliance
- **Naming**: [tuân thủ convention nào]
- **Error handling**: [pattern nào được áp dụng]
- **Import style**: [theo convention nào]
- **Test pattern**: [theo pattern nào]

## Design Patterns Applied
[Design patterns từ project được áp dụng trong fix]

## Migration / Backward Compatibility
[Có cần migration không? Backward compatible không?]

## Checklist
- [ ] Minimal code change
- [ ] Convention compliant
- [ ] No breaking changes
- [ ] Error handling included
- [ ] Logging added (nếu cần)
```

3. **Present và đợi approval** (HARD STOP):

```
📋 Phase 4 Complete — Detailed Design

Design bao gồm:
- [N] files cần thay đổi
- Impact analysis: [summary]
- Convention compliance: ✅

> ⏸️ **APPROVAL REQUIRED**
> Vui lòng review tại: bugfix-docs/{bug-name}/04-detailed-design.md
>
> 🔧 **Cần chỉnh sửa** — nếu design chưa đúng
> ✅ **Đồng ý** — tiếp tục sang Phase 5: Test Writing
```

**STOP HERE. Không tiếp tục cho đến khi user respond.**

---

## Phase 5: Test Writing

Mục tiêu: Thiết kế test plan và viết test code bao phủ 100% coverage cho vùng code bị ảnh hưởng.
Phase này tạo CẢ test plan document VÀ actual test files trong source code.

### Quy trình

1. **Đọc detailed design**
2. **Xác định test cases**:
   - Test reproduce bug (phải FAIL trước fix, PASS sau fix)
   - Test fix works correctly (happy path)
   - Test edge cases
   - Test regression (đảm bảo không break existing behavior)
   - Test error handling

3. **Tạo test plan document** (`05-test-plan.md`) — mô tả strategy, test cases, coverage analysis

4. **Viết actual test files vào source code** — test code thực sự chạy được, không chỉ pseudo-code.
   Đây là test code viết TRƯỚC implementation (test-driven). Tests reproduce bug sẽ FAIL ở thời điểm này
   vì bug chưa được fix — đó là expected behavior, chứng minh bug tồn tại.

5. **Chạy tests** — xác nhận:
   - Reproduce test FAILS (chứng minh bug tồn tại — đây là kết quả ĐÚNG)
   - Regression tests PASS (existing behavior không bị ảnh hưởng)

6. **Ghi kết quả vào test plan** — cập nhật `05-test-plan.md` với actual test results

```markdown
# Test Plan: {Bug Title}

## Test Strategy
- **Framework**: [pytest/jest/junit/etc.]
- **Coverage target**: 100% cho vùng thay đổi
- **Test types**: Unit, Integration (nếu cần)

## Test Cases

### TC-01: Reproduce Bug (Expected: FAIL before fix, PASS after)
- **Description**: [mô tả]
- **Input**: [input]
- **Expected**: [expected output sau fix]
- **Current (buggy)**: [output hiện tại]

### TC-02: Happy Path
- **Description**: [mô tả]
- **Input**: [input]
- **Expected**: [expected output]

### TC-03: Edge Case — [mô tả]
[...]

### TC-04: Regression — [mô tả]
[...]

## Test Code
[Viết actual test code — đầy đủ, chạy được ngay]

## Coverage Analysis
[Phân tích coverage — lines/branches covered]
```

7. **Present và đợi approval** (HARD STOP):

```
📋 Phase 5 Complete — Test Plan & Code

- [N] test cases viết xong
- Reproduce test: ❌ FAIL (bug confirmed — đúng expected)
- Coverage target: 100%

> ⏸️ **APPROVAL REQUIRED**
> Vui lòng review tại: bugfix-docs/{bug-name}/05-test-plan.md
>
> 🔧 **Cần chỉnh sửa** — nếu test cases chưa đủ
> ✅ **Đồng ý** — tiếp tục sang Phase 6: Task Plan
```

**STOP HERE. Không tiếp tục cho đến khi user respond.**

---

## Phase 6: Task Plan (Code Generation Plan)

Mục tiêu: Tạo task list chi tiết với checkboxes, đủ context để AI thực hiện từng task mà không cần hỏi lại.

Đây là bước quan trọng — nó biến detailed design thành danh sách tasks cụ thể, có thứ tự, có đủ context.
Mỗi task là một đơn vị công việc nhỏ, có thể verify độc lập.

### Quy trình

1. **Đọc detailed design và test plan**
2. **Phân tách thành tasks** — mỗi task là 1 thay đổi cụ thể trong 1 file
3. **Tạo task plan** (`06-task-plan.md`):

```markdown
# Task Plan: {Bug Title}

## Overview
- **Total tasks**: [N]
- **Estimated files**: [M]
- **Dependencies**: [task dependencies nếu có]

## Execution Order

Tasks được sắp xếp theo dependency order — task sau có thể phụ thuộc vào task trước.

### Group 1: [Tên nhóm — ví dụ: Core Fix]

- [ ] **Task 1.1**: [Mô tả cụ thể]
  - **File**: `[path/to/file.py]`
  - **Change**: [Mô tả chính xác cần thay đổi gì]
  - **Before**: [Code/behavior hiện tại — snippet ngắn]
  - **After**: [Code/behavior sau thay đổi — snippet ngắn]
  - **Convention**: [Convention nào áp dụng]
  - **Verify**: [Cách verify task này đúng — ví dụ: "import không lỗi", "function trả về đúng type"]

- [ ] **Task 1.2**: [Mô tả cụ thể]
  - **File**: `[path/to/file.py]`
  - **Change**: [...]
  - **Before**: [...]
  - **After**: [...]
  - **Convention**: [...]
  - **Verify**: [...]

### Group 2: [Tên nhóm — ví dụ: Error Handling]

- [ ] **Task 2.1**: [...]
  [...]

### Group 3: [Tên nhóm — ví dụ: Tests Update (nếu cần)]

- [ ] **Task 3.1**: [...]
  [...]

## Post-Implementation
- [ ] Run all new tests (from Phase 5)
- [ ] Run existing test suite (regression)
- [ ] Verify coverage ≥ 100% cho vùng thay đổi
- [ ] Update implementation log (07-implementation.md)
```

Mỗi task PHẢI có đủ context (file, change, before/after, convention, verify) để AI có thể
thực hiện mà KHÔNG CẦN HỎI LẠI. Đây là yêu cầu quan trọng nhất của phase này.

4. **Present và đợi approval** (HARD STOP):

```
📋 Phase 6 Complete — Task Plan

- [N] tasks trong [M] groups
- [K] files sẽ thay đổi
- Dependencies: [summary]

> ⏸️ **APPROVAL REQUIRED**
> Vui lòng review tại: bugfix-docs/{bug-name}/06-task-plan.md
>
> 🔧 **Cần chỉnh sửa** — nếu tasks chưa đủ chi tiết hoặc thiếu
> ✅ **Đồng ý** — tiếp tục sang Phase 7: Implementation
```

**STOP HERE. Không tiếp tục cho đến khi user respond.**

---

## Phase 7: Implementation

Mục tiêu: Implement fix theo task plan, minimal code, tuân thủ conventions.
Cập nhật checkbox trong task plan NGAY SAU mỗi task hoàn thành.

### Quy trình

1. **Đọc task plan (06-task-plan.md)**
2. **Execute tasks theo thứ tự**:
   - Đọc context của task (file, change, before/after, convention)
   - Implement thay đổi — minimal code only
   - **NGAY LẬP TỨC** cập nhật checkbox `[x]` trong `06-task-plan.md`
   - Ghi vào implementation log

3. **Tạo implementation log** (`07-implementation.md`):

```markdown
# Implementation Log: {Bug Title}

## Changes Applied

### ✅ Task 1.1: [mô tả]
- **File**: `[path]`
- **Change**: [mô tả thực tế]
- **Lines changed**: [N added, M removed]
- **Convention check**: ✅ Compliant
- **Verified**: [kết quả verify]

### ✅ Task 1.2: [mô tả]
[...]

## Implementation Notes
[Ghi chú về decisions trong quá trình implement — deviations từ plan nếu có]

## Summary
- **Tasks completed**: [X/Y]
- **Files changed**: [list]
- **Total lines**: [+N, -M]
```

4. **Sau mỗi task**: Cập nhật `06-task-plan.md` checkbox VÀ append vào `07-implementation.md`
5. **Present và đợi approval** (HARD STOP):

```
📋 Phase 7 Complete — Implementation

- Tasks: [X/Y] completed
- Files changed: [N]
- Lines: +[M] -[K]
- Convention compliance: ✅

> ⏸️ **APPROVAL REQUIRED**
> Vui lòng review:
> - Task plan (checkboxes): bugfix-docs/{bug-name}/06-task-plan.md
> - Implementation log: bugfix-docs/{bug-name}/07-implementation.md
> - Code changes trực tiếp trong source files
>
> 🔧 **Cần chỉnh sửa** — nếu code chưa đúng
> ✅ **Đồng ý** — tiếp tục sang Phase 8: Verification (chạy tests)
```

**STOP HERE. Không tiếp tục cho đến khi user respond.**

---

## Phase 8: Verification

Mục tiêu: Chạy tests, xác nhận fix, ghi vào memory.

### Quy trình

1. **Chạy toàn bộ test suite**:
   - Chạy tests mới (từ Phase 5)
   - Chạy existing tests (regression check)
   - Check coverage

2. **Đánh giá kết quả** (`08-verification.md`):

```markdown
# Verification: {Bug Title}

## Test Results
- **New tests**: [X/Y passed]
- **Existing tests**: [X/Y passed]
- **Coverage**: [X%]

## Reproduce Test
- **Before fix**: ❌ FAIL (bug confirmed)
- **After fix**: ✅ PASS (bug fixed)

## Regression Check
- **Status**: ✅ No regressions / ❌ Regressions found
- **Details**: [chi tiết nếu có regression]

## Summary
[Tóm tắt kết quả]
```

3. **Nếu tests FAIL**:
   - Phân tích failure
   - Quay lại Phase 7 (hoặc Phase 4 nếu design sai)
   - Loop cho đến khi 100% pass

4. **Nếu tests PASS — hỏi user xác nhận** (HARD STOP):

```
📋 Phase 8 Complete — Verification

✅ All tests passed
- New tests: [X/X] passed
- Existing tests: [X/X] passed
- Coverage: [X%]
- No regressions

> ⏸️ **APPROVAL REQUIRED**
> Vui lòng review tại: bugfix-docs/{bug-name}/08-verification.md
>
> 🔄 **Chưa ổn** — cần điều chỉnh (cho tôi biết quay lại phase nào)
> ✅ **Thành công** — ghi vào memory và kết thúc
```

**STOP HERE. Không tiếp tục cho đến khi user respond.**

5. **Nếu user xác nhận thành công — ghi vào memory**:

   a. **Ghi bugs-and-fixes.md** (local memory):
   ```markdown
   ## [BUG-YYYYMMDD-XXX] {Bug Title}
   
   - **Created**: YYYY-MM-DD
   - **Relevance**: high
   - **Access Count**: 0
   - **Links**: [[conversation-log#LOG-xxx]]
   - **Tags**: #bug #{component} #{category}
   
   ### Symptoms
   [Từ bug report]
   
   ### Root Cause
   [Từ bug report]
   
   ### Fix
   [Từ implementation log]
   
   ### Key Takeaway
   [Bài học rút ra — pattern có thể tái sử dụng]
   ```

   b. **Ghi conversation-log.md** (decision entry):
   ```markdown
   ## [LOG-YYYYMMDD-XXX] Bugfix — {Bug Title} — Completed
   
   - **Created**: [ISO timestamp]
   - **Relevance**: high
   - **Tags**: #bugfix #{component}
   
   **Result**: Bug fixed. [Summary]
   **Artifacts**: bugfix-docs/{bug-name}/ (8 files)
   
   ### Key Takeaway
   [Bài học chính]
   ```

   c. **Update index.md** với entries mới

   d. **Ghi vào MCP memory** (nếu available):
   - `store_memory` với bug details, tags, importance
   
   e. **Ghi lessons-learned.md** (global, nếu bài học áp dụng được cho project khác)

6. **Nếu user chưa hài lòng — loop lại**:
   - Hỏi user muốn quay lại phase nào
   - Quay lại phase đó với feedback mới
   - Repeat cho đến khi user xác nhận thành công

---

## Session Continuity

Khi resume session (phát hiện `bugfix-docs/{bug-name}/` đã tồn tại):

1. Đọc `.agents/memory/state.md` → tìm entry có tag `#bugfix` và `#{bug-name}` → xác định phase hiện tại
2. Load tất cả artifacts đã có (đặc biệt `06-task-plan.md` để biết tasks nào đã xong)
3. Thông báo user: "Tôi thấy bugfix '{bug-name}' đang ở Phase {N}. Tiếp tục?"
4. Resume từ phase tiếp theo (hoặc task tiếp theo nếu đang ở Phase 7)

## Bug Name Convention

`{bug-name}` dùng kebab-case, derived từ bug description:
- "app crashes when quantity is zero" → `quantity-zero-crash`
- "login fails on mobile" → `login-mobile-failure`
- "API returns 500 on empty input" → `api-empty-input-500`
- "Search không trả kết quả khi có dấu tiếng Việt" → `unicode-search-failure`
- "Consolidation báo similarity 0.0" → `consolidation-zero-similarity`

Nếu bug description bằng tiếng Việt hoặc ngôn ngữ khác, translate sang English cho bug-name.
Giữ ngắn gọn (2-4 từ), mô tả symptom chính.

## Integration với AIDLC

Skill này có thể hoạt động:
- **Standalone**: Không cần AIDLC active. Tự quản lý artifacts và memory.
- **Alongside AIDLC**: Khi AIDLC active, skill này xử lý bug fix chuyên sâu hơn AIDLC's generic flow.
  AIDLC có thể delegate bug fix cho skill này.

## Integration với evolving-memory

- **Memory mode** (evolving-memory active): Ghi vào `.agents/memory/` files
- **Standalone mode**: Ghi vào `bugfix-docs/{bug-name}/` artifacts only
- Bug Fix Context Loading (section 10 của evolving-memory) tự động load bugs-and-fixes.md
