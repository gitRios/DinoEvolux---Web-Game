import { useState } from 'react';
import { useGameStore } from '../../state/gameStore';
import { getSpecies, getStage1Species } from '../../data/species';
import type { DinoInstance, Stats } from '../../data/types';
import {
  DNA_POR_PONTO,
  availableBranches,
  checkRequisitos,
  maxDnaPorStat,
} from '../../utils/evolution';
import { spriteSizeClass } from '../../utils/spriteSize';

const STAT_LABELS: Record<keyof Stats, string> = {
  hp: 'HP',
  atk: 'ATK',
  def: 'DEF',
  spd: 'SPD',
  instinto: 'INST',
};

const FILHOTE_CUSTO = 100;

export function EvolutionScreen() {
  const dna = useGameStore((s) => s.dna);
  const party = useGameStore((s) => s.party);
  const setScreen = useGameStore((s) => s.setScreen);
  const partyLimit = useGameStore((s) => s.partyLimit);
  const [selectedUid, setSelectedUid] = useState<string | null>(
    party[0]?.uid ?? null,
  );

  const selected = party.find((d) => d.uid === selectedUid) ?? party[0] ?? null;
  const limite = partyLimit();

  return (
    <div className="flex flex-col items-center gap-4 p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl text-amber-300">Laboratório de Evolução</h2>
      <p className="text-stone-400">
        DNA: {dna} · Equipe: {party.length}/{limite}
      </p>

      {party.length === 0 && (
        <p className="text-stone-500">Nenhum dino na equipe.</p>
      )}

      {party.length > 0 && (
        <div className="flex gap-2 flex-wrap justify-center">
          {party.map((d) => {
            const sp = getSpecies(d.speciesId);
            const ativo = d.uid === selected?.uid;
            return (
              <button
                key={d.uid}
                onClick={() => setSelectedUid(d.uid)}
                className={`px-3 py-2 rounded border ${
                  ativo
                    ? 'border-amber-500 bg-amber-900/50'
                    : 'border-stone-700 bg-stone-800 hover:bg-stone-700'
                }`}
              >
                <span className={`mr-2 ${spriteSizeClass(sp.estagio, 'sm')}`}>{sp.spriteIdle}</span>
                {d.apelido ?? sp.nome} · Nv {d.nivel}
              </button>
            );
          })}
        </div>
      )}

      {selected && <DinoPanel dino={selected} dna={dna} />}

      <Nursery dna={dna} podeAdicionar={party.length < limite} />

      <button
        onClick={() => setScreen('menu')}
        className="mt-4 text-sm text-stone-400 hover:text-stone-200"
      >
        ← Menu
      </button>
    </div>
  );
}

function DinoPanel({ dino, dna }: { dino: DinoInstance; dna: number }) {
  const sp = getSpecies(dino.speciesId);
  const spendDna = useGameStore((s) => s.spendDna);
  const evolveDino = useGameStore((s) => s.evolveDino);
  const ramos = availableBranches(dino);
  const cap = maxDnaPorStat(dino);

  return (
    <div className="w-full border border-stone-700 rounded-lg p-4 bg-stone-900 flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className={spriteSizeClass(sp.estagio, 'lg')}>{sp.spriteIdle}</span>
        <div>
          <div className="text-amber-200 font-semibold">{dino.apelido ?? sp.nome}</div>
          <div className="text-xs text-stone-400">
            {sp.era} · Estágio {sp.estagio} · Nv {dino.nivel} · XP {dino.xp}
          </div>
          <div className="text-xs text-stone-500">
            Limite por stat: {cap}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {(Object.keys(STAT_LABELS) as Array<keyof Stats>).map((stat) => {
          const valor = dino.stats[stat];
          const gasto = dino.dnaGasto[stat] ?? 0;
          const maxAtingido = gasto >= cap;
          const semDna = dna < DNA_POR_PONTO;
          return (
            <div
              key={stat}
              className="flex items-center justify-between bg-stone-800 rounded px-3 py-2"
            >
              <div className="flex flex-col">
                <span className="text-stone-200 font-mono">
                  {STAT_LABELS[stat]}: {valor}
                </span>
                <span className="text-xs text-stone-500">
                  Investido: {gasto}/{cap}
                </span>
              </div>
              <div className="flex gap-1">
                <button
                  disabled={maxAtingido || semDna}
                  onClick={() => spendDna(dino.uid, stat, 1)}
                  className="bg-amber-700 hover:bg-amber-600 disabled:bg-stone-700 disabled:text-stone-500 text-white px-2 py-1 rounded text-xs"
                >
                  +1
                </button>
                <button
                  disabled={maxAtingido || dna < 5 * DNA_POR_PONTO}
                  onClick={() => spendDna(dino.uid, stat, 5)}
                  className="bg-amber-700 hover:bg-amber-600 disabled:bg-stone-700 disabled:text-stone-500 text-white px-2 py-1 rounded text-xs"
                >
                  +5
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-stone-700 pt-3">
        <h3 className="text-amber-300 mb-2">Evolução</h3>
        {ramos.length === 0 && (
          <p className="text-stone-500 text-sm">Sem evoluções disponíveis.</p>
        )}
        {ramos.map((r) => {
          const apto = checkRequisitos(dino, r);
          const alvo = getSpecies(r.toSpeciesId);
          return (
            <div
              key={r.toSpeciesId}
              className="flex items-center justify-between bg-stone-800 rounded px-3 py-2 mt-2"
            >
              <div className="flex flex-col">
                <span className="text-stone-200">
                  {alvo.spriteIdle} {r.rotulo}
                </span>
                <span className="text-xs text-stone-500">
                  Requer:{' '}
                  {r.requisitos
                    .map((req) =>
                      req.kind === 'level'
                        ? `Nível ${req.value}`
                        : `${req.value} DNA em ${STAT_LABELS[req.stat]}`,
                    )
                    .join(', ')}
                </span>
              </div>
              <button
                disabled={!apto}
                onClick={() => evolveDino(dino.uid, r.toSpeciesId)}
                className="bg-emerald-700 hover:bg-emerald-600 disabled:bg-stone-700 disabled:text-stone-500 text-white px-3 py-1 rounded text-sm"
              >
                Evoluir
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Nursery({ dna, podeAdicionar }: { dna: number; podeAdicionar: boolean }) {
  const createFilhote = useGameStore((s) => s.createFilhote);
  const [selectedSp, setSelectedSp] = useState<string | null>(null);
  const species = getStage1Species();

  return (
    <div className="w-full border border-emerald-800 rounded-lg p-4 bg-stone-900 flex flex-col gap-3 mt-2">
      <h3 className="text-emerald-300">Berçário 🥚</h3>
      <p className="text-xs text-stone-400">
        Crie um filhote nível 1 por {FILHOTE_CUSTO} DNA. Limite de equipe aumenta
        a cada era desbloqueada (1 / 2 / 3).
      </p>
      {!podeAdicionar && (
        <p className="text-xs text-amber-400">
          Equipe cheia para a era atual.
        </p>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {species.map((sp) => {
          const ativo = selectedSp === sp.id;
          return (
            <button
              key={sp.id}
              onClick={() => setSelectedSp(sp.id)}
              className={`flex items-center gap-2 px-2 py-2 rounded border text-left ${
                ativo
                  ? 'border-amber-500 bg-amber-900/40'
                  : 'border-stone-700 bg-stone-800 hover:bg-stone-700'
              }`}
            >
              <span className={spriteSizeClass(sp.estagio, 'md')}>{sp.spriteIdle}</span>
              <div className="flex flex-col">
                <span className="text-stone-200 text-xs">{sp.nome}</span>
                <span className="text-[10px] text-stone-500">
                  {sp.tipos.join('/')}
                </span>
              </div>
            </button>
          );
        })}
      </div>
      <button
        disabled={!selectedSp || !podeAdicionar || dna < FILHOTE_CUSTO}
        onClick={() => {
          if (selectedSp && createFilhote(selectedSp)) {
            setSelectedSp(null);
          }
        }}
        className="bg-emerald-700 hover:bg-emerald-600 disabled:bg-stone-700 disabled:text-stone-500 text-white px-4 py-2 rounded text-sm"
      >
        Criar filhote ({FILHOTE_CUSTO} DNA)
      </button>
    </div>
  );
}
