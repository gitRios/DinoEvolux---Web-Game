import { create } from 'zustand';
import type {
  BattleEvent,
  BattleOrigin,
  BattleState,
  DinoInstance,
  Era,
  Screen,
  Stats,
} from '../data/types';
import { applyXp, createDinoInstance, createWildDino } from '../data/dinoFactory';
import { resolveSwitchTurn, resolveTurn } from '../utils/battleFlow';
import { chooseEnemyMove } from '../utils/aiChooseMove';
import { getMove } from '../data/moves';
import { getSpecies } from '../data/species';
import { ERA_MAPS, ERA_ORDER, getNextEra } from '../data/eraMaps';
import {
  DNA_POR_PONTO,
  availableBranches,
  checkRequisitos,
  evolveTo,
  maxDnaPorStat,
  spendDnaOnStat,
} from '../utils/evolution';

interface GameState {
  screen: Screen;
  eraAtual: Era;
  dna: number;
  party: DinoInstance[];
  battle: BattleState | null;
  eraProgress: Record<Era, number>;
  erasUnlocked: Record<Era, boolean>;

  setScreen: (s: Screen) => void;
  setEra: (e: Era) => void;
  addDna: (n: number) => void;
  setParty: (p: DinoInstance[]) => void;

  startBattle: (era: Era) => boolean;
  startNodeBattle: (era: Era, nodeIndex: number) => boolean;
  restAtNode: (era: Era, nodeIndex: number) => boolean;
  playerSubmitMove: (moveId: string) => void;
  switchDinoInBattle: (dinoUid: string) => boolean;
  advanceBattleEvent: () => void;
  endBattle: () => void;

  partyLimit: () => number;
  createFilhote: (speciesId: string) => boolean;
  spendDna: (dinoUid: string, stat: keyof Stats, pontos: number) => boolean;
  evolveDino: (dinoUid: string, toSpeciesId: string) => boolean;
}

function cloneDino(d: DinoInstance): DinoInstance {
  return {
    ...d,
    stats: { ...d.stats },
    moveIds: [...d.moveIds],
    status: d.status ? { ...d.status } : undefined,
    dnaGasto: { ...d.dnaGasto },
  };
}

function eventToLog(ev: BattleEvent, player: DinoInstance, enemy: DinoInstance): string | null {
  const nameOf = (side: 'player' | 'enemy') => {
    const d = side === 'player' ? player : enemy;
    return d.apelido ?? getSpecies(d.speciesId).nome;
  };
  switch (ev.kind) {
    case 'turn_start':
      return `— Turno ${ev.turno} —`;
    case 'attack': {
      const m = getMove(ev.moveId);
      if (m.poder === 0) return `${nameOf(ev.actor)} usou ${m.nome}.`;
      const efeito =
        ev.multTipo > 1 ? ' Foi super eficaz!' : ev.multTipo < 1 ? ' Pouco eficaz...' : '';
      return `${nameOf(ev.actor)} usou ${m.nome} (${ev.dano} de dano).${efeito}`;
    }
    case 'miss':
      return `${nameOf(ev.actor)} errou ${getMove(ev.moveId).nome}.`;
    case 'crit':
      return `Acerto crítico de ${nameOf(ev.actor)}!`;
    case 'status_applied':
      return `${nameOf(ev.actor)} foi ${ev.status}.`;
    case 'status_tick':
      return `${nameOf(ev.actor)} sofreu ${ev.dano} de ${ev.status}.`;
    case 'status_skip':
      return `${nameOf(ev.actor)} não pôde agir (${ev.status}).`;
    case 'status_expired':
      return `${nameOf(ev.actor)} se recuperou de ${ev.status}.`;
    case 'faint':
      return `${nameOf(ev.actor)} foi derrotado!`;
    case 'levelup':
      return `Subiu para o nível ${ev.novoNivel}!`;
    case 'learn':
      return `Aprendeu ${getMove(ev.moveId).nome}!`;
    case 'switch':
      return `Trocou de dino: ${ev.nome} entrou em campo!`;
    case 'reward':
      return `Ganhou ${ev.xp} XP e ${ev.dna} DNA.`;
    default:
      return null;
  }
}

export const useGameStore = create<GameState>((set, get) => {
  function beginBattle(
    enemyDino: DinoInstance,
    origem: BattleOrigin,
    extras: { nodeIndex?: number; isBoss?: boolean } = {},
  ): boolean {
    const party = get().party;
    const aliveIdx = party.findIndex((d) => d.hpAtual > 0);
    if (aliveIdx < 0) return false;
    const playerDino = cloneDino(party[aliveIdx]);
    const intro =
      extras.isBoss
        ? `Um ${getSpecies(enemyDino.speciesId).nome} colossal bloqueia o caminho!`
        : `Um ${getSpecies(enemyDino.speciesId).nome} selvagem apareceu!`;
    set({
      battle: {
        playerDino,
        enemyDino,
        turno: 0,
        fase: 'choosing',
        eventos: [],
        log: [intro],
        vencedor: null,
        recompensaXp: 0,
        recompensaDna: 0,
        displayPlayerHp: playerDino.hpAtual,
        displayEnemyHp: enemyDino.hpAtual,
        origem,
        nodeIndex: extras.nodeIndex,
        isBoss: extras.isBoss,
      },
    });
    return true;
  }

  return {
  screen: 'menu',
  eraAtual: 'triassico',
  dna: 0,
  party: [],
  battle: null,
  eraProgress: { triassico: 0, jurassico: 0, cretaceo: 0 },
  erasUnlocked: { triassico: true, jurassico: false, cretaceo: false },

  setScreen: (screen) => set({ screen }),
  setEra: (eraAtual) => set({ eraAtual }),
  addDna: (n) => set((s) => ({ dna: s.dna + n })),
  setParty: (party) => set({ party }),

  startBattle: (era) => {
    const party = get().party;
    const aliveIdx = party.findIndex((d) => d.hpAtual > 0);
    if (aliveIdx < 0) return false;
    const playerNivel = party[aliveIdx].nivel;
    const enemyLevel =
      playerNivel < 3
        ? Math.max(1, playerNivel - 1)
        : Math.max(1, playerNivel + (Math.floor(Math.random() * 3) - 1));
    const enemyDino = createWildDino(era, enemyLevel);
    if (playerNivel < 3) {
      const nerf = 0.85;
      enemyDino.stats.atk = Math.max(1, Math.floor(enemyDino.stats.atk * nerf));
      enemyDino.stats.def = Math.max(1, Math.floor(enemyDino.stats.def * nerf));
      enemyDino.stats.hp = Math.max(1, Math.floor(enemyDino.stats.hp * nerf));
      enemyDino.hpAtual = enemyDino.stats.hp;
    }
    return beginBattle(enemyDino, 'menu');
  },

  startNodeBattle: (era, nodeIndex) => {
    const nodes = ERA_MAPS[era];
    const node = nodes[nodeIndex];
    if (!node) return false;
    if (node.type === 'rest') return false;
    if (get().eraProgress[era] !== nodeIndex) return false;

    let enemyDino: DinoInstance;
    if (node.type === 'boss' && node.bossSpeciesId) {
      enemyDino = createDinoInstance(node.bossSpeciesId);
      enemyDino.nivel = node.nivelInimigo;
    } else {
      enemyDino = createWildDino(era, node.nivelInimigo);
    }
    if (node.type === 'elite') {
      enemyDino.stats.atk = Math.floor(enemyDino.stats.atk * 1.15);
      enemyDino.stats.hp = Math.floor(enemyDino.stats.hp * 1.2);
    } else if (node.type === 'boss') {
      enemyDino.stats.atk = Math.floor(enemyDino.stats.atk * 1.25);
      enemyDino.stats.def = Math.floor(enemyDino.stats.def * 1.15);
      enemyDino.stats.hp = Math.floor(enemyDino.stats.hp * 1.4);
    }
    // recompute hp ceiling after stat boost
    enemyDino.hpAtual = enemyDino.stats.hp;
    return beginBattle(enemyDino, 'map', {
      nodeIndex,
      isBoss: node.type === 'boss',
    });
  },

  restAtNode: (era, nodeIndex) => {
    const nodes = ERA_MAPS[era];
    const node = nodes[nodeIndex];
    if (!node || node.type !== 'rest') return false;
    if (get().eraProgress[era] !== nodeIndex) return false;
    const state = get();
    const healed = state.party.map((d) => {
      const novo = cloneDino(d);
      novo.hpAtual = novo.stats.hp;
      novo.status = undefined;
      return novo;
    });
    set({
      party: healed,
      dna: state.dna + 5,
      eraProgress: { ...state.eraProgress, [era]: nodeIndex + 1 },
    });
    return true;
  },

  playerSubmitMove: (moveId) => {
    const b = get().battle;
    if (!b || b.fase !== 'choosing') return;
    const enemyMoveId = chooseEnemyMove(b.enemyDino, b.playerDino);
    const turno = b.turno + 1;
    const events = resolveTurn(turno, b.playerDino, b.enemyDino, moveId, enemyMoveId);
    set({
      battle: {
        ...b,
        turno,
        fase: 'animating',
        eventos: events,
      },
    });
  },

  switchDinoInBattle: (dinoUid) => {
    const b = get().battle;
    if (!b || b.fase !== 'choosing') return false;
    if (dinoUid === b.playerDino.uid) return false;
    const state = get();
    const partyAtualizada = state.party.map((d) =>
      d.uid === b.playerDino.uid ? cloneDino(b.playerDino) : d,
    );
    const alvo = partyAtualizada.find((d) => d.uid === dinoUid);
    if (!alvo || alvo.hpAtual <= 0) return false;
    const novoPlayer = cloneDino(alvo);
    const turno = b.turno + 1;
    const enemyMoveId = chooseEnemyMove(b.enemyDino, novoPlayer);
    const novoNome = novoPlayer.apelido ?? getSpecies(novoPlayer.speciesId).nome;
    const events = resolveSwitchTurn(
      turno,
      b.playerDino,
      novoPlayer,
      b.enemyDino,
      enemyMoveId,
      novoNome,
    );
    set({
      party: partyAtualizada,
      battle: {
        ...b,
        playerDino: novoPlayer,
        turno,
        fase: 'animating',
        eventos: events,
        displayPlayerHp: novoPlayer.hpAtual,
      },
    });
    return true;
  },

  advanceBattleEvent: () => {
    const b = get().battle;
    if (!b || b.fase !== 'animating') return;
    if (b.eventos.length === 0) return;

    const [ev, ...rest] = b.eventos;
    const line = eventToLog(ev, b.playerDino, b.enemyDino);
    const newLog = line ? [...b.log, line] : b.log;

    let displayPlayerHp = b.displayPlayerHp;
    let displayEnemyHp = b.displayEnemyHp;
    if (ev.kind === 'attack') {
      if (ev.actor === 'player') displayEnemyHp = ev.hpAlvoDepois;
      else displayPlayerHp = ev.hpAlvoDepois;
    } else if (ev.kind === 'status_tick') {
      if (ev.actor === 'player') displayPlayerHp = ev.hpDepois;
      else displayEnemyHp = ev.hpDepois;
    }

    if (rest.length > 0) {
      set({
        battle: {
          ...b,
          eventos: rest,
          log: newLog,
          displayPlayerHp,
          displayEnemyHp,
        },
      });
      return;
    }

    const playerDown = b.playerDino.hpAtual <= 0;
    const enemyDown = b.enemyDino.hpAtual <= 0;

    if (playerDown || enemyDown) {
      const vencedor = enemyDown ? 'player' : 'enemy';
      let recompensaXp = 0;
      let recompensaDna = 0;
      const extraLog: string[] = [...newLog];
      const extraEvents: BattleEvent[] = [];

      if (vencedor === 'player') {
        recompensaXp = 20 + 10 * b.enemyDino.nivel;
        recompensaDna = 5 + 2 * b.enemyDino.nivel;
        const lr = applyXp(b.playerDino, recompensaXp);
        for (const n of lr.novosNiveis) {
          extraEvents.push({ kind: 'levelup', novoNivel: n });
        }
        for (const mid of lr.movesAprendidos) {
          extraEvents.push({ kind: 'learn', moveId: mid });
        }
        extraEvents.push({ kind: 'reward', xp: recompensaXp, dna: recompensaDna });
        for (const e of extraEvents) {
          const l = eventToLog(e, b.playerDino, b.enemyDino);
          if (l) extraLog.push(l);
        }
      } else {
        extraLog.push('Você foi derrotado...');
      }

      const partyAtual = get().party;
      const healedPlayer = cloneDino(b.playerDino);
      healedPlayer.hpAtual = healedPlayer.stats.hp;
      healedPlayer.status = undefined;
      const newParty = partyAtual.map((d) => {
        const base = d.uid === b.playerDino.uid ? healedPlayer : cloneDino(d);
        base.hpAtual = base.stats.hp;
        base.status = undefined;
        return base;
      });

      const currentState = get();
      let novoEraProgress = currentState.eraProgress;
      let novosUnlocks = currentState.erasUnlocked;
      let novaEra = currentState.eraAtual;
      let extraLogPos = extraLog;

      if (vencedor === 'player' && b.origem === 'map' && b.nodeIndex !== undefined) {
        const era = currentState.eraAtual;
        novoEraProgress = {
          ...novoEraProgress,
          [era]: b.nodeIndex + 1,
        };
        if (b.isBoss) {
          const proxima = getNextEra(era);
          if (proxima) {
            novosUnlocks = { ...novosUnlocks, [proxima]: true };
            novaEra = proxima;
            extraLogPos = [...extraLogPos, `Era ${proxima} desbloqueada!`];
          } else {
            extraLogPos = [...extraLogPos, 'Você completou todas as eras!'];
          }
        }
      }

      set((s) => ({
        battle: {
          ...b,
          eventos: [],
          log: extraLogPos,
          fase: 'ended',
          vencedor,
          recompensaXp,
          recompensaDna,
          displayPlayerHp: b.playerDino.hpAtual,
          displayEnemyHp: b.enemyDino.hpAtual,
        },
        party: newParty,
        dna: s.dna + recompensaDna,
        eraProgress: novoEraProgress,
        erasUnlocked: novosUnlocks,
        eraAtual: novaEra,
      }));
      return;
    }

    set({
      battle: {
        ...b,
        eventos: [],
        log: newLog,
        fase: 'choosing',
        displayPlayerHp,
        displayEnemyHp,
      },
    });
  },

  endBattle: () => set({ battle: null }),

  partyLimit: () => {
    const unl = get().erasUnlocked;
    return ERA_ORDER.filter((e) => unl[e]).length;
  },

  createFilhote: (speciesId) => {
    const state = get();
    const sp = getSpecies(speciesId);
    if (sp.estagio !== 1) return false;
    const limite = ERA_ORDER.filter((e) => state.erasUnlocked[e]).length;
    if (state.party.length >= limite) return false;
    if (state.dna < 100) return false;
    const novo = createDinoInstance(speciesId);
    set({
      dna: state.dna - 100,
      party: [...state.party, novo],
    });
    return true;
  },

  spendDna: (dinoUid, stat, pontos) => {
    const state = get();
    const dino = state.party.find((d) => d.uid === dinoUid);
    if (!dino) return false;
    const cap = maxDnaPorStat(dino);
    const gastoAtual = dino.dnaGasto[stat] ?? 0;
    const espacoRestante = cap - gastoAtual;
    const aplicados = Math.min(pontos, espacoRestante);
    const custo = aplicados * DNA_POR_PONTO;
    if (aplicados <= 0 || state.dna < custo) return false;
    const novoDino = cloneDino(dino);
    spendDnaOnStat(novoDino, stat, aplicados);
    set({
      dna: state.dna - custo,
      party: state.party.map((d) => (d.uid === dinoUid ? novoDino : d)),
    });
    return true;
  },

  evolveDino: (dinoUid, toSpeciesId) => {
    const state = get();
    const dino = state.party.find((d) => d.uid === dinoUid);
    if (!dino) return false;
    const ramos = availableBranches(dino);
    const ramo = ramos.find((r) => r.toSpeciesId === toSpeciesId);
    if (!ramo) return false;
    if (!checkRequisitos(dino, ramo)) return false;
    const novoDino = cloneDino(dino);
    evolveTo(novoDino, toSpeciesId);
    set({
      party: state.party.map((d) => (d.uid === dinoUid ? novoDino : d)),
    });
    return true;
  },
  };
});
