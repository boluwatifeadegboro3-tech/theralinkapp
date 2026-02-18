

## Fix Voice Recording in Thera (Support Chat)

### Root Cause

The voice input fails with "No speech detected" because of a **broken user gesture chain**. Here's what happens:

1. User taps the mic button
2. Code calls `await navigator.mediaDevices.getUserMedia({ audio: true })` to check permissions
3. After that async call resolves, it then calls `recognition.start()`

The problem: by the time `getUserMedia` resolves, the browser no longer considers `recognition.start()` as being triggered by the original tap. Mobile browsers (and some desktop browsers) require `SpeechRecognition.start()` to be called directly within a user gesture -- not after an intermediate async operation.

### Fix

Restructure `toggleVoice()` in `src/components/support/ChatInput.tsx` to start the speech recognition **directly** in the click handler, without awaiting `getUserMedia` first. The `SpeechRecognition` API handles its own microphone permissions internally -- the separate `getUserMedia` call is unnecessary and actually causes the failure.

### Technical Details

**File: `src/components/support/ChatInput.tsx`**

Change the `toggleVoice` function to:

1. Remove the `await requestMicPermission()` call before `recognition.start()`
2. Start recognition immediately in the click handler (synchronous gesture context)
3. Handle the `not-allowed` error from `recognition.onerror` instead -- if the user hasn't granted mic permission, the SpeechRecognition API will fire an error with `error: 'not-allowed'`, which is already handled by the existing `getErrorMessage` function

The `requestMicPermission` helper can be removed entirely since the error handler already covers the denied-permission case.

This is a small, focused change to one function in one file.
