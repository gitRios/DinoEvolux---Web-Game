import { useGameStore } from '../../state/gameStore';
import { ERA_MAPS, ERA_ORDER } from '../../data/eraMaps';
import type { MapNode } from '../../data/types';

const NODE_ICONS: Record<MapNode['type'], string> = {
  battle: '⚔️',
  elite: '💀',
  rest: '🌿',
  boss: '👑',
};

const NODE_COLORS: Record<MapNode['type'], string> = {
  battle: 'border-stone-600',
  elite: 'border-purple-700',
  rest: 'border-emerald-700',
  boss: 'border-red-700',
};

export function EraMap() {
  const eraAtual = useGameStore((s) => s.eraAtual);
  const setEra = useGameStore((s) => s.setEra);
  const eraProgress = useGameStore((s) => s.eraProgress);
  const erasUnlocked = useGameStore((s) => s.erasUnlocked);
  const setScreen = useGameStore((s) => s.setScreen);
  const startNodeBattle = useGameStore((s) => s.startNodeBattle);
  const restAtNode = useGameStore((s) => s.restAtNode);

  const nodes = ERA_MAPS[eraAtual];
  const progress = eraProgress[eraAtual];
  const eraConcluida = progress >= nodes.length;

  function handleNode(idx: number, node: MapNode) {
    if (idx !== progress) return;
    if (node.type === 'rest') {
      restAtNode(eraAtual, idx);
      return;
    }
    if (startNodeBattle(eraAtual, idx)) setScreen('battle');
  }

  return (
    <div className="flex flex-col items-center gap-4 p-6 w-full max-w-2xl mx-auto">
      <h2 className="text-2xl text-amber-300 capitalize">Era: {eraAtual}</h2>

      <div className="flex gap-2 flex-wrap justify-center">
        {ERA_ORDER.map((e) => {
          const unlocked = erasUnlocked[e];
          const ativo = e === eraAtual;
          return (
            <button
              key={e}
              disabled={!unlocked}
              onClick={() => setEra(e)}
              className={`px-3 py-1 rounded text-xs capitalize border ${
                ativo
                  ? 'border-amber-500 bg-amber-900/50 text-amber-200'
                  : unlocked
                    ? 'border-stone-600 bg-stone-800 hover:bg-stone-700 text-stone-200'
                    : 'border-stone-800 bg-stone-900 text-stone-600 cursor-not-allowed'
              }`}
            >
              {e} {unlocked ? '' : '🔒'}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-2 w-full mt-2">
        {nodes.map((node, idx) => {
          const completo = idx < progress;
          const atual = idx === progress;
          const bloqueado = idx > progress;
          return (
            <button
              key={node.id}
              disabled={!atual}
              onClick={() => handleNode(idx, node)}
              className={`flex items-center gap-3 px-3 py-3 rounded border-2 transition-colors ${
                NODE_COLORS[node.type]
              } ${
                atual
                  ? 'bg-amber-900/40 hover:bg-amber-800/50'
                  : completo
                    ? 'bg-stone-900/50 opacity-60'
                    : 'bg-stone-900 opacity-40 cursor-not-allowed'
              }`}
            >
              <span className="text-2xl">{NODE_ICONS[node.type]}</span>
              <div className="flex-1 text-left">
                <div className="text-stone-200 text-sm">{node.rotulo}</div>
                <div className="text-xs text-stone-500 capitalize">
                  {node.type}
                  {node.type !== 'rest' && ` · Nv ${node.nivelInimigo}`}
                </div>
              </div>
              <span className="text-xs text-stone-400">
                {completo ? '✓' : bloqueado ? '🔒' : '▶'}
              </span>
            </button>
          );
        })}
      </div>

      {eraConcluida && (
        <p className="text-emerald-400 text-sm mt-2">
          Era completa! Selecione a próxima acima.
        </p>
      )}

      <button
        onClick={() => setScreen('menu')}
        className="mt-4 text-sm text-stone-400 hover:text-stone-200"
      >
        ← Menu
      </button>
    </div>
  );
}
