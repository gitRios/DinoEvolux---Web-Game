import type { EvolutionStage } from '../data/types';

type Scale = 'sm' | 'md' | 'lg';

const TABLE: Record<Scale, Record<EvolutionStage, string>> = {
  sm: { 1: 'text-base', 2: 'text-2xl', 3: 'text-4xl' },
  md: { 1: 'text-2xl', 2: 'text-4xl', 3: 'text-6xl' },
  lg: { 1: 'text-3xl', 2: 'text-5xl', 3: 'text-7xl' },
};

export function spriteSizeClass(estagio: EvolutionStage, scale: Scale = 'md'): string {
  return TABLE[scale][estagio];
}
