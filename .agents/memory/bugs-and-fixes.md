# Bugs and Fixes

## [MEM-20260405-001] Bug: React Stale Closure in `useLocalStorage`

- **Relevance**: high
- **Links**: [[conversation-log#LOG-20260405-014]]
- **Tags**: #bug #react #local-storage #playwright

### Bug Details
- **Symptom**: Settings changes via `SettingsModal` looping `updateSetting` failed to persist all keys (only the last one updated successfully). Found automatically by Playwright testing updating workTime.
- **Root Cause**: `useLocalStorage` passed the outer closure `storedValue` instead of `prevStoredValue` when calculating `value instanceof Function`. This meant multiple asynchronous/synchronous batches used the stale `storedValue` captured on the first render frame.
- **Fix**: Changed `setStoredValue((prevStoredValue) => ... )` and passed `prevStoredValue` into the callback evaluation, ensuring atomic state updates correctly flush to localStorage and React state.

### Key Takeaway
Always use the callback's parameter (`prevStoredValue`) within React's State dispatchers when creating wrapper Hooks that allow functional updates. Never pass the outer scope state variable when resolving a functional dispatcher.
