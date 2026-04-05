# Session Continuity Templates

## Welcome Back Prompt Template

### Memory Mode

When a user returns and `.agents/memory/state.md` exists:

```markdown
**Welcome back! I can see you have an existing AI-DLC project in progress.**

Based on your memory, here's your current status:
- **Project**: [project-name]
- **Current Phase**: [INCEPTION/CONSTRUCTION/OPERATIONS]
- **Current Stage**: [Stage Name]
- **Last Completed**: [Last completed step] — [date from conversation-log]
- **Key Decisions**: [Summary of recent decision entries from conversation-log]
- **Next Step**: [Next step to work on]

**What would you like to work on today?**

A) Continue where you left off ([Next step description])
B) Review a previous stage ([Show available stages])

[Answer]: 
```

### Standalone Mode

When a user returns and `aidlc-docs/{feature-name}/state.md` exists (no memory):

```markdown
**Welcome back! I can see you have an existing AI-DLC project in progress.**

Based on your state.md, here's your current status:
- **Project**: [project-name]
- **Current Phase**: [INCEPTION/CONSTRUCTION/OPERATIONS]
- **Current Stage**: [Stage Name]
- **Last Completed**: [Last completed step]
- **Next Step**: [Next step to work on]

**What would you like to work on today?**

A) Continue where you left off ([Next step description])
B) Review a previous stage ([Show available stages])

[Answer]: 
```

## MANDATORY: Session Continuity Instructions

### Memory Mode
1. **Always read state.md from memory first** when detecting existing project
2. **Load conversation-log.md** — biết decisions, context, WHY mỗi stage completed
3. **Load project-context.md + architecture-decisions.md** — biết project knowledge
4. **Cross-reference state với conversation-log** → full context reconstruction
5. **MANDATORY: Load Previous Stage Artifacts** - Before resuming any stage, automatically read all relevant artifacts from previous stages:
   - **Reverse Engineering**: Read architecture.md, code-structure.md, api-documentation.md
   - **Requirements Analysis**: Read requirements.md, requirement-verification-questions.md
   - **User Stories**: Read stories.md, personas.md, story-generation-plan.md
   - **Application Design**: Read application-design artifacts
   - **Design (Units)**: Read unit-of-work.md, unit-of-work-dependency.md, unit-of-work-story-map.md
   - **Per-Unit Design**: Read functional-design.md, nfr-requirements.md, nfr-design.md, infrastructure-design.md
   - **Code Stages**: Read all code files, plans, AND all previous artifacts
6. **Smart Context Loading by Stage**:
   - **Early Stages**: Load workspace analysis + memory context
   - **Requirements/Stories**: Load RE artifacts + requirements + memory decisions
   - **Design Stages**: Load requirements + stories + architecture + memory decisions
   - **Code Stages**: Load ALL artifacts + existing code + memory conventions
7. **Adapt options** based on architectural choice and current phase
8. **Show specific next steps** rather than generic descriptions
9. **Ghi conversation-log entry**: Session resumed
10. **Context Summary**: After loading, provide brief summary of what was loaded for user awareness
11. **Asking questions**: ALWAYS ask clarification or user feedback questions by placing them in .md files

### Standalone Mode
1. **Read state.md from aidlc-docs/** when detecting existing project
2. **Read audit.md** for interaction history
3. **Load Previous Stage Artifacts** (same as memory mode step 5)
4. **Log continuity prompt** in audit.md with timestamp
5. Resume workflow as before

## Error Handling
If artifacts are missing or corrupted during session resumption, see [error-handling.md](error-handling.md) for guidance on recovery procedures.