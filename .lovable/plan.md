
# AI Chat Language-Aware Response Plan

## Current State

The support chat edge function (`supabase/functions/support-chat/index.ts`) has a **hardcoded English system prompt** and receives no information about the user's selected language. This means the AI always responds in English regardless of the app's language setting.

### Current Flow
```text
Frontend (language: Spanish) 
    → Edge Function (no language info) 
        → AI (responds in English)
```

## Solution Overview

Pass the user's selected language to the edge function and modify the system prompt to instruct the AI to respond in that language.

### Target Flow
```text
Frontend (language: Spanish) 
    → Edge Function (language: "es") 
        → AI System Prompt: "Respond in Spanish (Español)"
            → AI (responds in Spanish)
```

---

## Implementation Details

### 1. Update Frontend: Pass Language to Edge Function

**File: `src/hooks/useSupportChat.ts`**

Modify the `sendMessage` function to include the current i18n language in the request body:

```typescript
// Add import
import { useTranslation } from 'react-i18next';

// In the hook, get i18n
const { i18n } = useTranslation();

// In the fetch call, add language parameter
body: JSON.stringify({ 
  messages: chatMessages,
  userId: user?.id,
  conversationId: convId,
  language: i18n.language  // NEW: Pass current language
})
```

### 2. Update Edge Function: Use Language in System Prompt

**File: `supabase/functions/support-chat/index.ts`**

Modify the edge function to:
1. Accept the `language` parameter from the request
2. Look up the language's native name for the AI instruction
3. Add a language instruction to the system prompt

```typescript
// Extract language from request
const { messages, userId, conversationId, language } = await req.json();

// Language mapping for native names
const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  es: "Spanish (Español)",
  fr: "French (Français)",
  ar: "Arabic (العربية)",
  pt: "Portuguese (Português)",
  de: "German (Deutsch)",
  zh: "Chinese (中文)",
  hi: "Hindi (हिन्दी)",
  ja: "Japanese (日本語)",
  ko: "Korean (한국어)",
  ru: "Russian (Русский)",
  tr: "Turkish (Türkçe)",
  it: "Italian (Italiano)",
  nl: "Dutch (Nederlands)",
  id: "Indonesian (Bahasa Indonesia)"
};

// Add language instruction to system prompt
let systemPrompt = SYSTEM_PROMPT + userContext;

// Add language directive
if (language && language !== 'en') {
  const langName = LANGUAGE_NAMES[language] || language;
  systemPrompt += `\n\n## LANGUAGE INSTRUCTION
**CRITICAL**: You MUST respond entirely in ${langName}. 
- All your responses should be in ${langName}
- Use culturally appropriate expressions for ${langName} speakers
- Maintain the same helpful, empathetic tone in ${langName}`;
}
```

### 3. Also Update Crisis Resources by Language

When in crisis mode, provide country-appropriate resources based on language:

```typescript
if (isCrisis) {
  let crisisResources = "";
  
  switch(language) {
    case 'es':
      crisisResources = `
   - **Teléfono de la Esperanza** (España): 717 003 717
   - **SAPTEL** (México): 55 5259-8121
   - **Internacional**: findahelpline.com`;
      break;
    case 'fr':
      crisisResources = `
   - **SOS Amitié** (France): 09 72 39 40 50
   - **Tel-Aide** (Canada): 514 935-1101
   - **International**: findahelpline.com`;
      break;
    case 'ar':
      crisisResources = `
   - **خط الدعم النفسي** (مصر): 08008880700
   - **دولي**: findahelpline.com`;
      break;
    default:
      crisisResources = `
   - **988 Suicide & Crisis Lifeline** (call or text 988 in US)
   - **Crisis Text Line** (text HOME to 741741)
   - **International**: findahelpline.com`;
  }
  
  systemPrompt += `\n\n## CRISIS ALERT
The user's message contains indicators of crisis. Respond in ${langName} with extra care:
1. Lead with empathy and validation
2. Express genuine concern for their safety  
3. Strongly encourage professional support
4. Provide these resources:${crisisResources}
5. Remind them their feelings are valid but they deserve support from trained professionals`;
}
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/hooks/useSupportChat.ts` | Add `useTranslation` hook, pass `language` parameter to edge function |
| `supabase/functions/support-chat/index.ts` | Accept `language` param, add language instruction to system prompt, localize crisis resources |

---

## Technical Flow

```text
┌─────────────────────────────────────────────────────────────┐
│                        Frontend                              │
├─────────────────────────────────────────────────────────────┤
│  User selects French (fr) in Language Settings               │
│                          ↓                                   │
│  useSupportChat hook reads i18n.language → "fr"              │
│                          ↓                                   │
│  Sends to edge function: { messages, language: "fr" }        │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                    Edge Function                             │
├─────────────────────────────────────────────────────────────┤
│  Receives language: "fr"                                     │
│                          ↓                                   │
│  Builds system prompt with:                                  │
│  "You MUST respond entirely in French (Français)..."         │
│                          ↓                                   │
│  Sends to Lovable AI Gateway                                 │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                    AI Response                               │
├─────────────────────────────────────────────────────────────┤
│  AI receives language instruction in system prompt           │
│                          ↓                                   │
│  Responds in French: "Bonjour! Comment puis-je vous aider?"  │
└─────────────────────────────────────────────────────────────┘
```

---

## User Experience

**Before (current)**:
- User sets app to Spanish
- Types: "Me siento ansioso"  
- AI responds: "I understand you're feeling anxious..."

**After (with this change)**:
- User sets app to Spanish
- Types: "Me siento ansioso"
- AI responds: "Entiendo que te sientes ansioso. Aquí hay algunas técnicas que pueden ayudarte..."

---

## Edge Cases Handled

1. **Language not specified**: Falls back to English (default)
2. **Unknown language code**: Uses the code as-is in the prompt
3. **RTL languages (Arabic)**: AI will naturally respond in Arabic script
4. **Mixed language input**: AI will still respond in the selected language
5. **Crisis detection**: Works across all languages (keywords are expanded or AI detects intent)
