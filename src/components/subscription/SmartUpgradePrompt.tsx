import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSubscription } from '@/hooks/useSubscription';

// SmartUpgradePrompt - no longer needed without trial system
// Keeping as a no-op component for backward compatibility

interface SmartUpgradePromptProps {
  context: 'spiral' | 'calm_now' | 'ai_chat' | 'dashboard';
  className?: string;
}

export function SmartUpgradePrompt({ context, className }: SmartUpgradePromptProps) {
  return null;
}
