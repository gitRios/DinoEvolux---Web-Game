import type { Era, MapNode } from './types';

export const ERA_MAPS: Record<Era, MapNode[]> = {
  triassico: [
    { id: 't1', type: 'battle', nivelInimigo: 1, rotulo: 'Selva inicial' },
    { id: 't2', type: 'battle', nivelInimigo: 2, rotulo: 'Pântano antigo' },
    { id: 't3', type: 'rest', nivelInimigo: 0, rotulo: 'Oásis de descanso' },
    { id: 't4', type: 'battle', nivelInimigo: 3, rotulo: 'Encosta árida' },
    { id: 't5', type: 'elite', nivelInimigo: 4, rotulo: 'Caçador alfa' },
    { id: 't6', type: 'boss', nivelInimigo: 5, bossSpeciesId: 'herrerasaurus', rotulo: 'Senhor do Triássico' },
  ],
  jurassico: [
    { id: 'j1', type: 'battle', nivelInimigo: 5, rotulo: 'Floresta de samambaias' },
    { id: 'j2', type: 'battle', nivelInimigo: 6, rotulo: 'Vale dos sauropodes' },
    { id: 'j3', type: 'rest', nivelInimigo: 0, rotulo: 'Fonte termal' },
    { id: 'j4', type: 'battle', nivelInimigo: 7, rotulo: 'Cânion vulcânico' },
    { id: 'j5', type: 'elite', nivelInimigo: 8, rotulo: 'Predador veterano' },
    { id: 'j6', type: 'battle', nivelInimigo: 8, rotulo: 'Costa pedregosa' },
    { id: 'j7', type: 'boss', nivelInimigo: 10, bossSpeciesId: 'ceratosaurus', rotulo: 'Tirano do Jurássico' },
  ],
  cretaceo: [
    { id: 'c1', type: 'battle', nivelInimigo: 10, rotulo: 'Planície florida' },
    { id: 'c2', type: 'battle', nivelInimigo: 11, rotulo: 'Bosque encharcado' },
    { id: 'c3', type: 'rest', nivelInimigo: 0, rotulo: 'Caverna abrigada' },
    { id: 'c4', type: 'elite', nivelInimigo: 13, rotulo: 'Matilha veloz' },
    { id: 'c5', type: 'battle', nivelInimigo: 13, rotulo: 'Crateira de impacto' },
    { id: 'c6', type: 'boss', nivelInimigo: 15, bossSpeciesId: 'dilophosaurus', rotulo: 'Apex Cretáceo' },
  ],
};

export const ERA_ORDER: Era[] = ['triassico', 'jurassico', 'cretaceo'];

export function getNextEra(era: Era): Era | null {
  const idx = ERA_ORDER.indexOf(era);
  if (idx < 0 || idx >= ERA_ORDER.length - 1) return null;
  return ERA_ORDER[idx + 1];
}
