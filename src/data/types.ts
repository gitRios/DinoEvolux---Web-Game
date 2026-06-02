export type ElementalType =
  | 'terra'
  | 'fogo'
  | 'agua'
  | 'voador'
  | 'veneno';

export type Era = 'triassico' | 'jurassico' | 'cretaceo';

export type StatusEffect = 'envenenado' | 'atordoado' | 'enraivecido';

export interface Stats {
  hp: number;
  atk: number;
  def: number;
  spd: number;
  instinto: number;
}

export interface MoveEffect {
  status?: StatusEffect;
  chance?: number;
}

export interface Move {
  id: string;
  nome: string;
  tipo: ElementalType;
  poder: number;
  precisao: number;
  efeito?: MoveEffect;
  descricao: string;
}

export type EvolutionRequirement =
  | { kind: 'level'; value: number }
  | { kind: 'dnaSpent'; stat: keyof Stats; value: number };

export interface EvolutionBranch {
  toSpeciesId: string;
  requisitos: EvolutionRequirement[];
  rotulo: string;
}

export type EvolutionStage = 1 | 2 | 3;

export interface MoveLearn {
  nivel: number;
  moveId: string;
}

export interface Species {
  id: string;
  nome: string;
  era: Era;
  estagio: EvolutionStage;
  tipos: ElementalType[];
  statsBase: Stats;
  movesIniciais: string[];
  movesPorNivel?: MoveLearn[];
  spriteIdle: string;
  ramos?: EvolutionBranch[];
}

export interface StatusState {
  effect: StatusEffect;
  turnosRestantes: number;
}

export interface DinoInstance {
  uid: string;
  speciesId: string;
  apelido?: string;
  nivel: number;
  xp: number;
  hpAtual: number;
  stats: Stats;
  moveIds: string[];
  status?: StatusState;
  dnaGasto: Partial<Record<keyof Stats, number>>;
}

export type Screen = 'menu' | 'starter' | 'map' | 'battle' | 'party' | 'evolution';

export type BattleOrigin = 'menu' | 'map';

export type MapNodeType = 'battle' | 'elite' | 'rest' | 'boss';

export interface MapNode {
  id: string;
  type: MapNodeType;
  nivelInimigo: number;
  bossSpeciesId?: string;
  rotulo: string;
}

export type BattleActor = 'player' | 'enemy';

export type BattleEvent =
  | { kind: 'turn_start'; turno: number }
  | {
      kind: 'attack';
      actor: BattleActor;
      moveId: string;
      dano: number;
      multTipo: number;
      hpAlvoDepois: number;
    }
  | { kind: 'miss'; actor: BattleActor; moveId: string }
  | { kind: 'crit'; actor: BattleActor }
  | { kind: 'status_applied'; actor: BattleActor; status: StatusEffect }
  | {
      kind: 'status_tick';
      actor: BattleActor;
      status: StatusEffect;
      dano: number;
      hpDepois: number;
    }
  | { kind: 'status_skip'; actor: BattleActor; status: StatusEffect }
  | { kind: 'status_expired'; actor: BattleActor; status: StatusEffect }
  | { kind: 'faint'; actor: BattleActor }
  | { kind: 'levelup'; novoNivel: number }
  | { kind: 'learn'; moveId: string }
  | { kind: 'switch'; deUid: string; paraUid: string; nome: string }
  | { kind: 'reward'; xp: number; dna: number };

export type BattlePhase = 'choosing' | 'animating' | 'ended';

export interface BattleState {
  playerDino: DinoInstance;
  enemyDino: DinoInstance;
  turno: number;
  fase: BattlePhase;
  eventos: BattleEvent[];
  log: string[];
  vencedor: BattleActor | null;
  recompensaXp: number;
  recompensaDna: number;
  displayPlayerHp: number;
  displayEnemyHp: number;
  origem: BattleOrigin;
  nodeIndex?: number;
  isBoss?: boolean;
}
