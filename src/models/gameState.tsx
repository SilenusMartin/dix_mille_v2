import React, {createContext, useCallback, useContext, useMemo, useState} from 'react';

export interface PlayerEntry {
  id: string;
  name: string;
}

export interface ScoreHistoryEntry {
  turnNumber: number;
  points: number;
  totalAfter: number;
}

export interface ScoreColumn {
  id: string;
  players: PlayerEntry[];
  history: ScoreHistoryEntry[];
  pointCount: number;
  totalScore: number;
  wins: number;
  matchesPlayed: number;
}

let nextIdCounter = 1;
function createId(prefix: string): string {
  nextIdCounter += 1;
  return `${prefix}_${nextIdCounter}`;
}

function createEmptyColumn(): ScoreColumn {
  return {
    id: createId('col'),
    players: [{id: createId('player'), name: ''}],
    history: [],
    pointCount: 0,
    totalScore: 0,
    wins: 0,
    matchesPlayed: 0,
  };
}

export function getMissingScore(column: ScoreColumn, targetScore: number): number {
  return targetScore - column.totalScore;
}

export function hasColumnScoredNonZero(column: ScoreColumn): boolean {
  return column.history.some((entry) => entry.points !== 0);
}

function computeDynamicBounds(columns: ScoreColumn[]): {
  targetScore: number;
  boundary1: number;
  boundary2: number;
} {
  const moreThanOne = columns.some((c) => c.players.length > 1);
  if (moreThanOne) {
    return {targetScore: 20000, boundary1: 6000, boundary2: 18000};
  }
  return {targetScore: 10000, boundary1: 3000, boundary2: 9000};
}

export interface AddPointsResult {
  added: boolean;
  gameOver: boolean;
}

interface GameContextValue {
  targetScore: number;
  boundary1: number;
  boundary2: number;
  columns: ScoreColumn[];
  isGameOver: boolean;
  hasGameStarted: boolean;
  areAllPlayersSet: boolean;
  areSameNumberOfPlayers: boolean;
  isBoundsOrderCorrect: boolean;
  canStartGame: boolean;
  newlyAddedPlayerId: string | null;
  clearNewlyAddedPlayerId: () => void;
  resetGame: () => void;
  newTournament: () => void;
  resetApp: () => void;
  updateTargetScore: (val: number) => void;
  updateBoundary1: (val: number) => void;
  updateBoundary2: (val: number) => void;
  addColumn: () => void;
  removeColumn: (index: number) => void;
  addPlayer: (columnIndex: number) => void;
  removePlayer: (columnIndex: number, playerIndex: number) => void;
  updatePlayerName: (columnIndex: number, playerIndex: number, newName: string) => void;
  addPoints: (columnIndex: number, points: number) => AddPointsResult;
  undoLastPoint: (columnIndex: number) => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameStateProvider({children}: {children: React.ReactNode}) {
  const [targetScore, setTargetScore] = useState<number>(10000);
  const [boundary1, setBoundary1] = useState<number>(3000);
  const [boundary2, setBoundary2] = useState<number>(9000);
  const [columns, setColumns] = useState<ScoreColumn[]>(() => [
    createEmptyColumn(),
    createEmptyColumn(),
  ]);
  const [newlyAddedPlayerId, setNewlyAddedPlayerId] = useState<string | null>(null);

  const isGameOver = useMemo(
    () => columns.some((c) => c.totalScore === targetScore),
    [columns, targetScore],
  );

  const hasGameStarted = useMemo(
    () => columns.some((c) => c.history.length > 0),
    [columns],
  );

  const areAllPlayersSet = useMemo(
    () =>
      columns.every(
        (c) =>
          c.players.length > 0 && c.players.every((p) => p.name.trim().length > 0),
      ),
    [columns],
  );

  const areSameNumberOfPlayers = useMemo(() => {
    if (columns.length === 0) return true;
    const count = columns[0].players.length;
    return columns.every((c) => c.players.length === count);
  }, [columns]);

  const isBoundsOrderCorrect = useMemo(
    () => targetScore > boundary2 && boundary2 > boundary1,
    [targetScore, boundary1, boundary2],
  );

  const canStartGame = useMemo(
    () => areAllPlayersSet && areSameNumberOfPlayers && isBoundsOrderCorrect,
    [areAllPlayersSet, areSameNumberOfPlayers, isBoundsOrderCorrect],
  );

  const clearNewlyAddedPlayerId = useCallback(() => {
    setNewlyAddedPlayerId(null);
  }, []);

  const applyBoundsFromColumns = useCallback((nextColumns: ScoreColumn[]) => {
    const bounds = computeDynamicBounds(nextColumns);
    setTargetScore(bounds.targetScore);
    setBoundary1(bounds.boundary1);
    setBoundary2(bounds.boundary2);
  }, []);

  const resetGame = useCallback(() => {
    setColumns((prev) =>
      prev.map((col) => ({
        ...col,
        history: [],
        pointCount: 0,
        totalScore: 0,
      })),
    );
  }, []);

  const newTournament = useCallback(() => {
    setColumns((prev) =>
      prev.map((col) => ({
        ...col,
        wins: 0,
        matchesPlayed: 0,
        history: [],
        pointCount: 0,
        totalScore: 0,
      })),
    );
  }, []);

  const resetApp = useCallback(() => {
    const freshColumns = [createEmptyColumn(), createEmptyColumn()];
    setColumns(freshColumns);
    applyBoundsFromColumns(freshColumns);
  }, [applyBoundsFromColumns]);

  const updateTargetScore = useCallback((val: number) => {
    setTargetScore(val);
  }, []);

  const updateBoundary1 = useCallback((val: number) => {
    setBoundary1(val);
  }, []);

  const updateBoundary2 = useCallback((val: number) => {
    setBoundary2(val);
  }, []);

  const addColumn = useCallback(() => {
    setColumns((prev) => {
      const next = [...prev, createEmptyColumn()];
      applyBoundsFromColumns(next);
      return next;
    });
  }, [applyBoundsFromColumns]);

  const removeColumn = useCallback(
    (index: number) => {
      setColumns((prev) => {
        if (index >= 2 && index < prev.length) {
          const next = prev.filter((_, idx) => idx !== index);
          applyBoundsFromColumns(next);
          return next;
        }
        return prev;
      });
    },
    [applyBoundsFromColumns],
  );

  const addPlayer = useCallback(
    (columnIndex: number) => {
      const playerId = createId('player');
      setNewlyAddedPlayerId(playerId);
      setColumns((prev) => {
        if (columnIndex < 0 || columnIndex >= prev.length) return prev;
        const next = prev.map((col, idx) =>
          idx === columnIndex
            ? {...col, players: [...col.players, {id: playerId, name: ''}]}
            : col,
        );
        applyBoundsFromColumns(next);
        return next;
      });
    },
    [applyBoundsFromColumns],
  );

  const removePlayer = useCallback(
    (columnIndex: number, playerIndex: number) => {
      setColumns((prev) => {
        if (columnIndex < 0 || columnIndex >= prev.length) return prev;
        const targetCol = prev[columnIndex];
        if (playerIndex <= 0 || playerIndex >= targetCol.players.length) return prev;
        const next = prev.map((col, idx) =>
          idx === columnIndex
            ? {...col, players: col.players.filter((_, pIdx) => pIdx !== playerIndex)}
            : col,
        );
        applyBoundsFromColumns(next);
        return next;
      });
    },
    [applyBoundsFromColumns],
  );

  const updatePlayerName = useCallback(
    (columnIndex: number, playerIndex: number, newName: string) => {
      setColumns((prev) => {
        if (columnIndex < 0 || columnIndex >= prev.length) return prev;
        const targetCol = prev[columnIndex];
        if (playerIndex < 0 || playerIndex >= targetCol.players.length) return prev;
        return prev.map((col, idx) =>
          idx === columnIndex
            ? {
                ...col,
                players: col.players.map((p, pIdx) =>
                  pIdx === playerIndex ? {...p, name: newName} : p,
                ),
              }
            : col,
        );
      });
    },
    [],
  );

  const addPoints = useCallback(
    (columnIndex: number, points: number): AddPointsResult => {
      if (isGameOver) {
        return {added: false, gameOver: true};
      }
      const targetCol = columns[columnIndex];
      if (!targetCol) {
        return {added: false, gameOver: false};
      }
      if (!hasColumnScoredNonZero(targetCol) && points !== 0 && points < 1000) {
        return {added: false, gameOver: false};
      }

      const nextTotalScore =
        targetCol.totalScore + points > targetScore
          ? targetCol.totalScore - points
          : targetCol.totalScore + points;
      const didWin = nextTotalScore === targetScore;

      setColumns((prev) => {
        if (prev.some((c) => c.totalScore === targetScore)) return prev;
        if (columnIndex < 0 || columnIndex >= prev.length) return prev;

        let winningColumnIndex: number | null = null;

        const updated = prev.map((col, idx) => {
          if (idx !== columnIndex) return col;
          const computedTotal =
            col.totalScore + points > targetScore
              ? col.totalScore - points
              : col.totalScore + points;

          if (computedTotal === targetScore) {
            winningColumnIndex = idx;
          }

          const nextHistory: ScoreHistoryEntry[] = [
            ...col.history,
            {
              turnNumber: col.history.length + 1,
              points,
              totalAfter: computedTotal,
            },
          ];

          return {
            ...col,
            history: nextHistory,
            pointCount: nextHistory.length,
            totalScore: computedTotal,
          };
        });

        if (winningColumnIndex !== null) {
          return updated.map((col, idx) => ({
            ...col,
            matchesPlayed: col.matchesPlayed + 1,
            wins: idx === winningColumnIndex ? col.wins + 1 : col.wins,
          }));
        }

        return updated;
      });

      return {added: true, gameOver: didWin};
    },
    [columns, isGameOver, targetScore],
  );

  const undoLastPoint = useCallback((columnIndex: number) => {
    setColumns((prev) => {
      if (columnIndex < 0 || columnIndex >= prev.length) return prev;
      const targetCol = prev[columnIndex];
      if (targetCol.history.length === 0) {
        return prev;
      }

      return prev.map((col, idx) => {
        if (idx !== columnIndex) return col;
        const nextHistory = col.history.slice(0, -1);
        const restoredTotal =
          nextHistory.length > 0
            ? nextHistory[nextHistory.length - 1].totalAfter
            : 0;

        return {
          ...col,
          history: nextHistory,
          totalScore: restoredTotal,
          pointCount: nextHistory.length,
        };
      });
    });
  }, []);

  const value = useMemo<GameContextValue>(
    () => ({
      targetScore,
      boundary1,
      boundary2,
      columns,
      isGameOver,
      hasGameStarted,
      areAllPlayersSet,
      areSameNumberOfPlayers,
      isBoundsOrderCorrect,
      canStartGame,
      newlyAddedPlayerId,
      clearNewlyAddedPlayerId,
      resetGame,
      newTournament,
      resetApp,
      updateTargetScore,
      updateBoundary1,
      updateBoundary2,
      addColumn,
      removeColumn,
      addPlayer,
      removePlayer,
      updatePlayerName,
      addPoints,
      undoLastPoint,
    }),
    [
      targetScore,
      boundary1,
      boundary2,
      columns,
      isGameOver,
      hasGameStarted,
      areAllPlayersSet,
      areSameNumberOfPlayers,
      isBoundsOrderCorrect,
      canStartGame,
      newlyAddedPlayerId,
      clearNewlyAddedPlayerId,
      resetGame,
      newTournament,
      resetApp,
      updateTargetScore,
      updateBoundary1,
      updateBoundary2,
      addColumn,
      removeColumn,
      addPlayer,
      removePlayer,
      updatePlayerName,
      addPoints,
      undoLastPoint,
    ],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGameState(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGameState must be used within GameStateProvider');
  }
  return ctx;
}
