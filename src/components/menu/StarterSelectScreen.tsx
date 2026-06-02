import { useGameStore } from '../../state/gameStore';
import { STARTERS, getSpecies } from '../../data/species';
import { getMove } from '../../data/moves';
import { createDinoInstance } from '../../data/dinoFactory';
import { spriteSizeClass } from '../../utils/spriteSize';

export function StarterSelectScreen() {
  const setScreen = useGameStore((s) => s.setScreen);
  const setParty = useGameStore((s) => s.setParty);

  const escolher = (speciesId: string) => {
    const dino = createDinoInstance(speciesId);
    setParty([dino]);
    setScreen('map');
  };

  return (
    <div className="flex flex-col items-center gap-6 p-8 w-full max-w-5xl">
      <h2 className="text-2xl text-amber-300">Escolha seu primeiro dinossauro</h2>
      <p className="text-stone-400 text-sm">Era Triássica — três linhagens iniciais</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full mt-4">
        {STARTERS.map((id) => {
          const sp = getSpecies(id);
          return (
            <div
              key={id}
              className="bg-stone-800 border border-stone-700 rounded-lg p-4 flex flex-col gap-3"
            >
              <div className={`text-center ${spriteSizeClass(sp.estagio, 'lg')}`}>{sp.spriteIdle}</div>
              <div className="text-center">
                <div className="text-amber-200 font-bold text-lg">{sp.nome}</div>
                <div className="text-xs text-stone-400">{sp.tipos.join(' / ')}</div>
              </div>

              <div className="text-xs text-stone-300 grid grid-cols-2 gap-x-3 gap-y-1">
                <span>HP: {sp.statsBase.hp}</span>
                <span>ATK: {sp.statsBase.atk}</span>
                <span>DEF: {sp.statsBase.def}</span>
                <span>SPD: {sp.statsBase.spd}</span>
                <span className="col-span-2">Instinto: {sp.statsBase.instinto}</span>
              </div>

              <div className="text-xs text-stone-400 border-t border-stone-700 pt-2">
                <div className="text-stone-300 mb-1">Golpes iniciais:</div>
                <ul className="space-y-1">
                  {sp.movesIniciais.map((mid) => {
                    const m = getMove(mid);
                    return (
                      <li key={mid}>
                        <span className="text-amber-200">{m.nome}</span>{' '}
                        <span className="text-stone-500">({m.tipo})</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <button
                onClick={() => escolher(id)}
                className="mt-auto bg-amber-700 hover:bg-amber-600 text-white py-2 rounded transition-colors"
              >
                Escolher
              </button>
            </div>
          );
        })}
      </div>

      <button
        onClick={() => setScreen('menu')}
        className="mt-4 text-sm text-stone-400 hover:text-stone-200"
      >
        ← Menu
      </button>
    </div>
  );
}
