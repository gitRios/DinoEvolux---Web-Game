import type { DinoInstance, Era, Stats } from './types';
import { SPECIES, getSpecies } from './species';

export function xpForNextLevel(nivel: number): number {
  return nivel * nivel * 30;
}

export function recalcStats(dino: DinoInstance): void {
  const sp = getSpecies(dino.speciesId);
  const mult = 1 + 0.08 * (dino.nivel - 1);
  const newStats: Stats = {
    hp: Math.floor(sp.statsBase.hp * mult) + (dino.dnaGasto.hp ?? 0),
    atk: Math.floor(sp.statsBase.atk * mult) + (dino.dnaGasto.atk ?? 0),
    def: Math.floor(sp.statsBase.def * mult) + (dino.dnaGasto.def ?? 0),
    spd: Math.floor(sp.statsBase.spd * mult) + (dino.dnaGasto.spd ?? 0),
    instinto:
      Math.floor(sp.statsBase.instinto * mult) + (dino.dnaGasto.instinto ?? 0),
  };
  dino.stats = newStats;
}

export function createDinoInstance(speciesId: string, apelido?: string): DinoInstance {
  const sp = getSpecies(speciesId);
  const dino: DinoInstance = {
    uid: crypto.randomUUID(),
    speciesId,
    apelido,
    nivel: 1,
    xp: 0,
    hpAtual: sp.statsBase.hp,
    stats: { ...sp.statsBase },
    moveIds: [...sp.movesIniciais],
    dnaGasto: {},
  };
  recalcStats(dino);
  dino.hpAtual = dino.stats.hp;
  return dino;
}

export function createWildDino(era: Era, nivel: number): DinoInstance {
  const candidates = Object.values(SPECIES).filter((s) => s.era === era);
  const sp = candidates[Math.floor(Math.random() * candidates.length)];
  const dino = createDinoInstance(sp.id);
  dino.nivel = Math.max(1, nivel);
  recalcStats(dino);
  dino.hpAtual = dino.stats.hp;
  return dino;
}

export function checkLearnMoves(dino: DinoInstance): string[] {
  const sp = getSpecies(dino.speciesId);
  const aprendidos: string[] = [];
  if (!sp.movesPorNivel) return aprendidos;
  for (const ml of sp.movesPorNivel) {
    if (dino.nivel < ml.nivel) continue;
    if (dino.moveIds.includes(ml.moveId)) continue;
    if (dino.moveIds.length >= 4) continue;
    dino.moveIds.push(ml.moveId);
    aprendidos.push(ml.moveId);
  }
  return aprendidos;
}

export function applyXp(
  dino: DinoInstance,
  ganho: number,
): { subiu: boolean; novosNiveis: number[]; movesAprendidos: string[] } {
  dino.xp += ganho;
  const novosNiveis: number[] = [];
  const movesAprendidos: string[] = [];
  while (dino.xp >= xpForNextLevel(dino.nivel)) {
    dino.xp -= xpForNextLevel(dino.nivel);
    dino.nivel += 1;
    novosNiveis.push(dino.nivel);
    movesAprendidos.push(...checkLearnMoves(dino));
  }
  if (novosNiveis.length > 0) {
    const hpAntes = dino.stats.hp;
    recalcStats(dino);
    const ganhoHp = dino.stats.hp - hpAntes;
    dino.hpAtual = Math.min(dino.stats.hp, dino.hpAtual + ganhoHp);
  }
  return { subiu: novosNiveis.length > 0, novosNiveis, movesAprendidos };
}
