import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Pencil, Trophy } from 'lucide-react';
import { Player } from '../types';
import { ScoreInput } from './ScoreInput';

interface PlayerRowProps {
  player: Player;
  total: number;
  score: number | undefined;
  roundNumber: number;
  isLeader: boolean;
  isLast: boolean;
  canDrag: boolean;
  onScoreChange: (score: number | undefined) => void;
  onScoreEnter: (input: HTMLInputElement) => void;
  onEdit: () => void;
}

export const PlayerRow: React.FC<PlayerRowProps> = ({
  player,
  total,
  score,
  roundNumber,
  isLeader,
  isLast,
  canDrag,
  onScoreChange,
  onScoreEnter,
  onEdit
}) => {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: player.id,
    disabled: !canDrag
  });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`flex items-center gap-2 bg-white px-3 py-2.5 sm:gap-3 sm:px-4 ${isDragging ? 'relative z-10 rounded-lg shadow-lg ring-1 ring-stone-200' : ''}`}
    >
      {canDrag && (
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={`Move ${player.name}`}
          title="Drag to reorder"
          className="-ml-2 shrink-0 cursor-grab touch-none rounded-lg p-2 text-stone-400 hover:text-stone-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 active:cursor-grabbing"
        >
          <GripVertical size={20} />
        </button>
      )}

      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${player.name}`}
          title="Rename or remove"
          className="group flex min-w-0 items-center gap-1.5 rounded-lg py-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
        >
          <span className="truncate text-lg font-semibold text-stone-900">{player.name}</span>
          <Pencil size={14} className="shrink-0 text-stone-300 group-hover:text-stone-500" />
        </button>
        {isLeader && (
          <Trophy size={16} role="img" aria-label="In the lead" className="shrink-0 fill-amber-400 text-amber-500" />
        )}
      </div>

      <div className="min-w-[2.5rem] shrink-0 text-right text-xl font-bold tabular-nums text-stone-900">{total}</div>

      <ScoreInput
        // A new round starts with a fresh field, even if this one still has focus.
        key={roundNumber}
        label={`${player.name}, round ${roundNumber} score`}
        score={score}
        isLast={isLast}
        onChange={onScoreChange}
        onEnter={onScoreEnter}
      />
    </li>
  );
};
