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
        <DrawerContent className="h-[92dvh]">
          <DrawerHeader className="flex items-center gap-3 border-b border-border/60 px-5 pb-3 pt-1 text-left">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest text-[15px] font-semibold text-forest-foreground" aria-hidden="true">
              {otherPartyName.replace(/^(dr\.?|mr\.?|mrs\.?|ms\.?)\s+/i, '').charAt(0).toUpperCase()}
            </span>
            <DrawerTitle className="font-sans text-[17px] font-semibold">
              {otherPartyName}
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
          <SheetTitle className="font-sans text-[17px] font-semibold">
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
