import type { DinoInstance, Move } from '../data/types';
import { getSpecies } from '../data/species';
import { getTypeMultiplier } from './typeChart';

const CRIT_CHANCE = 0.0625;
const CRIT_MULT = 1.5;

export interface DamageResult {
  acertou: boolean;
  dano: number;
  isCrit: boolean;
  multTipo: number;
}

function effectiveAtk(dino: DinoInstance): number {
  let atk = dino.stats.atk;
  if (dino.status?.effect === 'enraivecido') atk = Math.floor(atk * 1.25);
  return atk;
}

function effectiveDef(dino: DinoInstance): number {
  let def = dino.stats.def;
  if (dino.status?.effect === 'enraivecido') def = Math.floor(def * 0.75);
  return Math.max(1, def);
}

export function calculateDamage(
  attacker: DinoInstance,
  defender: DinoInstance,
  move: Move,
): DamageResult {
  const acertou = Math.random() * 100 < move.precisao;
  if (!acertou) return { acertou: false, dano: 0, isCrit: false, multTipo: 1 };

  if (move.poder === 0) {
    return { acertou: true, dano: 0, isCrit: false, multTipo: 1 };
  }

  const defSpecies = getSpecies(defender.speciesId);
  const multTipo = getTypeMultiplier(move.tipo, defSpecies.tipos);
  const isCrit = Math.random() < CRIT_CHANCE;
  const critMult = isCrit ? CRIT_MULT : 1;
  const rand = 0.85 + Math.random() * 0.15;

  const atk = effectiveAtk(attacker);
  const def = effectiveDef(defender);
  const base =
    Math.floor(((2 * attacker.nivel) / 5 + 2) * move.poder * (atk / def)) / 50 +
    2;
  const dano = Math.max(1, Math.floor(base * multTipo * critMult * rand));

  return { acertou: true, dano, isCrit, multTipo };
}
