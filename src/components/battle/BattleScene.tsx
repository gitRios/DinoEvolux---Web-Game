import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../state/gameStore';
import { getSpecies } from '../../data/species';
import { getMove } from '../../data/moves';
import { TYPE_COLORS } from '../../utils/typeChart';
import { spriteSizeClass } from '../../utils/spriteSize';
import type { DinoInstance } from '../../data/types';

const EVENT_DELAY_MS = 750;

export function BattleScene() {
  const battle = useGameStore((s) => s.battle);
  const party = useGameStore((s) => s.party);
  const advanceBattleEvent = useGameStore((s) => s.advanceBattleEvent);
  const playerSubmitMove = useGameStore((s) => s.playerSubmitMove);
  const switchDinoInBattle = useGameStore((s) => s.switchDinoInBattle);
  const endBattle = useGameStore((s) => s.endBattle);
  const setScreen = useGameStore((s) => s.setScreen);
  const logEndRef = useRef<HTMLDivElement>(null);
  const [showSwitch, setShowSwitch] = useState(false);

  useEffect(() => {
    if (!battle) return;
    if (battle.fase !== 'animating') return;
    if (battle.eventos.length === 0) return;
    const t = setTimeout(() => advanceBattleEvent(), EVENT_DELAY_MS);
    return () => clearTimeout(t);
  }, [battle, advanceBattleEvent]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [battle?.log.length]);

  if (!battle) {
    return (
      <div className="flex flex-col items-center gap-4 p-8">
        <p className="text-stone-400">Nenhuma batalha em andamento.</p>
        <button
          onClick={() => setScreen('menu')}
          className="bg-stone-700 hover:bg-stone-600 px-4 py-2 rounded"
        >
          Voltar ao menu
        </button>
      </div>
    );
  }

  const { playerDino, enemyDino, displayPlayerHp, displayEnemyHp, log, fase, vencedor } =
    battle;
  const podeAgir = fase === 'choosing';
  const trocaveis = party.filter(
    (d) => d.uid !== playerDino.uid && d.hpAtual > 0,
  );
  const podeTrocar = podeAgir && trocaveis.length > 0;

  return (
    <div className="flex flex-col items-center gap-4 p-6 max-w-2xl mx-auto">
      <DinoCard dino={enemyDino} displayHp={displayEnemyHp} side="enemy" />

      <div className="w-full h-32 bg-stone-900 border border-stone-700 rounded p-3 overflow-y-auto text-sm text-stone-200">
        {log.map((l, i) => (
          <div key={i} className="leading-tight">
            {l}
          </div>
        ))}
        <div ref={logEndRef} />
      </div>

      <DinoCard dino={playerDino} displayHp={displayPlayerHp} side="player" />

      <div className="grid grid-cols-2 gap-2 w-full">
        {playerDino.moveIds.map((mid) => {
          const m = getMove(mid);
          return (
            <button
              key={mid}
              disabled={!podeAgir}
              onClick={() => playerSubmitMove(mid)}
              className="flex flex-col items-start p-2 rounded border border-stone-700 bg-stone-800 hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-left"
            >
              <span className="text-amber-200 font-semibold">{m.nome}</span>
              <span className="text-xs text-stone-400">
                Poder {m.poder} · Prec {m.precisao}
              </span>
              <span
                className={`text-xs text-white px-1.5 py-0.5 rounded mt-1 ${TYPE_COLORS[m.tipo]}`}
              >
                {m.tipo}
              </span>
            </button>
          );
        })}
      </div>

      {party.length > 1 && (
        <button
          disabled={!podeTrocar}
          onClick={() => setShowSwitch(true)}
          className="w-full bg-sky-800 hover:bg-sky-700 disabled:bg-stone-700 disabled:text-stone-500 text-white py-2 rounded text-sm"
        >
          Trocar dino (consome turno)
        </button>
      )}

      {showSwitch && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setShowSwitch(false)}
        >
          <div
            className="bg-stone-900 border border-sky-700 rounded-lg p-4 w-full max-w-sm flex flex-col gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-sky-300">Escolha um dino</h3>
            {trocaveis.length === 0 && (
              <p className="text-stone-500 text-sm">Sem dinos disponíveis.</p>
            )}
            {trocaveis.map((d) => {
              const sp = getSpecies(d.speciesId);
              return (
                <button
                  key={d.uid}
                  onClick={() => {
                    if (switchDinoInBattle(d.uid)) setShowSwitch(false);
                  }}
                  className="flex items-center gap-3 px-3 py-2 rounded bg-stone-800 hover:bg-stone-700 text-left"
                >
                  <span className={spriteSizeClass(sp.estagio, 'md')}>{sp.spriteIdle}</span>
                  <div className="flex-1">
                    <div className="text-stone-200 text-sm">
                      {d.apelido ?? sp.nome} · Nv {d.nivel}
                    </div>
                    <div className="text-xs text-stone-500">
                      HP {d.hpAtual}/{d.stats.hp}
                    </div>
                  </div>
                </button>
              );
            })}
            <button
              onClick={() => setShowSwitch(false)}
              className="text-xs text-stone-400 hover:text-stone-200 mt-2"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {fase === 'ended' && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center">
          <div className="bg-stone-900 border border-amber-700 rounded-lg p-6 flex flex-col items-center gap-3 max-w-sm">
            <h3 className="text-2xl text-amber-300">
              {vencedor === 'player' ? 'Vitória!' : 'Derrota'}
            </h3>
            {vencedor === 'player' && (
              <p className="text-stone-200">
                +{battle.recompensaXp} XP · +{battle.recompensaDna} DNA
              </p>
            )}
            <button
              onClick={() => {
                const destino = battle.origem === 'map' ? 'map' : 'menu';
                endBattle();
                setScreen(destino);
              }}
              className="bg-amber-700 hover:bg-amber-600 text-white px-4 py-2 rounded mt-2"
            >
              {battle.origem === 'map' ? 'Voltar ao mapa' : 'Voltar ao menu'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function DinoCard({
  dino,
  displayHp,
  side,
}: {
  dino: DinoInstance;
  displayHp: number;
  side: 'player' | 'enemy';
}) {
  const sp = getSpecies(dino.speciesId);
  const hpPct = Math.max(0, Math.min(100, (displayHp / dino.stats.hp) * 100));
  const hpColor =
    hpPct > 50 ? 'bg-green-600' : hpPct > 20 ? 'bg-yellow-500' : 'bg-red-600';
  return (
    <div
      className={`w-full flex items-center gap-3 p-3 border rounded ${
        side === 'player'
          ? 'border-amber-700 bg-stone-900'
          : 'border-red-900 bg-stone-900'
      }`}
    >
      <div className={spriteSizeClass(sp.estagio, 'lg')}>{sp.spriteIdle}</div>
      <div className="flex-1">
        <div className="flex items-baseline justify-between">
          <span className="text-amber-200 font-semibold">
            {dino.apelido ?? sp.nome}
          </span>
          <span className="text-xs text-stone-400">Nv {dino.nivel}</span>
        </div>
        <div className="w-full h-2 bg-stone-800 rounded overflow-hidden mt-1">
          <div
            className={`h-full ${hpColor} transition-all duration-500`}
            style={{ width: `${hpPct}%` }}
          />
        </div>
        <div className="flex justify-between mt-1 text-xs text-stone-400">
          <span>
            HP {Math.max(0, displayHp)}/{dino.stats.hp}
          </span>
          {dino.status && (
            <span className="text-purple-300 capitalize">{dino.status.effect}</span>
          )}
        </div>
      </div>
    </div>
  );
}
