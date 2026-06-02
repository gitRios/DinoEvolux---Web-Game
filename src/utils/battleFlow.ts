import type { BattleActor, BattleEvent, DinoInstance } from '../data/types';
import { getMove } from '../data/moves';
import { calculateDamage } from './damageCalc';
import { applyStatus, canAct, tickStatus } from './statusEffects';

interface Actor {
  side: BattleActor;
  dino: DinoInstance;
  target: DinoInstance;
  moveId: string;
}

function resolveOne(actor: Actor): BattleEvent[] {
  const events: BattleEvent[] = [];
  if (actor.dino.hpAtual <= 0 || actor.target.hpAtual <= 0) return events;

  const act = canAct(actor.dino);
  if (!act.act && act.skipReason) {
    events.push({ kind: 'status_skip', actor: actor.side, status: act.skipReason });
    return events;
  }

  const move = getMove(actor.moveId);
  const result = calculateDamage(actor.dino, actor.target, move);

  if (!result.acertou) {
    events.push({ kind: 'miss', actor: actor.side, moveId: move.id });
    return events;
  }

  if (result.isCrit) events.push({ kind: 'crit', actor: actor.side });

  if (move.poder > 0) {
    actor.target.hpAtual = Math.max(0, actor.target.hpAtual - result.dano);
  }
  events.push({
    kind: 'attack',
    actor: actor.side,
    moveId: move.id,
    dano: result.dano,
    multTipo: result.multTipo,
    hpAlvoDepois: actor.target.hpAtual,
  });

  if (move.efeito?.status && move.efeito.chance && actor.target.hpAtual > 0) {
    if (Math.random() < move.efeito.chance) {
      const applied = applyStatus(actor.target, move.efeito.status);
      if (applied) {
        const targetSide: BattleActor = actor.side === 'player' ? 'enemy' : 'player';
        events.push({
          kind: 'status_applied',
          actor: targetSide,
          status: move.efeito.status,
        });
      }
    }
  }

  if (actor.target.hpAtual <= 0) {
    const targetSide: BattleActor = actor.side === 'player' ? 'enemy' : 'player';
    events.push({ kind: 'faint', actor: targetSide });
  }

  return events;
}

function tickFor(side: BattleActor, dino: DinoInstance): BattleEvent[] {
  const events: BattleEvent[] = [];
  if (!dino.status || dino.hpAtual <= 0) return events;
  const effect = dino.status.effect;
  const r = tickStatus(dino);
  if (r.dano > 0) {
    events.push({
      kind: 'status_tick',
      actor: side,
      status: effect,
      dano: r.dano,
      hpDepois: dino.hpAtual,
    });
    if (dino.hpAtual <= 0) events.push({ kind: 'faint', actor: side });
  }
  if (r.expirou && r.effect) {
    events.push({ kind: 'status_expired', actor: side, status: r.effect });
  }
  return events;
}

export function resolveSwitchTurn(
  turno: number,
  oldPlayer: DinoInstance,
  newPlayer: DinoInstance,
  enemy: DinoInstance,
  enemyMoveId: string,
  novoNome: string,
): BattleEvent[] {
  const events: BattleEvent[] = [
    { kind: 'turn_start', turno },
    {
      kind: 'switch',
      deUid: oldPlayer.uid,
      paraUid: newPlayer.uid,
      nome: novoNome,
    },
  ];
  events.push(
    ...resolveOne({
      side: 'enemy',
      dino: enemy,
      target: newPlayer,
      moveId: enemyMoveId,
    }),
  );
  if (newPlayer.hpAtual <= 0) return events;
  events.push(...tickFor('player', newPlayer));
  if (newPlayer.hpAtual <= 0) return events;
  events.push(...tickFor('enemy', enemy));
  return events;
}

export function resolveTurn(
  turno: number,
  player: DinoInstance,
  enemy: DinoInstance,
  playerMoveId: string,
  enemyMoveId: string,
): BattleEvent[] {
  const events: BattleEvent[] = [{ kind: 'turn_start', turno }];
  const playerSpeed = player.stats.spd + Math.random();
  const enemySpeed = enemy.stats.spd + Math.random();
  const order: Actor[] =
    playerSpeed >= enemySpeed
      ? [
          { side: 'player', dino: player, target: enemy, moveId: playerMoveId },
          { side: 'enemy', dino: enemy, target: player, moveId: enemyMoveId },
        ]
      : [
          { side: 'enemy', dino: enemy, target: player, moveId: enemyMoveId },
          { side: 'player', dino: player, target: enemy, moveId: playerMoveId },
        ];

  for (const a of order) {
    events.push(...resolveOne(a));
    if (player.hpAtual <= 0 || enemy.hpAtual <= 0) return events;
  }

  events.push(...tickFor('player', player));
  if (player.hpAtual <= 0) return events;
  events.push(...tickFor('enemy', enemy));

  return events;
}
