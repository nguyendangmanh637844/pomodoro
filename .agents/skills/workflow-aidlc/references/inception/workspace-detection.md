# Workspace Detection

**Purpose**: Determine workspace state and check for existing AI-DLC projects

## Step 0: Check Memory Availability

Check if `.agents/memory/index.md` exists AND skill `evolving-memory` is active:
- **If BOTH true** → **memory mode** (use memory for state, logging, context)
- **Otherwise** → **standalone mode** (use aidlc-docs/ for state and logging)

**CRITICAL**: Memory mode YÊU CẦU evolving-memory active. Nếu `.agents/memory/` tồn tại nhưng evolving-memory KHÔNG active → dùng standalone mode. AIDLC không có đủ logic để quản lý memory format, cross-references, index updates.

## Step 0.5: Determine Feature Name

Derive a kebab-case feature name from the user's request:
- Examples: "user-authentication", "pdf-export", "payment-integration"
- If user doesn't specify, derive from the request intent or ask user
- This becomes the folder name: `aidlc-docs/{feature-name}/`
- All artifact files for this workflow will be created under this folder

## Step 1: Check for Existing Project

**Memory mode**:
- Check `.agents/memory/state.md` exists → Resume from last phase (load context from memory)
- Check `.agents/memory/project-context.md` exists → Already have project context

**Standalone mode**:
- Check `aidlc-docs/{feature-name}/state.md` exists → Resume from last phase

## Step 2: Scan Workspace for Existing Code

**Determine if workspace has existing code:**
- Scan workspace for source code files (.java, .py, .js, .ts, etc.)
- Check for build files (pom.xml, package.json, build.gradle, etc.)
- Look for project structure indicators

**Record findings:**
```markdown
## Workspace State
- **Existing Code**: [Yes/No]
- **Programming Languages**: [List if found]
- **Build System**: [Maven/Gradle/npm/etc. if found]
- **Project Structure**: [Monolith/Microservices/Library/Empty]
```

## Step 3: Determine Next Phase

**IF workspace is empty (no existing code)**:
- Set flag: `brownfield = false`
- Next phase: Requirements Analysis

**IF workspace has existing code**:
- Set flag: `brownfield = true`
- **Memory mode** (evolving-memory active):
  - Staleness check: trust evolving-memory đã check trong session init
  - Next phase: Reverse Engineering (delegated to evolving-memory — luôn chạy khi brownfield)
  - Nếu memory chưa có project context → evolving-memory chạy Codebase Analysis trước, rồi RE
- **Standalone mode**:
  - Nếu chưa có project context → AIDLC tự scan codebase (lightweight fallback) → ghi `aidlc-docs/{feature-name}/inception/project-context.md`
  - Staleness check: AIDLC tự check `last_analysis_timestamp` vs git log / file modification times (nếu có previous RE artifacts)
  - Next phase: Reverse Engineering (AIDLC tự chạy theo `references/inception/reverse-engineering.md`)

## Step 4: Create/Update State

**Memory mode**: Create/update `.agents/memory/state.md`:

```markdown
## [STATE-001] AIDLC Workflow State

- **Created**: [ISO timestamp]
- **Updated**: [ISO timestamp]
- **Relevance**: high
- **Access Count**: 0
- **Links**: [[conversation-log#LOG-xxx]]
- **Tags**: #aidlc #state #workflow

### Project Information
- **Project Type**: [Greenfield/Brownfield]
- **Feature Name**: [feature-name] (kebab-case — folder name under aidlc-docs/)
- **Start Date**: [ISO timestamp]
- **Current Stage**: INCEPTION - Workspace Detection

### Workspace State
- **Existing Code**: [Yes/No]
- **Reverse Engineering Needed**: [Yes/No]
- **Memory Context Available**: [Yes/No]

### Stage Progress
[Will be populated as workflow progresses]
```

**Standalone mode**: Create `aidlc-docs/{feature-name}/state.md` with same content (without memory entry format).

## Step 5: Log Interaction

**Memory mode**: Ghi conversation-log entry vào `.agents/memory/conversation-log.md`:

```markdown
## [LOG-YYYYMMDD-XXX] Workspace Detection — Completed

- **Created**: [ISO timestamp]
- **Relevance**: medium
- **Access Count**: 0
- **Links**: [[state#STATE-001]]
- **Tags**: #aidlc #workspace-detection #interaction

**Result**: [Brownfield/Greenfield] project detected. [Summary of findings]
**User Approval**: Auto-proceed
**Artifacts**: N/A (informational stage)

### Key Takeaway
[Project type and key workspace characteristics]
```

Update index.md với entry mới.

**Standalone mode**: Log in `aidlc-docs/{feature-name}/audit.md`.

## Step 6: Present Completion Message

**For Brownfield Projects:**
```markdown
# 🔍 Workspace Detection Complete

Workspace analysis findings:
• **Project Type**: Brownfield project
• [AI-generated summary of workspace findings in bullet points]
• **Memory Context**: [Available from previous session / Codebase Analysis completed / Not available]
• **Next Step**: Proceeding to **[Reverse Engineering / Requirements Analysis]**...
```

**For Greenfield Projects:**
```markdown
# 🔍 Workspace Detection Complete

Workspace analysis findings:
• **Project Type**: Greenfield project
• **Next Step**: Proceeding to **Requirements Analysis**...
```

## Step 7: Automatically Proceed

- **No user approval required** - this is informational only
- Automatically proceed to next phase based on Step 3 determination