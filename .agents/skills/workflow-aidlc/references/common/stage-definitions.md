# AIDLC Stage Definitions — Detailed Reference

Load this file when executing any AIDLC stage. SKILL.md contains summaries; this file contains full execution steps.

## MANDATORY: Common Rules Reminder

When executing ANY stage below, these common rules MUST be active (loaded at workflow start per SKILL.md):
- `references/common/question-format-guide.md` — ALL questions in .md files, never in chat
- `references/common/overconfidence-prevention.md` — Default to asking questions when ANY ambiguity exists
- `references/common/content-validation.md` — Validate Mermaid, escape special chars, provide text alternatives
- `references/common/depth-levels.md` — Adaptive depth per problem complexity

If not yet loaded in this session, load them NOW before proceeding with any stage.

## Table of Contents

### INCEPTION PHASE

- [Workspace Detection](#workspace-detection-always-execute)
- [Reverse Engineering](#reverse-engineering-conditional---brownfield-only)
- [Requirements Analysis](#requirements-analysis-always-execute---adaptive-depth)
- [User Stories](#user-stories-conditional)
- [Workflow Planning](#workflow-planning-always-execute)
- [Application Design](#application-design-conditional)
- [Units Planning](#units-planning-conditional)
- [Units Generation](#units-generation-conditional)

### CONSTRUCTION PHASE

- [Functional Design](#functional-design-conditional-per-unit)
- [NFR Requirements](#nfr-requirements-conditional-per-unit)
- [NFR Design](#nfr-design-conditional-per-unit)
- [Infrastructure Design](#infrastructure-design-conditional-per-unit)
- [Code Planning](#code-planning-always-execute-per-unit)
- [Code Generation](#code-generation-always-execute-per-unit)
- [Build and Test](#build-and-test-always-execute)

### OTHER

- [Operations](#operations-placeholder)
- [Mid-Workflow Changes](#mid-workflow-changes-và-memory)
- [Directory Structure](#directory-structure)

---

# INCEPTION PHASE

**Purpose**: Planning, requirements gathering, và architectural decisions
**Focus**: Xác định CÁI GÌ cần build và TẠI SAO

**Stages trong INCEPTION PHASE**:

- Workspace Detection (ALWAYS)
- Reverse Engineering (CONDITIONAL - Brownfield only)
- Requirements Analysis (ALWAYS - Adaptive depth)
- User Stories (CONDITIONAL)
- Workflow Planning (ALWAYS)
- Application Design (CONDITIONAL)
- Units Planning (CONDITIONAL)
- Units Generation (CONDITIONAL)

---

## Workspace Detection (ALWAYS EXECUTE)

1. **MANDATORY**: Log initial user request vào conversation-log.md (memory mode) hoặc audit.md (standalone) với complete raw input
2. **Determine feature name**: Derive a kebab-case feature name from the user's request (e.g., "user-authentication", "pdf-export"). This becomes the folder name under `aidlc-docs/{feature-name}/`. Nếu user không specify, hỏi user hoặc tự derive từ request.
3. **Check memory availability**: `.agents/memory/index.md` tồn tại VÀ skill `evolving-memory` active? → memory mode / standalone mode. **CRITICAL**: Nếu `.agents/memory/` tồn tại nhưng evolving-memory KHÔNG active → dùng standalone mode.

4. **Memory mode — Load existing context**:
   a. Đọc `.agents/memory/state.md` → nếu có, resume workflow
   b. Đọc `.agents/memory/project-context.md` → nếu có, đã có project context
5. **Load memory**: global preferences, tech stack preferences, lessons learned
6. Load steps từ `references/inception/workspace-detection.md` **(G2)**
7. Execute workspace detection:
   - Check for existing state.md (resume if found)
   - Scan workspace for existing code
   - Determine if brownfield or greenfield
   - Check for existing reverse engineering artifacts
8. **Brownfield + Memory mode** (evolving-memory active):
   - Codebase Analysis: Nếu chưa có project context → evolving-memory chạy Codebase Analysis trước
   - Staleness: trust evolving-memory đã check trong session init
   - Next: Reverse Engineering (delegated to evolving-memory — luôn chạy khi brownfield)
9. **Brownfield + Standalone mode** (evolving-memory KHÔNG active, bao gồm cả trường hợp `.agents/memory/` tồn tại nhưng evolving-memory không active):
   - Nếu chưa có project context → AIDLC tự scan codebase (lightweight fallback) → ghi `aidlc-docs/{feature-name}/inception/project-context.md`
   - Staleness: AIDLC tự check `last_analysis_timestamp` vs git log / file modification times (nếu có previous RE artifacts)
   - Next: Reverse Engineering (AIDLC tự chạy theo `references/inception/reverse-engineering.md`)
10. **Greenfield** (cả hai modes): Skip RE, proceed to Requirements Analysis

11. **Memory mode — Ghi memory — PHẢI THỰC SỰ WRITE FILES** **(G7+G9)**:

   - Tạo `.agents/memory/conversation-log.md` nếu chưa tồn tại (dùng fsWrite)
   - Tạo `.agents/memory/index.md` nếu chưa tồn tại (dùng fsWrite)
   - Tạo/update `.agents/memory/state.md` — project type, current stage (dùng fsWrite)
   - Append conversation-log entry — workspace detection result (dùng fsAppend)
   - Append index.md — entry mới (dùng fsAppend)
   - Ghi project-context.md — project type, detected tech stack nếu chưa có
12. **Standalone mode**: Tạo `aidlc-docs/{feature-name}/state.md`, ghi `aidlc-docs/{feature-name}/audit.md`
13. Present completion message
14. Tự động proceed đến next phase

## Reverse Engineering (CONDITIONAL - Brownfield Only)

**Ownership**:
- **Memory mode** (evolving-memory active): evolving-memory owns RE execution, nhưng PHẢI load artifact templates từ `references/inception/reverse-engineering.md` để đảm bảo format consistency. AIDLC trigger và đợi kết quả.
- **Standalone mode** (evolving-memory KHÔNG active): AIDLC tự chạy RE theo `references/inception/reverse-engineering.md`.

**Execute NẾU**:
- Brownfield detected — luôn chạy RE khi brownfield (theo gốc: "Always rerun even if artifacts exist")

**Skip NẾU**:
- Greenfield project

**Memory mode execution** (delegate cho evolving-memory):
1. AIDLC trigger evolving-memory RE capability
2. **⚠️ CRITICAL**: KHÔNG load `references/inception/reverse-engineering.md` cho execution. File đó chỉ dùng cho standalone mode. Evolving-memory sẽ tự load file đó CHỈ ĐỂ LẤY artifact templates.
3. Evolving-memory chạy full RE theo **evolving-memory's 4 phases** (KHÔNG theo AIDLC reference's 12 steps):
   - Phase 1: Multi-Package Discovery
   - Phase 2: Generate 9 artifact files (dùng templates từ AIDLC reference)
   - Phase 3: Update Memory (project-context, architecture-decisions, conversation-log, state, index)
   - Phase 4: Present completion + HARD STOP
4. Sau khi user approve → AIDLC proceed sang stage tiếp theo

**Standalone mode execution**:
1. Load steps từ `references/inception/reverse-engineering.md` **(G2)**
2. Execute reverse engineering:
   - Analyze all packages and components
   - Generate a business overview of the whole system covering the business transactions
   - Generate architecture documentation
   - Generate code structure documentation
   - Generate API documentation
   - Generate component inventory
   - Generate Interaction Diagrams depicting how business transactions are implemented across components
   - Generate technology stack documentation
   - Generate dependencies documentation
3. Ghi audit.md, update aidlc-docs/{feature-name}/state.md
4. **HARD STOP** **(G1+G4)**: Đợi user approval. KHÔNG proceed sang stage tiếp theo.

## Requirements Analysis (ALWAYS EXECUTE - Adaptive Depth)

**Luôn execute** nhưng depth thay đổi theo request clarity và complexity:
- **Minimal**: Simple, clear request — just document intent analysis
- **Standard**: Normal complexity — gather functional and non-functional requirements
- **Comprehensive**: Complex, high-risk — detailed requirements with traceability

**Execution**:
1. **READ memory** (memory mode): project-context.md, architecture-decisions.md, bugs-and-fixes.md, conversation-log.md
2. Load steps từ `references/inception/requirements-analysis.md` **(G2: PHẢI đọc file thực sự)**
3. Execute requirements analysis:
   - Load reverse engineering artifacts (if brownfield)
   - Analyze user request (intent analysis)
   - Determine requirements depth needed
   - Assess current requirements
   - Ask clarifying questions (if needed)
   - Generate requirements document
4. Execute at appropriate depth (minimal/standard/comprehensive)
5. **Tạo artifact file** `aidlc-docs/{feature-name}/inception/requirements/requirements.md` **(G3: PHẢI tạo file)**
6. **Ghi memory** (memory mode):
   - Update project-context.md nếu requirements reveal new context
   - Ghi conversation-log entry — requirements summary + approval (decision entry) **(G7: entry RIÊNG cho stage này)**
   - Update state.md — mark Requirements Analysis complete
7. **Standalone fallback**: Ghi audit.md, update aidlc-docs/{feature-name}/state.md
8. **HARD STOP** **(G1+G4)**: Present completion message, đợi user approval. KHÔNG proceed sang stage tiếp theo trong cùng interaction.

## User Stories (CONDITIONAL)

**INTELLIGENT ASSESSMENT**: Dùng multi-factor analysis để xác định user stories có thêm giá trị không.

**Note**: Đây là summary. Khi execute, load `references/inception/user-stories.md` cho detailed assessment criteria (G2).

**ALWAYS Execute NẾU** (High Priority Indicators):
- New user-facing features or functionality
- Changes affecting user workflows or interactions
- Multiple user types or personas involved
- Complex business requirements with acceptance criteria needs
- Cross-functional team collaboration required
- Customer-facing API or service changes
- New product capabilities or enhancements

**LIKELY Execute NẾU** (Medium Priority — Assess Complexity):
- Modifications to existing user-facing features
- Backend changes that indirectly affect user experience
- Integration work that impacts user workflows
- Performance improvements with user-visible benefits
- Security enhancements affecting user interactions
- Data model changes affecting user data or reports

**COMPLEXITY-BASED ASSESSMENT**: For medium priority cases, execute user stories if:
- Request involves multiple components or services
- Changes span multiple user touchpoints
- Business logic is complex or has multiple scenarios
- Requirements have ambiguity that stories could clarify
- Implementation affects multiple user journeys
- Change has significant business impact or risk

**SKIP ONLY NẾU** (Simple Cases):
- Pure internal refactoring with zero user impact
- Simple bug fixes with clear, isolated scope
- Infrastructure changes with no user-facing effects
- Technical debt cleanup with no functional changes
- Developer tooling or build process improvements
- Documentation-only updates

**ASSESSMENT CRITERIA**: When in doubt, favor inclusion of user stories for:
- Requests with business stakeholder involvement
- Changes requiring user acceptance testing
- Features with multiple implementation approaches
- Work that benefits from shared team understanding
- Projects where requirements clarity is valuable

**ASSESSMENT PROCESS**:
1. Analyze request complexity and scope
2. Identify user impact (direct or indirect)
3. Evaluate business context and stakeholder needs
4. Consider team collaboration benefits
5. Default to inclusion for borderline cases

**User Stories has two parts within one stage**:
1. **Part 1 - Planning**: Create story plan with questions, collect answers, analyze for ambiguities, get approval
2. **Part 2 - Generation**: Execute approved plan to generate stories and personas

**Execution**:
1. **MANDATORY**: Log user input vào conversation-log.md (memory mode) hoặc audit.md (standalone)
2. **READ memory** (memory mode): project-context.md (personas), conversation-log.md (requirements decisions)
3. Load steps từ `references/inception/user-stories.md` **(G2)**
4. **MANDATORY**: Perform intelligent assessment (Step 1 in user-stories.md) to validate user stories are needed
5. Load reverse engineering artifacts (if brownfield)
6. If Requirements exist, reference them when creating stories
7. Execute at appropriate depth (minimal/standard/comprehensive)
8. **PART 1 - Planning**: Create story plan with questions, wait for user answers, analyze for ambiguities, get approval
9. **PART 2 - Generation**: Execute approved plan to generate stories and personas
10. **Ghi memory** (memory mode):
    - Update project-context.md — personas, user journey patterns
    - Ghi conversation-log entry — stories summary + approval
    - Update state.md — mark User Stories complete
11. **Standalone fallback**: Ghi audit.md, update aidlc-docs/{feature-name}/state.md
12. **HARD STOP** **(G1+G4)**: Present completion message, đợi user approval. KHÔNG proceed sang stage tiếp theo.

## Workflow Planning (ALWAYS EXECUTE)

1. **READ memory** (memory mode): ALL memory files (full context for planning)
2. **Check memory richness**: architecture-decisions phong phú? → inform stage skip/execute decisions
3. Load steps từ `references/inception/workflow-planning.md` **(G2: PHẢI đọc file thực sự)**
4. **MANDATORY**: Load content validation rules từ `references/common/content-validation.md`
5. Load tất cả prior context (reverse engineering, requirements, user stories)
6. Execute workflow planning:
   - Determine which phases to execute
   - Determine depth level for each phase
   - Create multi-package change sequence (if brownfield)
   - Generate workflow visualization (VALIDATE Mermaid syntax before writing)
7. **Tạo artifact file** `aidlc-docs/{feature-name}/inception/plans/execution-plan.md` **(G3: PHẢI tạo file)**
8. **Ghi memory** (memory mode):
   - Ghi conversation-log entry — execution plan decisions (decision entry, relevance: high) **(G7: entry RIÊNG)**
   - Update state.md — mark Workflow Planning complete, list stages to execute/skip
9. **Standalone fallback**: Ghi audit.md, update aidlc-docs/{feature-name}/state.md
10. **MANDATORY**: Validate content trước khi tạo file
11. **HARD STOP** **(G1+G4)**: Present recommendations using language from workflow-planning.md Step 9, emphasizing user control to override recommendations. Đợi user approval. KHÔNG proceed sang stage tiếp theo.

## Application Design (CONDITIONAL)

**Execute NẾU**:
- New components or services needed
- Component methods and business rules need definition
- Service layer design required
- Component dependencies need clarification
**Skip NẾU**:
- Changes within existing component boundaries
- No new components or methods
- Pure implementation changes

**Execution**:
1. **READ memory** (memory mode): architecture-decisions.md (nếu rich → verify+update mode), project-context.md, conversation-log.md
2. Load steps từ `references/inception/application-design.md`
3. Load reverse engineering artifacts (if brownfield)
4. Execute at appropriate depth (minimal/standard/comprehensive — minimal nếu memory rich)
5. **Ghi memory** (memory mode):
   - Update architecture-decisions.md — new component decisions
   - Ghi conversation-log entry — design summary + approval
   - Update state.md — mark Application Design complete
6. **Standalone fallback**: Ghi audit.md, update aidlc-docs/{feature-name}/state.md
7. **Wait for Explicit Approval** - DO NOT PROCEED until user confirms

## Units Planning (CONDITIONAL)

**Execute NẾU**: System cần decomposition, multiple services/modules, complex system.
**Skip NẾU**:
- Single simple unit
- No decomposition needed
- Straightforward single-component implementation

**Execution**:
1. **READ memory** (memory mode): architecture-decisions.md, project-context.md
2. Load steps từ `references/inception/units-generation.md`
3. Load reverse engineering artifacts (if brownfield)
4. Execute at appropriate depth (minimal/standard/comprehensive)
5. **PART 1 - Planning**: Create decomposition plan with questions, collect answers, get approval
6. **Ghi memory** (memory mode):
   - Ghi conversation-log entry — units plan summary + approval
   - Update state.md — mark Units Planning complete
7. **Standalone fallback**: Ghi audit.md, update aidlc-docs/{feature-name}/state.md
8. **Wait for Explicit Approval** - DO NOT PROCEED until user confirms

## Units Generation (CONDITIONAL)

**Execute NẾU**: Units Planning completed and approved.
**Skip NẾU**: Units Planning was skipped.

**Execution**:
1. **READ memory** (memory mode): architecture-decisions.md, project-context.md
2. Load steps từ `references/inception/units-generation.md`
3. **PART 2 - Generation**: Execute approved plan to generate unit artifacts
4. **Ghi memory** (memory mode):
   - Update architecture-decisions.md — unit decomposition rationale
   - Ghi conversation-log entry — units summary + approval
   - Update state.md — mark Units Generation complete
5. **Standalone fallback**: Ghi audit.md, update aidlc-docs/{feature-name}/state.md
6. **Wait for Explicit Approval** - DO NOT PROCEED until user confirms

---

# CONSTRUCTION PHASE

**Purpose**: Detailed design, NFR implementation, và code generation
**Focus**: Xác định CÁCH build

**Stages trong CONSTRUCTION PHASE**:
- Per-Unit Loop (cho mỗi unit):
  - Functional Design (CONDITIONAL, per-unit)
  - NFR Requirements (CONDITIONAL, per-unit)
  - NFR Design (CONDITIONAL, per-unit)
  - Infrastructure Design (CONDITIONAL, per-unit)
  - Code Planning (ALWAYS, per-unit)
  - Code Generation (ALWAYS, per-unit)
- Build and Test (ALWAYS - sau khi tất cả units hoàn thành)

**Note**: Mỗi unit được hoàn thành đầy đủ (design + code) trước khi chuyển sang unit tiếp theo.

---

## Per-Unit Loop

**Cho mỗi unit of work, execute các stages sau theo thứ tự:**

### Functional Design (CONDITIONAL, per-unit)

**Execute NẾU**: New data models/schemas, complex business logic, business rules cần detailed design.
**Skip NẾU**: Simple logic changes, no new business logic.

1. **READ memory** (memory mode): architecture-decisions.md, project-context.md, bugs-and-fixes.md
2. Load steps từ `references/construction/functional-design.md`
3. Execute functional design
4. **Ghi memory** (memory mode):
   - Update architecture-decisions.md — business logic decisions
   - Ghi conversation-log entry — functional design summary + approval
   - Update state.md — mark Functional Design complete for unit
5. **Standalone fallback**: Ghi audit.md, update aidlc-docs/{feature-name}/state.md
6. **MANDATORY**: Present standardized 2-option completion message as defined in reference file — DO NOT use emergent 3-option behavior
7. **Wait for Explicit Approval**: User must choose between "Request Changes" or "Continue to Next Stage" — DO NOT PROCEED until user confirms

### NFR Requirements (CONDITIONAL, per-unit)

**Execute NẾU**: Performance/security/scalability requirements, tech stack selection needed.
**Skip NẾU**: No NFR requirements, tech stack already determined.

1. **READ memory** (memory mode): architecture-decisions.md, project-context.md, global lessons-learned.md
2. Load steps từ `references/construction/nfr-requirements.md`
3. Execute NFR assessment
4. **Ghi memory** (memory mode):
   - Update architecture-decisions.md — NFR decisions, tech stack choices
   - Ghi conversation-log entry — NFR summary + approval
   - Update state.md — mark NFR Requirements complete for unit
5. **Standalone fallback**: Ghi audit.md, update aidlc-docs/{feature-name}/state.md
6. **MANDATORY**: Present standardized 2-option completion message as defined in reference file — DO NOT use emergent 3-option behavior
7. **Wait for Explicit Approval**: User must choose between "Request Changes" or "Continue to Next Stage" — DO NOT PROCEED until user confirms

### NFR Design (CONDITIONAL, per-unit)

**Execute NẾU**: NFR Requirements was executed, NFR patterns cần incorporated.
**Skip NẾU**: No NFR requirements, NFR Requirements was skipped.

1. **READ memory** (memory mode): architecture-decisions.md
2. Load steps từ `references/construction/nfr-design.md`
3. Execute NFR design
4. **Ghi memory** (memory mode):
   - Update architecture-decisions.md — NFR design patterns applied
   - Ghi conversation-log entry — NFR design summary + approval
   - Update state.md — mark NFR Design complete for unit
5. **Standalone fallback**: Ghi audit.md, update aidlc-docs/{feature-name}/state.md
6. **MANDATORY**: Present standardized 2-option completion message as defined in reference file — DO NOT use emergent 3-option behavior
7. **Wait for Explicit Approval**: User must choose between "Request Changes" or "Continue to Next Stage" — DO NOT PROCEED until user confirms

### Infrastructure Design (CONDITIONAL, per-unit)

**Execute NẾU**:
- Infrastructure services need mapping
- Deployment architecture required
- Cloud resources need specification
**Skip NẾU**: No infrastructure changes, infrastructure already defined.

1. **READ memory** (memory mode): architecture-decisions.md, project-context.md, global lessons-learned.md
2. Load steps từ `references/construction/infrastructure-design.md`
3. Execute infrastructure design
4. **Ghi memory** (memory mode):
   - Update architecture-decisions.md — infrastructure choices
   - Ghi conversation-log entry — infrastructure summary + approval
   - Update state.md — mark Infrastructure Design complete for unit
5. **Standalone fallback**: Ghi audit.md, update aidlc-docs/{feature-name}/state.md
6. **MANDATORY**: Present standardized 2-option completion message as defined in reference file — DO NOT use emergent 3-option behavior
7. **Wait for Explicit Approval**: User must choose between "Request Changes" or "Continue to Next Stage" — DO NOT PROCEED until user confirms

### Code Planning (ALWAYS EXECUTE, per-unit)

**Luôn execute cho mỗi unit.**

**Code Planning is Part 1 of Code Generation stage**:
- Create detailed code generation plan with explicit steps and checkboxes

1. **READ memory** (memory mode): project-context.md (conventions → apply tự động), architecture-decisions.md, bugs-and-fixes.md, conversation-log.md
2. Load steps từ `references/construction/code-generation.md` **(G2: PHẢI đọc file thực sự)**
3. **PART 1 - Planning**: Create code generation plan with checkboxes
4. **Ghi memory** (memory mode):
   - Ghi conversation-log entry — plan summary **(G7: entry RIÊNG)**
   - Update state.md — mark Code Planning complete for unit
5. **Standalone fallback**: Ghi audit.md, update aidlc-docs/{feature-name}/state.md
6. **HARD STOP** **(G1+G4+G5)**: Present plan, đợi user approval. KHÔNG execute code trong interaction này.

### Code Generation (ALWAYS EXECUTE, per-unit)

**Luôn execute cho mỗi unit. Requires Code Planning approval first.**

**Code Generation is Part 2 of Code Generation stage**:
- Execute approved plan to generate code, tests, and artifacts

1. **READ memory** (memory mode): project-context.md (conventions → apply tự động), architecture-decisions.md, bugs-and-fixes.md, conversation-log.md
2. Load steps từ `references/construction/code-generation.md` **(G2: PHẢI đọc file thực sự)**
3. **PART 2 - Generation**: Execute approved plan
4. **Ghi memory** (memory mode):
   - Update project-context.md — new conventions discovered during coding
   - Ghi conversation-log entries — completion **(G7: entries RIÊNG)**
   - Update state.md — mark Code Generation complete for unit
5. **Standalone fallback**: Ghi audit.md, update aidlc-docs/{feature-name}/state.md
6. **MANDATORY**: Present standardized 2-option completion message as defined in code-generation.md — DO NOT use emergent 3-option behavior **(G8)**
7. **HARD STOP** **(G1+G4)**: Đợi user approval. KHÔNG proceed sang stage tiếp theo.

---

## Build and Test (ALWAYS EXECUTE)

1. **READ memory** (memory mode): project-context.md (build config, test patterns), bugs-and-fixes.md (known issues)
2. **Cross-unit NFR review** (nếu có multiple units): review shared NFR concerns
3. Load steps từ `references/construction/build-and-test.md`
4. Generate comprehensive build and test instructions:
   - Build instructions for all units
   - Unit test execution instructions
   - Integration test instructions (test interactions between units)
   - Performance test instructions (if applicable)
   - Additional test instructions as needed (contract tests, security tests, e2e tests)
5. Create instruction files in build-and-test/ subdirectory: build-instructions.md, unit-test-instructions.md, integration-test-instructions.md, performance-test-instructions.md, build-and-test-summary.md
6. **Ghi memory** (memory mode):
   - Update bugs-and-fixes.md — new bugs found during testing
   - Update project-context.md — build configurations
   - Update global lessons-learned.md — reusable patterns/lessons
   - Update global knowledge-base.md — reusable test patterns
   - Ghi conversation-log entry — build/test results + approval
   - Update state.md — mark Build and Test complete
7. **Standalone fallback**: Ghi audit.md, update aidlc-docs/{feature-name}/state.md
8. **Wait for Explicit Approval**: Ask: "**Build and test instructions complete. Ready to proceed to Operations stage?**" - DO NOT PROCEED until user confirms

---

# OPERATIONS PHASE

**Purpose**: Placeholder cho future deployment và monitoring workflows
**Focus**: DEPLOY và RUN (future expansion)

## Operations (PLACEHOLDER)

Load `references/operations/operations.md` cho details.

Stage này hiện là placeholder cho future expansion. Will eventually include:
- Deployment planning and execution
- Monitoring and observability setup
- Incident response procedures
- Maintenance and support workflows
- Production readiness checklists

**Current State**: All build and test activities are handled in the CONSTRUCTION phase.

---

## Mid-Workflow Changes và Memory

Khi user request thay đổi giữa workflow (xem `references/common/workflow-changes.md` cho full details), PHẢI cập nhật memory:

1. **Architecture decision thay đổi** (memory mode): Archive entry cũ trong `.agents/memory/architecture-decisions.md`, tạo entry mới, cross-reference. (Standalone: ghi note trong audit.md)
2. **Stage restart** (memory mode): Ghi conversation-log entry (decision entry, relevance: high) với lý do restart. Update state.md. (Standalone: ghi audit.md, update aidlc-docs/{feature-name}/state.md)
3. **Scope change** (memory mode): Update project-context.md, ghi conversation-log entry. (Standalone: ghi audit.md)
4. **Luôn follow evolving-memory protocol**: đọc index.md → cập nhật cross-references → cập nhật Link Map

---

## Directory Structure

```text
aidlc-docs/
├── {feature-name}/                 # Mỗi feature/task có folder riêng (kebab-case)
│   ├── inception/                  # INCEPTION PHASE artifacts
│   │   ├── plans/
│   │   │   ├── workspace-detection.md
│   │   │   ├── workflow-planning.md
│   │   │   ├── story-generation-plan.md
│   │   │   └── unit-of-work-plan.md
│   │   ├── reverse-engineering/
│   │   │   ├── business-overview.md
│   │   │   ├── architecture.md
│   │   │   ├── code-structure.md
│   │   │   ├── api-documentation.md
│   │   │   ├── component-inventory.md
│   │   │   ├── technology-stack.md
│   │   │   ├── dependencies.md
│   │   │   ├── code-quality-assessment.md
│   │   │   └── reverse-engineering-timestamp.md
│   │   ├── requirements/
│   │   │   ├── requirements.md
│   │   │   └── requirement-verification-questions.md
│   │   ├── user-stories/
│   │   │   ├── stories.md
│   │   │   └── personas.md
│   │   └── application-design/
│   │       ├── components.md
│   │       ├── component-methods.md
│   │       ├── services.md
│   │       ├── component-dependency.md
│   │       ├── unit-of-work.md
│   │       ├── unit-of-work-dependency.md
│   │       └── unit-of-work-story-map.md
│   ├── construction/
│   │   ├── plans/
│   │   │   ├── {unit-name}-functional-design-plan.md
│   │   │   ├── {unit-name}-nfr-requirements-plan.md
│   │   │   ├── {unit-name}-nfr-design-plan.md
│   │   │   ├── {unit-name}-infrastructure-design-plan.md
│   │   │   └── {unit-name}-code-generation-plan.md
│   │   ├── {unit-name}/
│   │   │   ├── functional-design/
│   │   │   │   ├── business-logic-model.md
│   │   │   │   ├── business-rules.md
│   │   │   │   └── domain-entities.md
│   │   │   ├── nfr-requirements/
│   │   │   │   ├── nfr-requirements.md
│   │   │   │   └── tech-stack-decisions.md
│   │   │   ├── nfr-design/
│   │   │   │   ├── nfr-design-patterns.md
│   │   │   │   └── logical-components.md
│   │   │   ├── infrastructure-design/
│   │   │   │   ├── infrastructure-design.md
│   │   │   │   └── deployment-architecture.md
│   │   │   └── code/
│   │   │       └── [generated code files]
│   │   └── build-and-test/
│   │       ├── build-instructions.md
│   │       ├── unit-test-instructions.md
│   │       ├── integration-test-instructions.md
│   │       ├── performance-test-instructions.md
│   │       └── build-and-test-summary.md
│   └── operations/
│       └── [Future: deployment and monitoring artifacts]

# State + Log nằm trong memory system:
# .agents/memory/state.md (workflow state — tracks current feature-name)
# .agents/memory/conversation-log.md (all interactions)
# Fallback (standalone mode): aidlc-docs/{feature-name}/state.md + aidlc-docs/{feature-name}/audit.md
```
