import React, { useMemo, useRef, useState } from 'react';
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  UniqueIdentifier,
  useSensor,
  useSensors
} from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Github,
  RotateCcw,
  Trophy
} from 'lucide-react';
import { AddPlayer } from './components/AddPlayer';
import { Button } from './components/Button';
import { EditPlayerDialog } from './components/EditPlayerDialog';
import { NewGameDialog } from './components/NewGameDialog';
import { PlayerRow } from './components/PlayerRow';
import { RoundsTable } from './components/RoundsTable';
import { Player, RoundScores, SortOption, WinCondition } from './types';
import { useStoredState } from './useStoredState';

const SORT_LABELS: Record<SortOption, string> = {
  custom: 'Custom order',
  scoreDesc: 'Highest score',
  scoreAsc: 'Lowest score',
  nameAsc: 'Name (A–Z)'
};

function readList<T>(saved: string | null): T[] {
  const list = saved ? JSON.parse(saved) : [];
  return Array.isArray(list) ? list : [];
}

export default function App() {
  // Saved state
  const [players, setPlayers] = useStoredState<Player[]>('scorecard_players', readList);
  const [rounds, setRounds] = useStoredState<RoundScores[]>('scorecard_rounds', saved => {
    const list = readList<RoundScores>(saved);
    return list.length > 0 ? list : [{}];
  });
  const [savedRoundIndex, setActiveRoundIndex] = useStoredState<number>(
    'scorecard_activeRoundIndex',
    saved => Math.max(0, parseInt(saved ?? '', 10) || 0)
  );
  const [winCondition, setWinCondition] = useStoredState<WinCondition>(
    'scorecard_winCondition',
    saved => (saved === 'low' ? 'low' : 'high'),
    String
  );
  const [sortBy, setSortBy] = useStoredState<SortOption>(
    'scorecard_sortBy',
    saved => (saved && saved in SORT_LABELS ? (saved as SortOption) : 'custom'),
    String
  );

  // UI state
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);
  const [isNewGameOpen, setIsNewGameOpen] = useState(false);
  const [showAllRounds, setShowAllRounds] = useState(false);
  // Row order held while scores are being typed, so rows don't jump mid-entry.
  const [heldOrder, setHeldOrder] = useState<string[] | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Derived state
  const activeRoundIndex = Math.min(savedRoundIndex, rounds.length - 1);
  const roundNumber = activeRoundIndex + 1;
  const isLatestRound = activeRoundIndex === rounds.length - 1;
  const currentRound = rounds[activeRoundIndex];
  const editingPlayer = players.find(p => p.id === editingPlayerId);

  const isRoundEmpty = (round: RoundScores) => players.every(p => round[p.id] === undefined);

  const totals = useMemo(() => {
    const result: { [playerId: string]: number } = {};
    players.forEach(p => {
      result[p.id] = rounds.reduce((sum, round) => sum + (round[p.id] ?? 0), 0);
    });
    return result;
  }, [players, rounds]);

  // Ties share a place, so two players tied for 1st are followed by 3rd
  const placeOf = (id: string) => {
    const scores = players.map(p => totals[p.id]);
    // Nobody has a place until someone has scored
    if (scores.every(score => score === 0)) return null;
    return 1 + scores.filter(score => (winCondition === 'high' ? score > totals[id] : score < totals[id])).length;
  };

  const sortedPlayers = useMemo(() => {
    const sorted = [...players];
    switch (sortBy) {
      case 'scoreDesc':
        return sorted.sort((a, b) => totals[b.id] - totals[a.id]);
      case 'scoreAsc':
        return sorted.sort((a, b) => totals[a.id] - totals[b.id]);
      case 'nameAsc':
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      default:
        return sorted;
    }
  }, [players, totals, sortBy]);

  const isSortedByScore = sortBy === 'scoreDesc' || sortBy === 'scoreAsc';
  const visiblePlayers = heldOrder && isSortedByScore
    ? [...players].sort((a, b) => heldOrder.indexOf(a.id) - heldOrder.indexOf(b.id))
    : sortedPlayers;

  // Players
  const addPlayer = (name: string) => {
    setPlayers(prev => [...prev, { id: Date.now().toString(), name }]);
  };

  const renamePlayer = (id: string, name: string) => {
    setPlayers(prev => prev.map(p => (p.id === id ? { ...p, name } : p)));
    setEditingPlayerId(null);
  };

  const removePlayer = (id: string) => {
    setPlayers(prev => prev.filter(p => p.id !== id));
    setRounds(prev => prev.map(({ [id]: _removed, ...rest }) => rest));
    setEditingPlayerId(null);
  };

  // Scores
  const setScore = (playerId: string, score: number | undefined) => {
    setRounds(prev => prev.map((round, i) => {
      if (i !== activeRoundIndex) return round;
      const { [playerId]: _previous, ...rest } = round;
      return score === undefined ? rest : { ...rest, [playerId]: score };
    }));
  };

  const focusNextScore = (input: HTMLInputElement) => {
    const inputs = Array.from(listRef.current?.querySelectorAll<HTMLInputElement>('[data-score-input]') ?? []);
    const next = inputs[inputs.indexOf(input) + 1];
    if (next) next.focus();
    else input.blur();
  };

  // Rounds
  const goToRound = (index: number) => {
    // Leaving a round that was started but never scored drops it
    let count = rounds.length;
    while (count - 1 > index && isRoundEmpty(rounds[count - 1])) count--;
    setRounds(rounds.slice(0, count));
    setActiveRoundIndex(index);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startNextRound = () => {
    setRounds([...rounds, {}]);
    setActiveRoundIndex(rounds.length);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startNewGame = (keepPlayers: boolean) => {
    setRounds([{}]);
    setActiveRoundIndex(0);
    if (!keepPlayers) setPlayers([]);
    setShowAllRounds(false);
    setIsNewGameOpen(false);
  };

  // Drag to reorder
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    setPlayers(prev => arrayMove(
      prev,
      prev.findIndex(p => p.id === active.id),
      prev.findIndex(p => p.id === over.id)
    ));
  };

  const nameOf = (id: UniqueIdentifier) => players.find(p => p.id === id)?.name;
  const positionOf = (id: UniqueIdentifier) => `position ${players.findIndex(p => p.id === id) + 1} of ${players.length}`;

  return (
    <div className="min-h-screen font-sans">
      <header className="sticky top-0 z-20 bg-primary-700 text-white">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-2 px-4 sm:h-16">
          <div className="flex items-center gap-2">
            <Trophy size={22} className="shrink-0 text-amber-400" />
            <h1 className="sr-only text-xl font-bold tracking-tight sm:not-sr-only">Scorecard</h1>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="header"
              className="!px-2 sm:!px-3"
              onClick={() => setWinCondition(winCondition === 'high' ? 'low' : 'high')}
              title={`Switch to ${winCondition === 'high' ? 'low' : 'high'} score wins`}
            >
              {winCondition === 'high' ? <ArrowUp size={16} className="mr-1.5" /> : <ArrowDown size={16} className="mr-1.5" />}
              {winCondition === 'high' ? 'High score wins' : 'Low score wins'}
            </Button>
            {players.length > 0 && (
              <Button variant="header" className="!px-2 sm:!px-3" onClick={() => setIsNewGameOpen(true)}>
                <RotateCcw size={16} className="mr-1.5" /> New game
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-4 sm:py-6">
        {players.length === 0 ? (
          <div className="pt-12 text-center">
            <h2 className="mb-1 text-xl font-bold text-stone-900">Who's playing?</h2>
            <p className="text-stone-500">Add everyone's name to start keeping score.</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <div className="-ml-2 flex items-center">
                <Button
                  variant="ghost"
                  className="!px-2"
                  aria-label="Previous round"
                  disabled={activeRoundIndex === 0}
                  onClick={() => goToRound(activeRoundIndex - 1)}
                >
                  <ChevronLeft size={20} />
                </Button>
                <h2 className="min-w-[5.5rem] whitespace-nowrap text-center sm:min-w-[6rem] text-xl font-bold tabular-nums text-stone-900">Round {roundNumber}</h2>
                <Button
                  variant="ghost"
                  className="!px-2"
                  aria-label={isLatestRound ? `Start round ${roundNumber + 1}` : 'Next round'}
                  disabled={isLatestRound && isRoundEmpty(currentRound)}
                  onClick={() => (isLatestRound ? startNextRound() : goToRound(activeRoundIndex + 1))}
                >
                  <ChevronRight size={20} />
                </Button>
              </div>

              {players.length > 1 && (
                <label className="flex min-w-0 items-center gap-2 text-sm text-stone-500">
                  <span className="sr-only sm:not-sr-only">Sort by</span>
                  <span className="relative min-w-0">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="w-full cursor-pointer appearance-none text-ellipsis rounded-lg border border-stone-300 bg-white py-2 pl-3 pr-8 text-base font-medium text-stone-700 shadow-sm hover:bg-stone-50 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 sm:text-sm"
                    >
                      {Object.entries(SORT_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                  </span>
                </label>
              )}
            </div>

            <div className="rounded-xl border border-stone-200 bg-white shadow-sm">
              <div aria-hidden="true" className="flex gap-2 border-b border-stone-200 px-3 py-2 text-xs font-medium text-stone-500 sm:gap-3 sm:px-4">
                <span className="flex-1">Player</span>
                <span>Total</span>
                <span className="w-20 pr-2 text-right sm:w-24 sm:pr-3">Round {roundNumber}</span>
              </div>

              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                modifiers={[({ transform }) => ({ ...transform, x: 0 })]}
                onDragEnd={handleDragEnd}
                accessibility={{
                  screenReaderInstructions: {
                    draggable: 'Press space to pick up a player, the arrow keys to move them, and space again to drop them. Press escape to cancel.'
                  },
                  announcements: {
                    onDragStart: ({ active }) => `Picked up ${nameOf(active.id)}.`,
                    onDragOver: ({ active, over }) => over ? `${nameOf(active.id)} is over ${positionOf(over.id)}.` : undefined,
                    onDragEnd: ({ active, over }) => over ? `${nameOf(active.id)} dropped in ${positionOf(over.id)}.` : undefined,
                    onDragCancel: ({ active }) => `${nameOf(active.id)} was put back.`
                  }
                }}
              >
                <SortableContext items={visiblePlayers} strategy={verticalListSortingStrategy}>
                  <ul
                    ref={listRef}
                    className="divide-y divide-stone-100 [&>li:last-child]:rounded-b-xl"
                    onFocus={(e) => {
                      if (e.target.matches('[data-score-input]')) {
                        setHeldOrder(prev => prev ?? sortedPlayers.map(p => p.id));
                      }
                    }}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget)) setHeldOrder(null);
                    }}
                  >
                    {visiblePlayers.map((player, i) => (
                      <PlayerRow
                        key={player.id}
                        player={player}
                        total={totals[player.id]}
                        score={currentRound[player.id]}
                        roundNumber={roundNumber}
                        place={placeOf(player.id)}
                        isLast={i === visiblePlayers.length - 1}
                        canDrag={sortBy === 'custom' && players.length > 1}
                        onScoreChange={(score) => setScore(player.id, score)}
                        onScoreEnter={focusNextScore}
                        onEdit={() => setEditingPlayerId(player.id)}
                      />
                    ))}
                  </ul>
                </SortableContext>
              </DndContext>
            </div>
          </>
        )}

        {/* Always the same element, so the field stays open going from no players to one */}
        <div className={`flex flex-wrap items-center gap-3 ${players.length === 0 ? 'justify-center' : 'justify-between'}`}>
          <AddPlayer startOpen={players.length === 0} onAdd={addPlayer} />
          {players.length > 0 && (
            isLatestRound ? (
              <Button className="ml-auto" disabled={isRoundEmpty(currentRound)} onClick={startNextRound}>
                Start round {roundNumber + 1}
              </Button>
            ) : (
              <Button variant="secondary" className="ml-auto" onClick={() => goToRound(rounds.length - 1)}>
                Back to round {rounds.length}
              </Button>
            )
          )}
        </div>

        {players.length > 0 && rounds.length > 1 && (
          <div className="space-y-2">
            <Button
              variant="ghost"
              className="-ml-3 !px-3"
              aria-expanded={showAllRounds}
              onClick={() => setShowAllRounds(!showAllRounds)}
            >
              All rounds
              <ChevronDown size={16} className={`ml-1.5 transition-transform ${showAllRounds ? 'rotate-180' : ''}`} />
            </Button>
            {showAllRounds && (
              <RoundsTable
                players={visiblePlayers}
                rounds={rounds}
                totals={totals}
                activeRoundIndex={activeRoundIndex}
                onSelectRound={goToRound}
              />
            )}
          </div>
        )}
      </main>

      <footer className="py-6 text-center text-sm text-stone-400">
        <a
          href="https://github.com/jet612/scorecard"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 transition-colors hover:text-stone-600"
        >
          <Github size={16} />
          <span>View on GitHub</span>
        </a>
      </footer>

      {editingPlayer && (
        <EditPlayerDialog
          player={editingPlayer}
          onRename={(name) => renamePlayer(editingPlayer.id, name)}
          onRemove={() => removePlayer(editingPlayer.id)}
          onClose={() => setEditingPlayerId(null)}
        />
      )}
      {isNewGameOpen && <NewGameDialog onStart={startNewGame} onClose={() => setIsNewGameOpen(false)} />}
    </div>
  );
}
