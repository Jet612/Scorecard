import React, { useState } from 'react';
import { Button } from './Button';
import { Dialog } from './Dialog';

interface NewGameDialogProps {
  onStart: (keepPlayers: boolean) => void;
  onClose: () => void;
}

export const NewGameDialog: React.FC<NewGameDialogProps> = ({ onStart, onClose }) => {
  const [keepPlayers, setKeepPlayers] = useState(true);

  return (
    <Dialog title="Start a new game?" onClose={onClose}>
      <p className="mb-4 text-stone-600">This clears every score and goes back to round 1. You can't undo this.</p>
      <label className="mb-6 flex cursor-pointer items-center gap-2.5 text-stone-700">
        <input
          type="checkbox"
          checked={keepPlayers}
          onChange={(e) => setKeepPlayers(e.target.checked)}
          className="h-4 w-4 accent-primary-600"
        />
        Keep the same players
      </label>
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={() => onStart(keepPlayers)}>New game</Button>
      </div>
    </Dialog>
  );
};
