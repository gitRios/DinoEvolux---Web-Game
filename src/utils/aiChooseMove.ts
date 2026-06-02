import type { DinoInstance } from '../data/types';
import { getMove } from '../data/moves';
import { getSpecies } from '../data/species';
import { getTypeMultiplier } from './typeChart';

export function chooseEnemyMove(self: DinoInstance, target: DinoInstance): string {
  if (Math.random() < 0.3) {
    return self.moveIds[Math.floor(Math.random() * self.moveIds.length)];
  }
  const defTypes = getSpecies(target.speciesId).tipos;
  let bestId = self.moveIds[0];
  let bestScore = -Infinity;
  for (const id of self.moveIds) {
    const m = getMove(id);
    const mult = getTypeMultiplier(m.tipo, defTypes);
    const score = m.poder * mult * (m.precisao / 100) + (m.efeito ? 5 : 0);
    if (score > bestScore) {
      bestScore = score;
      bestId = id;
    }
  }
  return bestId;
}
