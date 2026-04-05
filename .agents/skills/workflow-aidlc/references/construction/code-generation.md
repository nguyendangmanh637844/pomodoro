# Code Generation - Detailed Steps

## Overview
This stage generates code for each unit of work through two integrated parts:
- **Part 1 - Planning**: Create detailed code generation plan with explicit steps
- **Part 2 - Generation**: Execute approved plan to generate code, tests, and artifacts

## Prerequisites
- Unit Design Generation must be complete for the unit
- NFR Implementation (if executed) must be complete for the unit
- All unit design artifacts must be available
- Unit is ready for code generation

## Memory Integration — Read

**Memory mode**: Đọc từ `.agents/memory/`:
- `project-context.md` — conventions, coding patterns → **apply tự động** (đã confirmed trong sessions trước)
  - Naming conventions
  - Folder structure patterns
  - Import patterns
  - Error handling patterns
  - Test patterns
- `architecture-decisions.md` — design to implement
- `bugs-and-fixes.md` — bugs to avoid trong generated code (same component/module, similar patterns)
- `conversation-log.md` — recent decisions

**Standalone mode**: Skip memory read

---

# PART 1: PLANNING

## Step 1: Analyze Unit Context
- [ ] Read unit design artifacts from Unit Design Generation
- [ ] Read unit story map to understand assigned stories
- [ ] Identify unit dependencies and interfaces
- [ ] Validate unit is ready for code generation
- [ ] **Memory mode**: Apply conventions from project-context.md automatically

## Step 2: Create Detailed Unit Code Generation Plan
- [ ] Create explicit steps for unit generation:
  - Business Logic Generation
  - Business Logic Unit Testing
  - Business Logic Summary
  - API Layer Generation
  - API Layer Unit Testing
  - API Layer Summary
  - Repository Layer Generation
  - Repository Layer Unit Testing
  - Repository Layer Summary
  - Database Migration Scripts Generation (if data models exist)
  - Documentation Generation (API docs, README updates)
  - Deployment Artifacts Generation
- [ ] Number each step sequentially
- [ ] Include story mapping references for this unit
- [ ] Add checkboxes [ ] for each step

## Step 3: Include Unit Generation Context
- [ ] For this unit, include:
  - Stories implemented by this unit
  - Dependencies on other units/services
  - Expected interfaces and contracts
  - Database entities owned by this unit
  - Service boundaries and responsibilities

## Step 4: Create Unit Plan Document
- [ ] Save complete plan as `aidlc-docs/{feature-name}/construction/plans/{unit-name}-code-generation-plan.md`
- [ ] Include step numbering (Step 1, Step 2, etc.)
- [ ] Include unit context and dependencies
- [ ] Include story traceability
- [ ] Ensure plan is executable step-by-step
- [ ] Emphasize that this plan is the single source of truth for Code Generation

## Step 5: Summarize Unit Plan
- [ ] Provide summary of the unit code generation plan to the user
- [ ] Highlight unit generation approach
- [ ] Explain step sequence and story coverage
- [ ] Note total number of steps and estimated scope

## Step 6: Log Approval Prompt

**Memory mode**: Ghi conversation-log entry (interaction entry):
```markdown
## [LOG-YYYYMMDD-XXX] Code Generation Planning — Started

- **Relevance**: medium
- **Links**: [[state#STATE-001]]
- **Tags**: #aidlc #code-generation #interaction

**User Input**: "[Summary of code generation plan]"
**Context**: Code Generation Part 1, unit: [unit-name]
```

**Standalone mode**: Log in `aidlc-docs/{feature-name}/audit.md`

## Step 7: Wait for Explicit Approval
- [ ] Do not proceed until the user explicitly approves the unit code generation plan
- [ ] Approval must cover the entire plan and generation sequence
- [ ] If user requests changes, update the plan and repeat approval process

## Step 8: Record Approval Response
- [ ] Log the user's approval response with timestamp in `aidlc-docs/audit.md`
- [ ] Include the exact user response text
- [ ] Mark the approval status clearly

## Step 9: Update Progress
- [ ] Mark Code Planning complete in `aidlc-state.md`
- [ ] Update the "Current Status" section
- [ ] Prepare for transition to Code Generation

**Memory mode**: Record approval in conversation-log, update state.md
**Standalone mode**: Record in audit.md, update aidlc-docs/{feature-name}/state.md

---

# PART 2: GENERATION

## Step 10: Load Unit Code Generation Plan
- [ ] Read the complete plan from `aidlc-docs/{feature-name}/construction/plans/{unit-name}-code-generation-plan.md`
- [ ] Identify the next uncompleted step (first [ ] checkbox)
- [ ] Load the context for that step (unit, dependencies, stories)

## Step 11: Execute Current Step
- [ ] Perform exactly what the current step describes
- [ ] Generate code, tests, or documentation as specified
- [ ] Follow the unit's story requirements
- [ ] Respect dependencies and interfaces defined in the plan

## Step 12: Update Progress
- [ ] Mark the completed step as [x] in the unit code generation plan
- [ ] Mark associated unit stories as [x] when their generation is finished
- [ ] **Memory mode**: Update `.agents/memory/state.md` current status
  - [ ] **Standalone mode**: Update `aidlc-docs/{feature-name}/state.md` current status
- [ ] Save all generated artifacts

## Step 13: Continue or Complete Generation
- [ ] If more steps remain, return to Step 10
- [ ] If all steps complete, proceed to present completion message

## Step 14: Present Completion Message
- Present completion message in this structure:
     1. **Completion Announcement** (mandatory): Always start with this:

```markdown
# 💻 Code Generation Complete - [unit-name]
```

     2. **AI Summary** (optional): Provide structured bullet-point summary of code generation
        - Format: "Code generation has created [description]:"
        - List key code artifacts generated (bullet points)
        - List test coverage and documentation created
        - Mention deployment artifacts and configuration files
        - DO NOT include workflow instructions ("please review", "let me know", "proceed to next phase", "before we proceed")
        - Keep factual and content-focused
     3. **Formatted Workflow Message** (mandatory): Always end with this exact format:

```markdown
> **📋 <u>**REVIEW REQUIRED:**</u>**  
> Please examine the generated code at: `aidlc-docs/{feature-name}/construction/[unit-name]/code/`



> **🚀 <u>**WHAT'S NEXT?**</u>**
>
> **You may:**
>
> 🔧 **Request Changes** - Ask for modifications to the generated code based on your review  
> ✅ **Continue to Next Stage** - Approve code generation and proceed to **[next-unit/Build & Test]**

---
```

## Step 15: Wait for Explicit Approval
- Do not proceed until the user explicitly approves the generated code
- Approval must be clear and unambiguous
- If user requests changes, update the code and repeat the approval process

## Memory Integration — Write

**Memory mode**:
1. **Update `project-context.md`** nếu discovered new conventions during coding
2. **Ghi conversation-log entry** (decision entry):

```markdown
## [LOG-YYYYMMDD-XXX] Code Generation — Completed ([unit-name])

- **Created**: [ISO timestamp]
- **Relevance**: high
- **Access Count**: 0
- **Links**: [[state#STATE-001]], [[architecture-decisions#DEC-xxx]]
- **Tags**: #aidlc #code-generation #decision

**Result**: Code generation completed for [unit-name]. [Summary of artifacts]
**User Approval**: "[User response]"
**Artifacts**: aidlc-docs/{feature-name}/construction/[unit-name]/code/

### Key Takeaway
[Key implementation decisions, new conventions discovered]
```

3. **Update `state.md`**: Mark Code Generation complete for unit
4. **Update `index.md`**: New entries + cross-references

**Standalone mode**:
1. Log in `aidlc-docs/{feature-name}/audit.md`
2. Update `aidlc-docs/{feature-name}/state.md`

---

## Critical Rules

### Planning Phase Rules
- Create explicit, numbered steps for all generation activities
- Include story traceability in the plan
- Document unit context and dependencies
- Get explicit user approval before generation

### Generation Phase Rules
- **NO HARDCODED LOGIC**: Only execute what's written in the unit plan
- **FOLLOW PLAN EXACTLY**: Do not deviate from the step sequence
- **UPDATE CHECKBOXES**: Mark [x] immediately after completing each step
- **STORY TRACEABILITY**: Mark unit stories [x] when functionality is implemented
- **RESPECT DEPENDENCIES**: Only implement when unit dependencies are satisfied

## Completion Criteria
- Complete unit code generation plan created and approved
- All steps in unit code generation plan marked [x]
- All unit stories implemented according to plan
- All code and tests generated (tests will be executed in Build & Test phase)
- Deployment artifacts generated
- Complete unit ready for build and verification