
# Plan: Redirect "I'm Spiraling" to Thera AI Chat

## Overview

Change the "I'm Spiraling" button to navigate directly to the `/support-chat` page where users can immediately talk to Thera, providing a seamless therapy-like chat experience.

## Changes

### File: `src/components/emergency/EmergencyRegulationButton.tsx`

**Current behavior:** Opens a multi-step spiral interruption modal

**New behavior:** Navigate to `/support-chat` page

```tsx
// Before
import { useState } from 'react';
import { Heart } from 'lucide-react';
import { SpiralInterruptionModal } from './SpiralInterruptionModal';

export function EmergencyRegulationButton() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <button onClick={() => setModalOpen(true)} ...>
        I'm Spiraling
      </button>
      <SpiralInterruptionModal ... />
    </>
  );
}

// After
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';

export function EmergencyRegulationButton() {
  const navigate = useNavigate();

  return (
    <button onClick={() => navigate('/support-chat')} ...>
      I'm Spiraling
    </button>
  );
}
```

## Result

- Clicking "I'm Spiraling" takes users directly to the full Thera AI chat experience
- Users get the therapy-style interface with conversation history, suggestions, and intelligent AI responses
- Removes the modal in favor of a full-page immersive chat experience
- The enhanced spiral-chat intelligence we already implemented will power the conversations
