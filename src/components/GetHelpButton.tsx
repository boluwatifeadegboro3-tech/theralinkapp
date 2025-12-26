import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface GetHelpButtonProps {
  fixed?: boolean;
  size?: 'default' | 'sm' | 'lg';
}

export function GetHelpButton({ fixed = false, size = 'default' }: GetHelpButtonProps) {
  const navigate = useNavigate();

  return (
    <Button
      variant="safety"
      size={size}
      onClick={() => navigate('/get-help')}
      className={fixed ? 'fixed bottom-6 right-6 z-50 shadow-large animate-pulse-gentle' : ''}
    >
      <AlertTriangle className="h-4 w-4" />
      Get Help Now
    </Button>
  );
}