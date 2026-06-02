import { useGameStore } from '../../state/gameStore';
import { getSpecies } from '../../data/species';
import { spriteSizeClass } from '../../utils/spriteSize';

export function PartyScreen() {
  const { party, setScreen } = useGameStore();

  return (
    <div className="flex flex-col items-center gap-4 p-8">
      <h2 className="text-2xl text-amber-300">Equipe</h2>
      {party.length === 0 ? (
        <p className="text-stone-400">Nenhum dinossauro na equipe ainda.</p>
      ) : (
        <ul className="text-stone-200 space-y-1">
          {party.map((d) => {
            const sp = getSpecies(d.speciesId);
            return (
              <li key={d.uid} className="flex items-center gap-2">
                <span className={spriteSizeClass(sp.estagio, 'sm')}>{sp.spriteIdle}</span>
                <span>
                  {d.apelido ? `${d.apelido} (${sp.nome})` : sp.nome} — Nv. {d.nivel}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <button
        onClick={() => setScreen('menu')}
        className="mt-6 text-sm text-stone-400 hover:text-stone-200"
      >
        ← Menu
      </button>
    </div>
  );
}
