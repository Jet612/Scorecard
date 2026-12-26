import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from './Button';

interface AddPlayerProps {
  // Show the name field right away instead of behind a button.
  startOpen: boolean;
  onAdd: (name: string) => void;
}

// Stays open after each name so a whole table can be added in one go.
export const AddPlayer: React.FC<AddPlayerProps> = ({ startOpen, onAdd }) => {
  const [isOpen, setIsOpen] = useState(startOpen);
  const [name, setName] = useState('');

  if (!isOpen && !startOpen) {
    return (
      <Button variant="ghost" className="-ml-3 !px-3" onClick={() => setIsOpen(true)}>
        <Plus size={18} className="mr-1.5" /> Add player
      </Button>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd(name.trim());
    setIsOpen(true);
    setName('');
  };

  const close = () => {
    setName('');
    setIsOpen(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      onBlur={(e) => {
        if (!startOpen && !name.trim() && !e.currentTarget.contains(e.relatedTarget)) close();
      }}
      className="flex w-full max-w-sm gap-2"
    >
      <input
        type="text"
        autoFocus={!startOpen}
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && !startOpen) close();
        }}
        maxLength={40}
        autoComplete="off"
        aria-label="Player name"
        placeholder="Player name"
        className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
      />
      {/* Keep focus in the field, so the phone keyboard stays up between names */}
      <Button type="submit" onPointerDown={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()} disabled={!name.trim()}>
        Add
      </Button>
    </form>
  );
};
