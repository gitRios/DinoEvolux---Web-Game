import type { Species } from './types';

export const SPECIES: Record<string, Species> = {
  // === Linha 1: Eoraptor → Celuro → Ornitolesto (terra, velocidade) ===
  eoraptor: {
    id: 'eoraptor',
    nome: 'Eoraptor',
    era: 'triassico',
    estagio: 1,
    tipos: ['terra'],
    statsBase: { hp: 32, atk: 28, def: 20, spd: 38, instinto: 24 },
    movesIniciais: ['mordida', 'garra'],
    movesPorNivel: [{ nivel: 3, moveId: 'mordida_feroz' }],
    spriteIdle: '🦎',
    ramos: [
      {
        toSpeciesId: 'coelurus',
        requisitos: [{ kind: 'level', value: 5 }],
        rotulo: 'Evoluir para Celuro (ágil)',
      },
    ],
  },
  coelurus: {
    id: 'coelurus',
    nome: 'Celuro',
    era: 'jurassico',
    estagio: 2,
    tipos: ['terra'],
    statsBase: { hp: 52, atk: 44, def: 32, spd: 58, instinto: 38 },
    movesIniciais: ['mordida', 'garra', 'chifrada'],
    movesPorNivel: [
      { nivel: 8, moveId: 'tremor' },
      { nivel: 10, moveId: 'mordida_feroz' },
    ],
    spriteIdle: '🐀',
    ramos: [
      {
        toSpeciesId: 'ornitholestes',
        requisitos: [{ kind: 'level', value: 12 }],
        rotulo: 'Evoluir para Ornitolesto (caçador veloz)',
      },
    ],
  },
  ornitholestes: {
    id: 'ornitholestes',
    nome: 'Ornitolesto',
    era: 'cretaceo',
    estagio: 3,
    tipos: ['terra'],
    statsBase: { hp: 78, atk: 68, def: 50, spd: 82, instinto: 58 },
    movesIniciais: ['mordida_feroz', 'garra', 'tremor'],
    movesPorNivel: [{ nivel: 16, moveId: 'investida_brutal' }],
    spriteIdle: '🦖',
  },

  // === Linha 2: Herrerassauro → Ceratossauro → Tiranossauro (terra+fogo, força) ===
  herrerasaurus: {
    id: 'herrerasaurus',
    nome: 'Herrerassauro',
    era: 'triassico',
    estagio: 1,
    tipos: ['terra', 'fogo'],
    statsBase: { hp: 40, atk: 32, def: 26, spd: 28, instinto: 22 },
    movesIniciais: ['mordida', 'bafo_quente'],
    movesPorNivel: [{ nivel: 3, moveId: 'chifrada' }],
    spriteIdle: '🦂',
    ramos: [
      {
        toSpeciesId: 'ceratosaurus',
        requisitos: [{ kind: 'level', value: 5 }],
        rotulo: 'Evoluir para Ceratossauro (predador)',
      },
    ],
  },
  ceratosaurus: {
    id: 'ceratosaurus',
    nome: 'Ceratossauro',
    era: 'jurassico',
    estagio: 2,
    tipos: ['terra', 'fogo'],
    statsBase: { hp: 64, atk: 52, def: 42, spd: 40, instinto: 36 },
    movesIniciais: ['mordida', 'bafo_quente', 'chifrada'],
    movesPorNivel: [
      { nivel: 8, moveId: 'mordida_feroz' },
      { nivel: 10, moveId: 'lava_jorrante' },
    ],
    spriteIdle: '🐲',
    ramos: [
      {
        toSpeciesId: 'tyrannosaurus',
        requisitos: [{ kind: 'level', value: 12 }],
        rotulo: 'Evoluir para Tiranossauro (rei dos predadores)',
      },
    ],
  },
  tyrannosaurus: {
    id: 'tyrannosaurus',
    nome: 'Tiranossauro',
    era: 'cretaceo',
    estagio: 3,
    tipos: ['terra', 'fogo'],
    statsBase: { hp: 92, atk: 84, def: 60, spd: 46, instinto: 48 },
    movesIniciais: ['mordida_feroz', 'lava_jorrante', 'rugido'],
    movesPorNivel: [{ nivel: 16, moveId: 'investida_brutal' }],
    spriteIdle: '👹',
  },

  // === Linha 3: Celofise → Dilofossauro → Espinossauro (veneno, caça) ===
  coelophysis: {
    id: 'coelophysis',
    nome: 'Celofise',
    era: 'triassico',
    estagio: 1,
    tipos: ['veneno'],
    statsBase: { hp: 28, atk: 34, def: 18, spd: 34, instinto: 26 },
    movesIniciais: ['mordida', 'cuspe_acido'],
    movesPorNivel: [{ nivel: 3, moveId: 'garra' }],
    spriteIdle: '🐍',
    ramos: [
      {
        toSpeciesId: 'dilophosaurus',
        requisitos: [{ kind: 'level', value: 5 }],
        rotulo: 'Evoluir para Dilofossauro (caçador)',
      },
    ],
  },
  dilophosaurus: {
    id: 'dilophosaurus',
    nome: 'Dilofossauro',
    era: 'jurassico',
    estagio: 2,
    tipos: ['veneno'],
    statsBase: { hp: 46, atk: 54, def: 30, spd: 52, instinto: 42 },
    movesIniciais: ['mordida', 'cuspe_acido', 'rugido'],
    movesPorNivel: [
      { nivel: 8, moveId: 'presa_toxica' },
      { nivel: 10, moveId: 'garra' },
    ],
    spriteIdle: '🦠',
    ramos: [
      {
        toSpeciesId: 'spinosaurus',
        requisitos: [{ kind: 'level', value: 12 }],
        rotulo: 'Evoluir para Espinossauro (apex aquático)',
      },
    ],
  },
  spinosaurus: {
    id: 'spinosaurus',
    nome: 'Espinossauro',
    era: 'cretaceo',
    estagio: 3,
    tipos: ['veneno', 'agua'],
    statsBase: { hp: 88, atk: 76, def: 58, spd: 56, instinto: 56 },
    movesIniciais: ['presa_toxica', 'jato_dagua', 'rugido'],
    movesPorNivel: [{ nivel: 16, moveId: 'tsunami' }],
    spriteIdle: '🦑',
  },

  // === Linha 4: Notossauro → Plesiossauro → Mosassauro (agua) ===
  nothosaurus: {
    id: 'nothosaurus',
    nome: 'Notossauro',
    era: 'triassico',
    estagio: 1,
    tipos: ['agua'],
    statsBase: { hp: 34, atk: 26, def: 24, spd: 30, instinto: 26 },
    movesIniciais: ['mordida', 'jato_dagua'],
    movesPorNivel: [{ nivel: 4, moveId: 'cuspe_acido' }],
    spriteIdle: '🐢',
    ramos: [
      {
        toSpeciesId: 'plesiosaurus',
        requisitos: [{ kind: 'level', value: 5 }],
        rotulo: 'Evoluir para Plesiossauro',
      },
    ],
  },
  plesiosaurus: {
    id: 'plesiosaurus',
    nome: 'Plesiossauro',
    era: 'jurassico',
    estagio: 2,
    tipos: ['agua'],
    statsBase: { hp: 58, atk: 46, def: 40, spd: 48, instinto: 42 },
    movesIniciais: ['mordida', 'jato_dagua', 'mordida_feroz'],
    movesPorNivel: [{ nivel: 9, moveId: 'tsunami' }],
    spriteIdle: '🐊',
    ramos: [
      {
        toSpeciesId: 'mosasaurus',
        requisitos: [{ kind: 'level', value: 12 }],
        rotulo: 'Evoluir para Mosassauro (terror dos mares)',
      },
    ],
  },
  mosasaurus: {
    id: 'mosasaurus',
    nome: 'Mosassauro',
    era: 'cretaceo',
    estagio: 3,
    tipos: ['agua'],
    statsBase: { hp: 90, atk: 74, def: 62, spd: 60, instinto: 54 },
    movesIniciais: ['tsunami', 'mordida_feroz', 'jato_dagua'],
    movesPorNivel: [{ nivel: 16, moveId: 'investida_brutal' }],
    spriteIdle: '🐋',
  },

  // === Linha 5: Pterodáctilo → Pteranodonte → Quetzalcoatlus (voador) ===
  pterodactylus: {
    id: 'pterodactylus',
    nome: 'Pterodáctilo',
    era: 'triassico',
    estagio: 1,
    tipos: ['voador'],
    statsBase: { hp: 26, atk: 26, def: 16, spd: 42, instinto: 30 },
    movesIniciais: ['bico_perfurante', 'garra'],
    movesPorNivel: [{ nivel: 4, moveId: 'canto_aterrorizante' }],
    spriteIdle: '🦅',
    ramos: [
      {
        toSpeciesId: 'pteranodon',
        requisitos: [{ kind: 'level', value: 5 }],
        rotulo: 'Evoluir para Pteranodonte',
      },
    ],
  },
  pteranodon: {
    id: 'pteranodon',
    nome: 'Pteranodonte',
    era: 'jurassico',
    estagio: 2,
    tipos: ['voador'],
    statsBase: { hp: 44, atk: 46, def: 30, spd: 62, instinto: 46 },
    movesIniciais: ['bico_perfurante', 'garra', 'canto_aterrorizante'],
    movesPorNivel: [{ nivel: 9, moveId: 'mergulho_aereo' }],
    spriteIdle: '🦇',
    ramos: [
      {
        toSpeciesId: 'quetzalcoatlus',
        requisitos: [{ kind: 'level', value: 12 }],
        rotulo: 'Evoluir para Quetzalcoatlus (titã alado)',
      },
    ],
  },
  quetzalcoatlus: {
    id: 'quetzalcoatlus',
    nome: 'Quetzalcoatlus',
    era: 'cretaceo',
    estagio: 3,
    tipos: ['voador'],
    statsBase: { hp: 76, atk: 70, def: 50, spd: 88, instinto: 60 },
    movesIniciais: ['mergulho_aereo', 'bico_perfurante', 'canto_aterrorizante'],
    movesPorNivel: [{ nivel: 16, moveId: 'investida_brutal' }],
    spriteIdle: '🦤',
  },

  // === Linha 6: Escutossauro → Estegossauro → Anquilossauro (terra, tanque) ===
  scutosaurus: {
    id: 'scutosaurus',
    nome: 'Escutossauro',
    era: 'triassico',
    estagio: 1,
    tipos: ['terra'],
    statsBase: { hp: 46, atk: 22, def: 36, spd: 16, instinto: 18 },
    movesIniciais: ['chifrada', 'mordida'],
    movesPorNivel: [{ nivel: 4, moveId: 'tremor' }],
    spriteIdle: '🦔',
    ramos: [
      {
        toSpeciesId: 'stegosaurus',
        requisitos: [{ kind: 'level', value: 5 }],
        rotulo: 'Evoluir para Estegossauro',
      },
    ],
  },
  stegosaurus: {
    id: 'stegosaurus',
    nome: 'Estegossauro',
    era: 'jurassico',
    estagio: 2,
    tipos: ['terra'],
    statsBase: { hp: 72, atk: 42, def: 60, spd: 22, instinto: 28 },
    movesIniciais: ['chifrada', 'tremor', 'mordida'],
    movesPorNivel: [{ nivel: 9, moveId: 'investida_brutal' }],
    spriteIdle: '🦛',
    ramos: [
      {
        toSpeciesId: 'ankylosaurus',
        requisitos: [{ kind: 'level', value: 12 }],
        rotulo: 'Evoluir para Anquilossauro (fortaleza viva)',
      },
    ],
  },
  ankylosaurus: {
    id: 'ankylosaurus',
    nome: 'Anquilossauro',
    era: 'cretaceo',
    estagio: 3,
    tipos: ['terra'],
    statsBase: { hp: 110, atk: 62, def: 92, spd: 32, instinto: 42 },
    movesIniciais: ['investida_brutal', 'tremor', 'chifrada'],
    movesPorNivel: [{ nivel: 16, moveId: 'rugido' }],
    spriteIdle: '🐘',
  },

  // === Linha 7: Compsognato → Velociraptor → Utahraptor (terra, raptor) ===
  compsognathus: {
    id: 'compsognathus',
    nome: 'Compsognato',
    era: 'triassico',
    estagio: 1,
    tipos: ['terra'],
    statsBase: { hp: 24, atk: 30, def: 16, spd: 44, instinto: 28 },
    movesIniciais: ['garra', 'mordida'],
    movesPorNivel: [{ nivel: 4, moveId: 'mordida_feroz' }],
    spriteIdle: '🐓',
    ramos: [
      {
        toSpeciesId: 'velociraptor',
        requisitos: [{ kind: 'level', value: 5 }],
        rotulo: 'Evoluir para Velociraptor',
      },
    ],
  },
  velociraptor: {
    id: 'velociraptor',
    nome: 'Velociraptor',
    era: 'jurassico',
    estagio: 2,
    tipos: ['terra'],
    statsBase: { hp: 42, atk: 56, def: 30, spd: 68, instinto: 44 },
    movesIniciais: ['garra', 'mordida_feroz', 'rugido'],
    movesPorNivel: [{ nivel: 9, moveId: 'investida_brutal' }],
    spriteIdle: '🦊',
    ramos: [
      {
        toSpeciesId: 'utahraptor',
        requisitos: [{ kind: 'level', value: 12 }],
        rotulo: 'Evoluir para Utahraptor (raptor alfa)',
      },
    ],
  },
  utahraptor: {
    id: 'utahraptor',
    nome: 'Utahraptor',
    era: 'cretaceo',
    estagio: 3,
    tipos: ['terra'],
    statsBase: { hp: 74, atk: 88, def: 54, spd: 90, instinto: 58 },
    movesIniciais: ['investida_brutal', 'mordida_feroz', 'garra'],
    movesPorNivel: [{ nivel: 16, moveId: 'rugido' }],
    spriteIdle: '🐺',
  },

  // === Linha 8: Plateossauro → Diplodoco → Braquiossauro (terra, herbívoro gigante) ===
  plateosaurus: {
    id: 'plateosaurus',
    nome: 'Plateossauro',
    era: 'triassico',
    estagio: 1,
    tipos: ['terra'],
    statsBase: { hp: 44, atk: 24, def: 28, spd: 20, instinto: 22 },
    movesIniciais: ['chifrada', 'mordida'],
    movesPorNivel: [{ nivel: 4, moveId: 'tremor' }],
    spriteIdle: '🐂',
    ramos: [
      {
        toSpeciesId: 'diplodocus',
        requisitos: [{ kind: 'level', value: 5 }],
        rotulo: 'Evoluir para Diplodoco',
      },
    ],
  },
  diplodocus: {
    id: 'diplodocus',
    nome: 'Diplodoco',
    era: 'jurassico',
    estagio: 2,
    tipos: ['terra'],
    statsBase: { hp: 78, atk: 44, def: 48, spd: 28, instinto: 30 },
    movesIniciais: ['chifrada', 'tremor', 'mordida'],
    movesPorNivel: [{ nivel: 9, moveId: 'investida_brutal' }],
    spriteIdle: '🦣',
    ramos: [
      {
        toSpeciesId: 'brachiosaurus',
        requisitos: [{ kind: 'level', value: 12 }],
        rotulo: 'Evoluir para Braquiossauro (colosso)',
      },
    ],
  },
  brachiosaurus: {
    id: 'brachiosaurus',
    nome: 'Braquiossauro',
    era: 'cretaceo',
    estagio: 3,
    tipos: ['terra'],
    statsBase: { hp: 120, atk: 64, def: 72, spd: 38, instinto: 44 },
    movesIniciais: ['investida_brutal', 'tremor', 'chifrada'],
    movesPorNivel: [{ nivel: 16, moveId: 'rugido' }],
    spriteIdle: '🦕',
  },

  // === Linha 9: Dimetrodon → Alossauro → Giganotossauro (fogo, apex) ===
  dimetrodon: {
    id: 'dimetrodon',
    nome: 'Dimetrodon',
    era: 'triassico',
    estagio: 1,
    tipos: ['fogo'],
    statsBase: { hp: 36, atk: 34, def: 22, spd: 26, instinto: 24 },
    movesIniciais: ['mordida', 'bafo_quente'],
    movesPorNivel: [{ nivel: 4, moveId: 'mordida_feroz' }],
    spriteIdle: '🐡',
    ramos: [
      {
        toSpeciesId: 'allosaurus',
        requisitos: [{ kind: 'level', value: 5 }],
        rotulo: 'Evoluir para Alossauro',
      },
    ],
  },
  allosaurus: {
    id: 'allosaurus',
    nome: 'Alossauro',
    era: 'jurassico',
    estagio: 2,
    tipos: ['fogo', 'terra'],
    statsBase: { hp: 60, atk: 60, def: 40, spd: 44, instinto: 38 },
    movesIniciais: ['mordida_feroz', 'bafo_quente', 'rugido'],
    movesPorNivel: [{ nivel: 9, moveId: 'lava_jorrante' }],
    spriteIdle: '🐗',
    ramos: [
      {
        toSpeciesId: 'giganotosaurus',
        requisitos: [{ kind: 'level', value: 12 }],
        rotulo: 'Evoluir para Giganotossauro (caçador gigante)',
      },
    ],
  },
  giganotosaurus: {
    id: 'giganotosaurus',
    nome: 'Giganotossauro',
    era: 'cretaceo',
    estagio: 3,
    tipos: ['fogo', 'terra'],
    statsBase: { hp: 96, atk: 92, def: 58, spd: 50, instinto: 50 },
    movesIniciais: ['lava_jorrante', 'mordida_feroz', 'rugido'],
    movesPorNivel: [{ nivel: 16, moveId: 'investida_brutal' }],
    spriteIdle: '🐉',
  },

  // === Linha 10: Heterodontossauro → Iguanodonte → Parassaurolofo (terra+voador, versátil) ===
  heterodontosaurus: {
    id: 'heterodontosaurus',
    nome: 'Heterodontossauro',
    era: 'triassico',
    estagio: 1,
    tipos: ['terra'],
    statsBase: { hp: 30, atk: 26, def: 22, spd: 34, instinto: 30 },
    movesIniciais: ['mordida', 'garra'],
    movesPorNivel: [{ nivel: 4, moveId: 'bico_perfurante' }],
    spriteIdle: '🦃',
    ramos: [
      {
        toSpeciesId: 'iguanodon',
        requisitos: [{ kind: 'level', value: 5 }],
        rotulo: 'Evoluir para Iguanodonte',
      },
    ],
  },
  iguanodon: {
    id: 'iguanodon',
    nome: 'Iguanodonte',
    era: 'jurassico',
    estagio: 2,
    tipos: ['terra'],
    statsBase: { hp: 56, atk: 48, def: 42, spd: 44, instinto: 40 },
    movesIniciais: ['mordida_feroz', 'chifrada', 'bico_perfurante'],
    movesPorNivel: [{ nivel: 9, moveId: 'canto_aterrorizante' }],
    spriteIdle: '🦩',
    ramos: [
      {
        toSpeciesId: 'parasaurolophus',
        requisitos: [{ kind: 'level', value: 12 }],
        rotulo: 'Evoluir para Parassaurolofo',
      },
    ],
  },
  parasaurolophus: {
    id: 'parasaurolophus',
    nome: 'Parassaurolofo',
    era: 'cretaceo',
    estagio: 3,
    tipos: ['terra', 'voador'],
    statsBase: { hp: 84, atk: 66, def: 60, spd: 64, instinto: 56 },
    movesIniciais: ['canto_aterrorizante', 'mordida_feroz', 'bico_perfurante'],
    movesPorNivel: [{ nivel: 16, moveId: 'mergulho_aereo' }],
    spriteIdle: '🦚',
  },
};

export const STARTERS: string[] = ['eoraptor', 'herrerasaurus', 'coelophysis'];

export function getSpecies(id: string): Species {
  const sp = SPECIES[id];
  if (!sp) throw new Error(`Species not found: ${id}`);
  return sp;
}

export function getStage1Species(): Species[] {
  return Object.values(SPECIES).filter((s) => s.estagio === 1);
}
