import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { ChatWindow } from './ChatWindow';
import { useIsMobile } from '@/hooks/use-mobile';
import { MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ChatDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  therapistClientId: string;
  otherPartyName: string;
  viewerRole?: 'client' | 'therapist';
}

export function ChatDrawer({
  open,
  onOpenChange,
  therapistClientId,
  otherPartyName,
  viewerRole = 'client',
}: ChatDrawerProps) {
  const { t } = useTranslation('communication');
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="h-[85vh]">
          <DrawerHeader className="border-b">
            <DrawerTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              {t('chatDrawer.chatWith', { name: otherPartyName })}
            </DrawerTitle>
          </DrawerHeader>
          <div className="flex-1 overflow-hidden">
            <ChatWindow
              therapistClientId={therapistClientId}
              otherPartyName={otherPartyName}
              viewerRole={viewerRole}
            />
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[400px] sm:w-[540px] p-0 flex flex-col">
        <SheetHeader className="border-b p-4">
          <SheetTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            {t('chatDrawer.chatWith', { name: otherPartyName })}
          </SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-hidden">
          <ChatWindow
            therapistClientId={therapistClientId}
            otherPartyName={otherPartyName}
            viewerRole={viewerRole}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
