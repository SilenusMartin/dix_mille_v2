import React, {useEffect, useRef, useState} from 'react';
import {hasColumnScoredNonZero, useGameState} from '../models/gameState';

interface AddPointsDialogProps {
  columnIndex: number;
  onAdvanceColumn: (nextColumnIndex: number) => void;
  onClose: () => void;
}

export function AddPointsDialog({
  columnIndex,
  onAdvanceColumn,
  onClose,
}: AddPointsDialogProps) {
  const {columns, addPoints} = useGameState();
  const [rawValue, setRawValue] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const col = columns[columnIndex];
  const playerNames = col
    ? col.players
        .map((p) => p.name.trim())
        .filter(Boolean)
        .join(' • ')
    : '';

  useEffect(() => {
    setRawValue('');
    setErrorText(null);
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 20);
    return () => window.clearTimeout(timer);
  }, [columnIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!col) return null;

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorText(null);

    const valStr = rawValue.trim();
    if (valStr.length === 0) return;

    if (!/^-?\d+$/.test(valStr)) {
      setErrorText('Veuillez saisir un nombre valide');
      return;
    }

    const parsed = Number.parseInt(valStr, 10);
    if (!Number.isSafeInteger(parsed)) {
      setErrorText('Veuillez saisir un nombre valide');
      return;
    }

    if (parsed % 5 !== 0) {
      setErrorText('Seuls les multiples de 5 sont autorisés');
      return;
    }

    if (!hasColumnScoredNonZero(col) && parsed !== 0 && parsed < 1000) {
      setErrorText("Le premier score (autre que 0) doit être d'au moins 1 000");
      return;
    }

    const result = addPoints(columnIndex, parsed);
    if (!result.added) return;

    if (result.gameOver) {
      onClose();
    } else {
      onAdvanceColumn((columnIndex + 1) % columns.length);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-points-dialog-title"
    >
      <div
        className="w-full max-w-[320px] rounded-[28px] bg-[#ece6f0] p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="add-points-dialog-title"
          className="text-[22px] font-normal text-[#1d1b20]"
        >
          Ajouter des points
        </h2>
        <p className="mt-1 mb-4 text-sm font-medium text-[#1976d2]">
          Équipe {columnIndex + 1}
          {playerNames ? ` — ${playerNames}` : ''}
        </p>

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label
              htmlFor="points-input"
              className={`block text-xs font-medium ${
                errorText ? 'text-[#b3261e]' : 'text-[#49454f]'
              }`}
            >
              Valeur à ajouter
            </label>
            <input
              ref={inputRef}
              id="points-input"
              type="text"
              inputMode="numeric"
              pattern="-?[0-9]*"
              value={rawValue}
              onChange={(e) => {
                setRawValue(e.target.value);
                if (errorText) setErrorText(null);
              }}
              className={`mt-1 w-full border-b-2 bg-transparent py-1.5 text-base text-[#1d1b20] outline-none ${
                errorText ? 'border-[#b3261e]' : 'border-[#1976d2]'
              }`}
              autoComplete="off"
            />
            {errorText && (
              <p className="mt-1.5 text-xs text-[#b3261e]" role="alert">
                {errorText}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-4 py-2 text-sm font-medium text-[#1976d2] hover:bg-blue-50 active:bg-blue-100 cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#fef7ff] px-5 py-2 text-sm font-medium text-[#1976d2] shadow-sm hover:bg-blue-50 active:bg-blue-100 cursor-pointer"
            >
              OK
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
