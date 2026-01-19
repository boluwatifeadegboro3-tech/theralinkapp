import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useIsMobile } from '@/hooks/use-mobile';

interface GetHelpButtonProps {
  fixed?: boolean;
  size?: 'default' | 'sm' | 'lg';
}

export function GetHelpButton({ fixed = false, size = 'default' }: GetHelpButtonProps) {
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const mobileSize = isMobile ? 'sm' : size;

  return (
    <Button
      variant="safety"
      size={mobileSize}
      onClick={() => navigate('/get-help')}
      className={fixed ? 'fixed bottom-20 right-4 z-50 shadow-large animate-pulse-gentle md:bottom-6 md:right-6' : ''}
    >
      <AlertTriangle className="h-4 w-4" />
      <span className={isMobile && fixed ? 'sr-only' : ''}>Get Help Now</span>
      {isMobile && fixed && <span>Help</span>}
    </Button>
  );
}