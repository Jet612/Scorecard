import React, { useState } from 'react';
import { Player } from '../types';
import { Button } from './Button';
import { Dialog } from './Dialog';

interface EditPlayerDialogProps {
  player: Player;
  onRename: (name: string) => void;
  onRemove: () => void;
  onClose: () => void;
}

export const EditPlayerDialog: React.FC<EditPlayerDialogProps> = ({ player, onRename, onRemove, onClose }) => {
  const [name, setName] = useState(player.name);
  const [isRemoving, setIsRemoving] = useState(false);

  if (isRemoving) {
    return (
      <Dialog key="remove" title={`Remove ${player.name}?`} onClose={onClose}>
        <p className="mb-6 text-stone-600">Their scores from every round will be deleted. You can't undo this.</p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="danger" onClick={onRemove}>Remove</Button>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog key="edit" title="Edit player" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) onRename(name.trim());
        }}
      >
        <label htmlFor="edit-player-name" className="mb-1.5 block text-sm font-medium text-stone-700">Name</label>
        <input
          id="edit-player-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          autoComplete="off"
          className="mb-6 block w-full rounded-lg border border-stone-300 px-3 py-2 text-base shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
        />
        <div className="flex items-center gap-3">
          <Button variant="ghost" className="-ml-4 mr-auto !text-red-600 hover:!bg-red-50" onClick={() => setIsRemoving(true)}>
            Remove
          </Button>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={!name.trim()}>Save</Button>
        </div>
      </form>
    </Dialog>
  );
};
