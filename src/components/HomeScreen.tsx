import {Dices, Menu, PlusCircle, RotateCcw, RotateCw, Trophy} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {useGameState} from '../models/gameState';
import {AddPointsDialog} from './AddPointsDialog';
import {ScoreColumnWidget} from './ScoreColumnWidget';

interface NumberInputProps {
  id: string;
  label: string;
  value: number;
  enabled: boolean;
  bgClass?: string;
  borderClass: string;
  onChangeValue: (val: number) => void;
}

function NumberSettingInput({
  id,
  label,
  value,
  enabled,
  bgClass = 'bg-transparent',
  borderClass,
  onChangeValue,
}: NumberInputProps) {
  const [textValue, setTextValue] = useState(value.toString());

  useEffect(() => {
    setTextValue(value.toString());
  }, [value]);

  return (
    <div className="relative w-[150px]">
      <label
        htmlFor={id}
        className="absolute -top-2 left-2.5 px-1 text-xs text-gray-700 bg-[#fef7ff] rounded-sm pointer-events-none z-10"
      >
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        pattern="-?[0-9]*"
        value={textValue}
        disabled={!enabled}
        onChange={(e) => {
          const next = e.target.value;
          setTextValue(next);
          if (/^-?\d+$/.test(next.trim())) {
            const parsed = Number.parseInt(next.trim(), 10);
            if (Number.isSafeInteger(parsed)) {
              onChangeValue(parsed);
            }
          }
        }}
        onBlur={() => {
          if (!/^-?\d+$/.test(textValue.trim())) {
            setTextValue(value.toString());
          }
        }}
        className={`w-full rounded-[4px] px-3 py-2.5 text-sm outline-none transition-colors ${bgClass} ${borderClass} ${
          enabled ? 'text-[#1d1b20]' : 'text-gray-500 cursor-not-allowed'
        }`}
      />
    </div>
  );
}

export function HomeScreen() {
  const {
    targetScore,
    boundary1,
    boundary2,
    columns,
    hasGameStarted,
    resetGame,
    newTournament,
    resetApp,
    updateTargetScore,
    updateBoundary1,
    updateBoundary2,
    addColumn,
  } = useGameState();

  const [activeDialogColumn, setActiveDialogColumn] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-[#fef7ff]">
      <div className="h-[20px] shrink-0" />

      {/* TopBar */}
      <header className="px-4 pt-4 pb-3 flex items-center gap-2">
        <div className="flex-1 flex flex-wrap items-center gap-x-6 gap-y-3">
          {/* Titre */}
          <div className="flex items-center gap-2">
            <Dices className="w-7 h-7 text-[#2196f3] shrink-0" />
            <h1 className="text-[22px] font-black tracking-[1px] text-[#0d47a1] drop-shadow-[1px_1px_2px_rgba(0,0,0,0.1)]">
              Le 10000 à six dés
            </h1>
          </div>

          {/* Paramètres (Bornes) */}
          <div className="flex flex-wrap gap-x-4 gap-y-3">
            <NumberSettingInput
              id="setting-target"
              label="But:"
              value={targetScore}
              enabled={!hasGameStarted}
              bgClass="bg-[#a5d6a7]"
              borderClass="border border-gray-600"
              onChangeValue={updateTargetScore}
            />
            <NumberSettingInput
              id="setting-boundary-1"
              label="Borne 1:"
              value={boundary1}
              enabled={!hasGameStarted}
              borderClass="border-2 border-[#ffa000]"
              onChangeValue={updateBoundary1}
            />
            <NumberSettingInput
              id="setting-boundary-2"
              label="Borne 2:"
              value={boundary2}
              enabled={!hasGameStarted}
              bgClass="bg-[#fff9c4]"
              borderClass="border border-gray-600"
              onChangeValue={updateBoundary2}
            />
          </div>
        </div>

        {/* Bouton Menu */}
        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Menu"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="p-2 rounded-full text-[#1d1b20] hover:bg-black/5 active:bg-black/10 cursor-pointer"
          >
            <Menu className="w-7 h-7" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-1 w-52 rounded-lg bg-[#f3edf7] py-2 shadow-lg ring-1 ring-black/10 z-40"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  resetGame();
                  setMenuOpen(false);
                }}
                className="w-full px-4 py-2.5 flex items-center gap-2 text-sm text-[#1d1b20] hover:bg-black/5 cursor-pointer"
              >
                <RotateCw className="w-5 h-5 text-[#2196f3]" />
                <span>Nouvelle partie</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  newTournament();
                  setMenuOpen(false);
                }}
                className="w-full px-4 py-2.5 flex items-center gap-2 text-sm text-[#1d1b20] hover:bg-black/5 cursor-pointer"
              >
                <Trophy className="w-5 h-5 text-[#ffc107]" />
                <span>Nouveau tournoi</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  resetApp();
                  setMenuOpen(false);
                }}
                className="w-full px-4 py-2.5 flex items-center gap-2 text-sm text-[#1d1b20] hover:bg-black/5 cursor-pointer"
              >
                <RotateCcw className="w-5 h-5 text-[#f44336]" />
                <span>Reset complet</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="h-[1px] bg-gray-300" />

      {/* Columns & Add Team Button */}
      <main className="flex-1 flex items-start min-h-0">
        <div className="flex-1 overflow-x-auto p-2">
          <div className="flex items-start min-w-max">
            {columns.map((col, index) => (
              <div key={col.id} className="pr-2">
                <ScoreColumnWidget
                  columnIndex={index}
                  onOpenAddPoints={(idx) => setActiveDialogColumn(idx)}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="w-[60px] shrink-0 flex justify-center pt-4">
          <button
            type="button"
            disabled={hasGameStarted}
            onClick={addColumn}
            title="Ajouter une équipe"
            aria-label="Ajouter une équipe"
            className={
              hasGameStarted
                ? 'text-gray-400 cursor-not-allowed'
                : 'text-[#2196f3] hover:text-[#1976d2] active:scale-95 transition-transform cursor-pointer'
            }
          >
            <PlusCircle
              className={`w-10 h-10 text-white ${
                hasGameStarted ? 'fill-gray-400' : 'fill-[#2196f3]'
              }`}
            />
          </button>
        </div>
      </main>

      {activeDialogColumn !== null && (
        <AddPointsDialog
          columnIndex={activeDialogColumn}
          onAdvanceColumn={(nextIndex) => setActiveDialogColumn(nextIndex)}
          onClose={() => setActiveDialogColumn(null)}
        />
      )}
    </div>
  );
}
