export interface Player {
  id: string;
  name: string;
}

// A round is a map of player IDs to their score for that round.
// A missing entry means no score has been entered yet.
export interface RoundScores {
  [playerId: string]: number;
}

export type WinCondition = 'high' | 'low';

// 'custom' is the order of the players array itself, which dragging rearranges.
export type SortOption = 'custom' | 'scoreDesc' | 'scoreAsc' | 'nameAsc';
