import {MinusCircle, Plus, PlusCircle, Undo2} from 'lucide-react';
import React, {useEffect, useRef} from 'react';
import {getMissingScore, useGameState} from '../models/gameState';

interface ScoreColumnWidgetProps {
  columnIndex: number;
  onOpenAddPoints: (columnIndex: number) => void;
}

export function ScoreColumnWidget({
  columnIndex,
  onOpenAddPoints,
}: ScoreColumnWidgetProps) {
  const {
    columns,
    targetScore,
    boundary1,
    boundary2,
    isGameOver,
    hasGameStarted,
    canStartGame,
    newlyAddedPlayerId,
    clearNewlyAddedPlayerId,
    removeColumn,
    addPlayer,
    removePlayer,
    updatePlayerName,
    undoLastPoint,
  } = useGameState();

  const col = columns[columnIndex];
  const playerInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    if (!newlyAddedPlayerId) return;
    const targetInput = playerInputRefs.current[newlyAddedPlayerId];
    if (targetInput) {
      targetInput.focus();
      clearNewlyAddedPlayerId();
    }
  }, [newlyAddedPlayerId, clearNewlyAddedPlayerId]);

  if (!col) return null;

  const missingScore = getMissingScore(col, targetScore);
  const canAddPoints = !isGameOver && canStartGame;
  const displayedHistory = col.history.slice(-5);

  let totalBgClass = 'bg-white';
  let totalBorderClass = 'border-t-[3px] border-b-[3px] border-gray-400';

  if (col.totalScore === targetScore) {
    totalBgClass = 'bg-[#4caf50]';
    totalBorderClass = 'border-t-[3px] border-b-[3px] border-gray-400';
  } else if (col.totalScore >= boundary2) {
    totalBgClass = 'bg-[#fff9c4]';
    totalBorderClass = 'border-t-[4px] border-b-[4px] border-[#ffa000]';
  } else if (col.totalScore >= boundary1) {
    totalBgClass = 'bg-white';
    totalBorderClass = 'border-t-[4px] border-b-[4px] border-[#ffa000]';
  }

  return (
    <div className="w-[250px] shrink-0 mr-4 bg-white border border-gray-400 rounded-[8px] overflow-hidden flex flex-col">
      {/* Column Header */}
      <div className="bg-[#bbdefb] px-2 py-2 flex items-center justify-between">
        <span className="font-bold text-[14px] text-[#1d1b20]">
          Équipe {columnIndex + 1} ({col.wins}/{col.matchesPlayed})
        </span>
        {columnIndex >= 2 && !hasGameStarted && (
          <button
            type="button"
            onClick={() => removeColumn(columnIndex)}
            title="Supprimer"
            aria-label={`Supprimer Équipe ${columnIndex + 1}`}
            className="text-red-600 hover:text-red-700 p-0.5 rounded-full cursor-pointer"
          >
            <MinusCircle className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="h-[1px] bg-gray-300" />

      {/* Players List */}
      <div className="flex flex-col">
        {col.players.map((player, playerIndex) => (
          <div key={player.id} className="p-1 flex items-center">
            <div className="flex-1 min-w-0 px-1">
              {!hasGameStarted && (
                <label
                  htmlFor={`player-${player.id}`}
                  className="block text-[11px] text-gray-600 leading-tight"
                >
                  {playerIndex === 0 ? 'Joueur' : 'Joueur supplémentaire'}
                </label>
              )}
              <input
                ref={(el) => {
                  playerInputRefs.current[player.id] = el;
                }}
                id={`player-${player.id}`}
                type="text"
                value={player.name}
                disabled={hasGameStarted}
                onChange={(e) =>
                  updatePlayerName(columnIndex, playerIndex, e.target.value)
                }
                aria-label={playerIndex === 0 ? 'Joueur' : 'Joueur supplémentaire'}
                className={`w-full border-b bg-transparent py-1.5 text-sm font-bold outline-none transition-colors ${
                  hasGameStarted
                    ? 'border-gray-300 text-gray-500 cursor-not-allowed'
                    : 'border-gray-500 text-[#1d1b20] focus:border-[#1976d2]'
                }`}
              />
            </div>

            {playerIndex > 0 && !hasGameStarted && (
              <button
                type="button"
                onClick={() => removePlayer(columnIndex, playerIndex)}
                aria-label="Supprimer joueur"
                className="pl-1 text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                <MinusCircle className="w-5 h-5 fill-gray-500 text-white" />
              </button>
            )}
          </div>
        ))}

        {!hasGameStarted && (
          <button
            type="button"
            onClick={() => addPlayer(columnIndex)}
            className="mx-auto my-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-[#1976d2] hover:bg-blue-50 active:bg-blue-100 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 fill-[#1976d2] text-white" />
            <span>Ajouter joueur</span>
          </button>
        )}
      </div>

      <div className="h-[1px] bg-gray-300" />

      {/* Historique (5 derniers coups sur 3 colonnes) */}
      <div className="px-3 py-2 border-b border-gray-300">
        <div className="flex items-center justify-between">
          <span className="font-medium text-sm text-[#1d1b20]">
            {col.pointCount} coups
          </span>
          {displayedHistory.length === 0 && (
            <span className="text-[16px] text-[#1d1b20]">-</span>
          )}
        </div>

        {displayedHistory.length > 0 && (
          <div className="mt-1.5 grid grid-cols-[44px_1fr_1fr] gap-x-2 text-right tabular-nums">
            <span className="text-[11px] font-medium text-gray-500 text-left pb-0.5 border-b border-gray-200">
              Coup
            </span>
            <span className="text-[11px] font-medium text-gray-500 pb-0.5 border-b border-gray-200">
              Points
            </span>
            <span className="text-[11px] font-medium text-gray-500 pb-0.5 border-b border-gray-200">
              Total
            </span>
            {displayedHistory.map((entry) => (
              <React.Fragment key={entry.turnNumber}>
                <span className="text-[14px] text-gray-600 text-left py-0.5">
                  {entry.turnNumber}
                </span>
                <span className="text-[14px] text-[#1d1b20] py-0.5">
                  {entry.points}
                </span>
                <span className="text-[14px] font-medium text-[#1d1b20] py-0.5">
                  {entry.totalAfter}
                </span>
              </React.Fragment>
            ))}
          </div>
        )}
      </div>

      {/* Dynamic Total */}
      <div
        className={`px-3 py-3 flex justify-between items-center ${totalBgClass} ${totalBorderClass}`}
      >
        <span className="text-[18px] font-bold text-[#1d1b20]">Total</span>
        <span className="text-[22px] font-bold tabular-nums text-[#1d1b20]">
          {col.totalScore}
        </span>
      </div>

      {/* Manquant */}
      <div className="px-3 py-2 border-b border-gray-300 flex justify-between items-start gap-2">
        <span className="font-medium text-sm text-[#1d1b20]">Manquant</span>
        <span className="text-[16px] text-right tabular-nums text-[#1d1b20]">
          {missingScore}
        </span>
      </div>

      {/* Action Buttons */}
      <div className="p-2 flex flex-col items-stretch">
        <button
          type="button"
          disabled={!canAddPoints}
          onClick={() => onOpenAddPoints(columnIndex)}
          className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium shadow-sm transition-colors ${
            !canAddPoints
              ? 'bg-gray-200 text-gray-400 shadow-none cursor-not-allowed'
              : 'bg-[#f7f2fa] text-[#1976d2] hover:bg-[#ede7f6] active:bg-[#e3dbf0] cursor-pointer'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter points</span>
        </button>

        {col.history.length > 0 && (
          <button
            type="button"
            disabled={isGameOver}
            onClick={() => undoLastPoint(columnIndex)}
            className={`mt-2 inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium shadow-sm transition-colors ${
              isGameOver
                ? 'bg-gray-200 text-gray-400 shadow-none cursor-not-allowed'
                : 'bg-gray-200 text-[#1976d2] hover:bg-gray-300 active:bg-gray-400/50 cursor-pointer'
            }`}
          >
            <Undo2 className="w-4 h-4" />
            <span>Annuler (UNDO)</span>
          </button>
        )}
      </div>
    </div>
  );
}
