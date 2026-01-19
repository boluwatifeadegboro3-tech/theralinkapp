import { Lock, Calendar, ThumbsUp, Smile } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TheralinkLogo } from '@/components/TheralinkLogo';
export function Footer() {
  const reassurances = [{
    icon: Lock,
    text: "Private and secure"
  }, {
    icon: Calendar,
    text: "Cancel anytime"
  }, {
    icon: ThumbsUp,
    text: "No judgment"
  }, {
    icon: Smile,
    text: "No pressure"
  }];
  return;
}