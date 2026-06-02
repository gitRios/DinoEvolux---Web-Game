import type { ElementalType } from '../data/types';

const STRONG_AGAINST: Record<ElementalType, ElementalType[]> = {
  fogo: ['veneno'],
  veneno: ['agua'],
  agua: ['fogo', 'voador'],
  terra: ['fogo'],
  voador: ['terra'],
};

export function getTypeMultiplier(
  atkType: ElementalType,
  defTypes: ElementalType[],
): number {
  let mult = 1;
  for (const def of defTypes) {
    if (STRONG_AGAINST[atkType]?.includes(def)) mult *= 1.5;
    else if (STRONG_AGAINST[def]?.includes(atkType)) mult *= 0.5;
  }
  return mult;
}

export const TYPE_COLORS: Record<ElementalType, string> = {
  terra: 'bg-amber-800',
  fogo: 'bg-red-700',
  agua: 'bg-blue-700',
  voador: 'bg-sky-600',
  veneno: 'bg-purple-700',
};
