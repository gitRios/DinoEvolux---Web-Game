import type { DinoInstance, StatusEffect } from '../data/types';

export function applyStatus(dino: DinoInstance, status: StatusEffect): boolean {
  if (dino.status) return false;
  const duracao =
    status === 'atordoado'
      ? 2 + Math.floor(Math.random() * 2)
      : status === 'enraivecido'
        ? 3
        : 5;
  dino.status = { effect: status, turnosRestantes: duracao };
  return true;
}

export function canAct(dino: DinoInstance): { act: boolean; skipReason?: StatusEffect } {
  if (dino.status?.effect === 'atordoado' && Math.random() < 0.3) {
    return { act: false, skipReason: 'atordoado' };
  }
  return { act: true };
}

export function tickStatus(dino: DinoInstance): {
  dano: number;
  expirou: boolean;
  effect?: StatusEffect;
} {
  if (!dino.status) return { dano: 0, expirou: false };
  const effect = dino.status.effect;
  let dano = 0;
  if (effect === 'envenenado') {
    dano = Math.max(1, Math.floor(dino.stats.hp / 16));
    dino.hpAtual = Math.max(0, dino.hpAtual - dano);
  }
  dino.status.turnosRestantes -= 1;
  const expirou = dino.status.turnosRestantes <= 0;
  if (expirou) dino.status = undefined;
  return { dano, expirou, effect };
}
