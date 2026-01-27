import { useState } from 'react';
import { FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Client, Track, Skill } from './types';

interface CreateAssignmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeClients: Client[];
  tracks: Track[];
  skills: Skill[];
  onCreateAssignment: (data: {
    clientId: string;
    type: string;
    itemId: string;
    title: string;
    instructions: string;
    dueDate: string;
  }) => Promise<void>;
  isCreating: boolean;
}

export function CreateAssignmentDialog({
  open,
  onOpenChange,
  activeClients,
  tracks,
  skills,
  onCreateAssignment,
  isCreating,
}: CreateAssignmentDialogProps) {
  const [clientId, setClientId] = useState('');
  const [type, setType] = useState('');
  const [itemId, setItemId] = useState('');
  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [dueDate, setDueDate] = useState('');

  const resetForm = () => {
    setClientId('');
    setType('');
    setItemId('');
    setTitle('');
    setInstructions('');
    setDueDate('');
  };

  const handleSubmit = async () => {
    await onCreateAssignment({
      clientId,
      type: type || 'custom',
      itemId,
      title,
      instructions,
      dueDate,
    });
    resetForm();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button size="sm">
          <FileText className="h-4 w-4 mr-2" />
          <span className="hidden sm:inline">New Assignment</span>
          <span className="sm:hidden">Assign</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create Assignment</DialogTitle>
          <DialogDescription>
            Assign homework to your client. They'll see it in their dashboard.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Client</Label>
            <Select value={clientId} onValueChange={setClientId}>
              <SelectTrigger>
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
          </div>

          <div className="space-y-2">
            <Label>Assignment Type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="track">Track</SelectItem>
                <SelectItem value="module">Module</SelectItem>
                <SelectItem value="skill">Skill Practice</SelectItem>
                <SelectItem value="journal_prompt">Journal Prompt</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {type === 'track' && (
            <div className="space-y-2">
              <Label>Select Track</Label>
              <Select 
                value={itemId} 
                onValueChange={(val) => {
                  setItemId(val);
                  const track = tracks.find(t => t.id === val);
                  if (track) setTitle(`Complete: ${track.name}`);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a track" />
                </SelectTrigger>
                <SelectContent>
                  {tracks.map((track) => (
                    <SelectItem key={track.id} value={track.id}>
                      {track.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {type === 'skill' && (
            <div className="space-y-2">
              <Label>Select Skill</Label>
              <Select 
                value={itemId} 
                onValueChange={(val) => {
                  setItemId(val);
                  const skill = skills.find(s => s.id === val);
                  if (skill) setTitle(`Practice: ${skill.name}`);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a skill" />
                </SelectTrigger>
                <SelectContent>
                  {skills.map((skill) => (
                    <SelectItem key={skill.id} value={skill.id}>
                      {skill.name} ({skill.category})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label>Title</Label>
            <Input
              placeholder="Assignment title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Instructions (optional)</Label>
            <Textarea
              placeholder="Add any specific instructions for your client..."
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label>Due Date (optional)</Label>
            <Input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => {
              resetForm();
              onOpenChange(false);
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={isCreating || !clientId || !title.trim()}
          >
            {isCreating ? 'Creating...' : 'Create Assignment'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
