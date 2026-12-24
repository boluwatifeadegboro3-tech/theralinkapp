import { isToday, isYesterday, subDays, isAfter } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { motion } from 'framer-motion';
import { MessageSquare, Trash2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Conversation } from '@/hooks/useSupportChat';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';

interface ConversationListProps {
  conversations: Conversation[];
  currentConversationId: string | null;
  isLoading: boolean;
  onSelectConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
  onNewChat: () => void;
}

type GroupedConversations = {
  today: Conversation[];
  yesterday: Conversation[];
  previous7Days: Conversation[];
  older: Conversation[];
};

function groupConversations(conversations: Conversation[]): GroupedConversations {
  const sevenDaysAgo = subDays(new Date(), 7);
  
  return conversations.reduce<GroupedConversations>(
    (groups, conv) => {
      const date = new Date(conv.updated_at);
      
      if (isToday(date)) {
        groups.today.push(conv);
      } else if (isYesterday(date)) {
        groups.yesterday.push(conv);
      } else if (isAfter(date, sevenDaysAgo)) {
        groups.previous7Days.push(conv);
      } else {
        groups.older.push(conv);
      }
      
      return groups;
    },
    { today: [], yesterday: [], previous7Days: [], older: [] }
  );
}

function ConversationGroup({ 
  title, 
  conversations,
  currentConversationId,
  onSelectConversation,
  onDeleteConversation
}: { 
  title: string;
  conversations: Conversation[];
  currentConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
}) {
  const say = useSay();
  const { t } = useTranslation('support');

  if (conversations.length === 0) return null;

  return (
    <div className="mb-4">
      <p className="text-xs font-medium text-muted-foreground px-3 py-2">
        {title}
      </p>
      {conversations.map((conversation) => (
        <motion.div
          key={conversation.id}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className={cn(
            "group flex items-center gap-2 px-3 py-2 mx-1 rounded-lg cursor-pointer transition-colors",
            currentConversationId === conversation.id
              ? "bg-accent text-foreground"
              : "hover:bg-muted/50 text-muted-foreground hover:text-foreground"
          )}
          onClick={() => onSelectConversation(conversation.id)}
        >
          <MessageSquare className="w-4 h-4 shrink-0" />
          <span className="flex-1 text-sm truncate">
            {conversation.title || say('New conversation')}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => {
              e.stopPropagation();
              onDeleteConversation(conversation.id);
            }}
          >
            <Trash2 className="w-3 h-3 text-muted-foreground hover:text-destructive" />
          </Button>
        </motion.div>
      ))}
    </div>
  );
}

export function ConversationList({
  conversations,
  currentConversationId,
  isLoading,
  onSelectConversation,
  onDeleteConversation,
  onNewChat
}: ConversationListProps) {
  const say = useSay();
  const grouped = groupConversations(conversations);

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-border">
        <Button 
          onClick={onNewChat} 
          variant="outline" 
          className="w-full justify-start gap-2 h-9"
          size="sm"
        >
          <Plus className="w-4 h-4" />
          {say('New chat')}
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="py-2">
          {isLoading ? (
            <div className="p-4 text-center text-muted-foreground text-sm">
              {say('Loading...')}
            </div>
          ) : conversations.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground text-sm">
              {say('No conversations yet')}
            </div>
          ) : (
            <>
              <ConversationGroup
                title={say('Today')}
                conversations={grouped.today}
                currentConversationId={currentConversationId}
                onSelectConversation={onSelectConversation}
                onDeleteConversation={onDeleteConversation}
              />
              <ConversationGroup
                title={say('Yesterday')}
                conversations={grouped.yesterday}
                currentConversationId={currentConversationId}
                onSelectConversation={onSelectConversation}
                onDeleteConversation={onDeleteConversation}
              />
              <ConversationGroup
                title={say('Previous 7 Days')}
                conversations={grouped.previous7Days}
                currentConversationId={currentConversationId}
                onSelectConversation={onSelectConversation}
                onDeleteConversation={onDeleteConversation}
              />
              <ConversationGroup
                title={say('Older')}
                conversations={grouped.older}
                currentConversationId={currentConversationId}
                onSelectConversation={onSelectConversation}
                onDeleteConversation={onDeleteConversation}
              />
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
