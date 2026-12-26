import React from 'react';
import { Player, RoundScores } from '../types';

interface RoundsTableProps {
  players: Player[];
  rounds: RoundScores[];
  totals: { [playerId: string]: number };
  activeRoundIndex: number;
  onSelectRound: (index: number) => void;
}

export const RoundsTable: React.FC<RoundsTableProps> = ({ players, rounds, totals, activeRoundIndex, onSelectRound }) => (
  <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
    <table className="w-full text-sm tabular-nums">
      <thead>
        <tr className="border-b border-stone-200 text-stone-500">
          <th scope="col" className="sticky left-0 bg-white px-4 py-2 text-left font-medium">Round</th>
          {players.map(p => (
            <th key={p.id} scope="col" className="max-w-[7rem] truncate px-3 py-2 text-right font-medium" title={p.name}>
              {p.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rounds.map((round, i) => {
          const background = i === activeRoundIndex ? 'bg-primary-50' : 'bg-white';
          return (
            <tr key={i} className={`border-b border-stone-100 ${background}`}>
              <th scope="row" className={`sticky left-0 text-left font-medium ${background}`}>
                <button
                  type="button"
                  onClick={() => onSelectRound(i)}
                  aria-label={`Go to round ${i + 1}`}
                  aria-current={i === activeRoundIndex ? 'true' : undefined}
                  className="w-full px-4 py-2.5 text-left text-primary-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500"
                >
                  {i + 1}
                </button>
              </th>
              {players.map(p => (
                <td key={p.id} className="px-3 py-2 text-right text-stone-700">{round[p.id] ?? '–'}</td>
              ))}
            </tr>
          );
        })}
      </tbody>
      <tfoot>
        <tr className="font-bold text-stone-900">
          <th scope="row" className="sticky left-0 bg-white px-4 py-2.5 text-left">Total</th>
          {players.map(p => (
            <td key={p.id} className="px-3 py-2.5 text-right">{totals[p.id]}</td>
          ))}
        </tr>
      </tfoot>
    </table>
  </div>
);
