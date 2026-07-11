import { Link } from 'react-router-dom';
import { Wind, Brain, MessageCircle, Users, Zap, AlertTriangle, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface Pathway {
  feeling: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  primaryAction: string;
  primaryLink: string;
  secondaryAction: string;
  secondaryLink: string;
}

const pathways: Pathway[] = [
  {
    feeling: 'Anxious or worried',
    icon: Brain,
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
    primaryAction: '5-4-3-2-1 Grounding',
    primaryLink: '/emergency-calm?start=grounding',
    secondaryAction: 'Anxiety Reset track',
    secondaryLink: '/tracks',
  },
  {
    feeling: 'Overwhelmed or stressed',
    icon: Wind,
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500/10',
    primaryAction: 'Breathing exercise',
    primaryLink: '/emergency-calm?start=breathing',
    secondaryAction: 'Burnout Recovery track',
    secondaryLink: '/tracks',
  },
  {
    feeling: 'Sad or low',
    icon: MessageCircle,
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
    primaryAction: 'Chat with Thera',
    primaryLink: '/support-chat',
    secondaryAction: 'Mood & Depression track',
    secondaryLink: '/tracks',
  },
  {
    feeling: 'Lonely or disconnected',
    icon: Users,
    color: 'text-pink-500',
    bgColor: 'bg-pink-500/10',
    primaryAction: 'Join a Peer Circle',
    primaryLink: '/circles',
    secondaryAction: 'Connection track',
    secondaryLink: '/tracks',
  },
  {
    feeling: 'Stuck or overthinking',
    icon: Zap,
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/10',
    primaryAction: 'Thought Reset',
    primaryLink: '/emergency-calm?start=breathing',
    secondaryAction: 'Cognitive skills',
    secondaryLink: '/skill-library',
  },
  {
    feeling: 'In crisis',
    icon: AlertTriangle,
    color: 'text-rose-500',
    bgColor: 'bg-rose-500/10',
    primaryAction: 'Emergency Calm tools',
    primaryLink: '/emergency-calm',
    secondaryAction: 'Get Help resources',
    secondaryLink: '/get-help',
  },
];

export function FeelingPathways() {
  return (
    <section className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <Brain className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-semibold text-foreground">I'