import { Brain } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Client } from './types';

interface SessionPrepTabProps {
  activeClients: Client[];
  selectedClientId: string | null;
  onClientSelect: (clientId: string) => void;
  onGenerate: () => void;
  sessionPrep: string | null;
  isLoading: boolean;
}

export function SessionPrepTab({
  activeClients,
  selectedClientId,
  onClientSelect,
  onGenerate,
  sessionPrep,
  isLoading,
}: SessionPrepTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          AI Session Prep
        </CardTitle>
        <CardDescription>
          Generate an AI-powered summary of your client's recent activity to prepare for your session.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <Select value={selectedClientId || ''} onValueChange={onClientSelect}>
              <SelectTrigger className="w-full sm:w-64">
                <SelectValue placeholder="Select a client" />
              </SelectTrigger>
              <SelectContent>
                {activeClients.map((client) => (
                  <SelectItem key={client.client_user_id} value={client.client_user_id}>
                    {client.profile.nickname || 'Client'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button 
              onClick={onGenerate}
              disabled={!selectedClientId || isLoading}
            >
              {isLoading ? 'Generating...' : 'Generate Prep'}
            </Button>
          </div>

          {sessionPrep && (
            <div className="p-4 bg-muted/50 rounded-lg border">
              <h4 className="font-medium mb-2">Session Prep Summary</h4>
              <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap">
                {sessionPrep}
              </div>
            </div>
          )}

          {isLoading && (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4" />
              <p className="text-muted-foreground">Analyzing client data...</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
