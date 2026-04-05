# Workflow Visualization

## State Machine Diagram

```mermaid
stateDiagram-v2
    [*] --> Detect_URLs
    Detect_URLs --> Ask_User: No valid URL
    Ask_User --> Detect_URLs: URL provided
    Detect_URLs --> Ensure_Installed: URLs found
    Ensure_Installed --> Install_Dembrandt: Not installed
    Install_Dembrandt --> Parse_Options: Install success
    Ensure_Installed --> Parse_Options: Already installed
    Parse_Options --> Extract_Tokens
    Extract_Tokens --> Retry_Extract: Failed
    Retry_Extract --> Extract_Tokens: Retry with fallback
    Retry_Extract --> Skip_URL: All retries failed
    Extract_Tokens --> Save_Output: Success
    Skip_URL --> Check_More_URLs
    Save_Output --> Check_More_URLs
    Check_More_URLs --> Extract_Tokens: More URLs
    Check_More_URLs --> Summary: All done
    Summary --> Iterate: Feedback received
    Iterate --> Iterate: More feedback
    Iterate --> Summary: No more feedback
    Summary --> [*]
```

### Text Fallback
```
Dembrandt Extractor Workflow:
[*] Start
├── Detect URLs
│   ├── No valid URL → Ask User → Back to Detect URLs
│   └── URLs found → Ensure Installed
│       ├── Not installed → Install Dembrandt
│       └── Already installed
│       ↓
├── Parse Options
│   ↓
├── Extract Tokens (per URL)
│   ├── Failed → Retry Extract
│   │   ├── Retry with fallback → Back to Extract Tokens
│   │   └── All retries failed → Skip URL
│   └── Success → Save Output
│   ↓
├── Check More URLs
│   ├── More URLs → Back to Extract Tokens
│   └── All done → Summary
│   ↓
├── Summary
│   ├── Feedback received → Iterate (loop)
│   └── No more feedback
│   ↓
└── [*] End
```
