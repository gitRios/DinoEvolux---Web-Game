import type { DinoInstance, EvolutionBranch, Stats } from '../data/types';
import { getSpecies } from '../data/species';
import { recalcStats } from '../data/dinoFactory';

export const DNA_POR_PONTO = 1;

export function maxDnaPorStat(dino: DinoInstance): number {
  const sp = getSpecies(dino.speciesId);
  return sp.estagio === 1 ? 30 : sp.estagio === 2 ? 50 : 80;
}

export function checkRequisitos(dino: DinoInstance, branch: EvolutionBranch): boolean {
  return branch.requisitos.every((req) => {
    if (req.kind === 'level') return dino.nivel >= req.value;
    if (req.kind === 'dnaSpent') {
      return (dino.dnaGasto[req.stat] ?? 0) >= req.value;
    }
    return false;
  });
}

export function availableBranches(dino: DinoInstance): EvolutionBranch[] {
  const sp = getSpecies(dino.speciesId);
  return sp.ramos ?? [];
}

export function evolveTo(dino: DinoInstance, toSpeciesId: string): void {
  const novoSp = getSpecies(toSpeciesId);
  dino.speciesId = toSpeciesId;
  const slotsLivres = 4 - dino.moveIds.length;
  if (slotsLivres > 0) {
    for (const mid of novoSp.movesIniciais) {
      if (dino.moveIds.length >= 4) break;
      if (!dino.moveIds.includes(mid)) dino.moveIds.push(mid);
    }
  }
  const hpFracao = dino.hpAtual / dino.stats.hp;
  recalcStats(dino);
  dino.hpAtual = Math.max(1, Math.floor(dino.stats.hp * hpFracao));
}

export function spendDnaOnStat(
  dino: DinoInstance,
  stat: keyof Stats,
  pontos: number,
): void {
  const cap = maxDnaPorStat(dino);
  const gastoAtual = dino.dnaGasto[stat] ?? 0;
  const novoGasto = Math.min(cap, gastoAtual + pontos);
  dino.dnaGasto[stat] = novoGasto;
  const hpFracao = dino.hpAtual / dino.stats.hp;
  recalcStats(dino);
  dino.hpAtual = Math.max(1, Math.floor(dino.stats.hp * hpFracao));
}

