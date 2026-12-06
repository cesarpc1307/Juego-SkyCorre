import type {
  CollectibleType,
  LeaderBreed,
  LevelDefinition,
  PupBreed,
  ScenarioId,
} from './types';

/**
 * CAPA 5A (Fase 2): Sistema de Niveles, Velocidad Progresiva y Catálogo de Objetos
 */
export const GRID_COLS = 20;
export const GRID_ROWS = 14;
export const CELL_SIZE = 44;

export interface LeaderBreedSpec {
  id: LeaderBreed;
  name: string;
  shortName: string;
  trait: string;
}

export const LEADER_BREEDS: LeaderBreed[] = [
  'poodle',
  'golden',
  'husky',
  'pug',
  'corgi',
  'hound',
];

export const LEADER_BREED_SPECS: Record<LeaderBreed, LeaderBreedSpec> = {
  poodle: {
    id: 'poodle',
    name: 'Sky · French Poodle Blanca',
    shortName: 'Sky (Poodle)',
    trait: 'Pompones blancos esponjosos, copete rizado y collar azul cielo',
  },
  golden: {
    id: 'golden',
    name: 'Golden Retriever',
    shortName: 'Golden',
    trait: 'Pelaje dorado brillante, sonrisa dulce y orejas suaves caídas',
  },
  husky: {
    id: 'husky',
    name: 'Husky Siberiano',
    shortName: 'Husky',
    trait: 'Máscara blanca y gris, orejas puntiagudas y ojos azul hielo',
  },
  pug: {
    id: 'pug',
    name: 'Pug Carlino',
    shortName: 'Pug',
    trait: 'Hocico oscuro chato, arruguitas simpáticas y orejas de terciopelo',
  },
  corgi: {
    id: 'corgi',
    name: 'Corgi Galés',
    shortName: 'Corgi',
    trait: 'Pelaje naranja con antifaz blanco y orejas grandes erguidas',
  },
  hound: {
    id: 'hound',
    name: 'Beagle Clásico',
    shortName: 'Beagle',
    trait: 'Pelaje canela y caoba con orejas largas rastreadoras',
  },
};

export const PUP_BREEDS: PupBreed[] = [
  'spotted',
  'golden',
  'chocolate',
  'terrier',
  'corgi',
];

export const PUP_COLLAR_COLORS = [
  '#DC2626',
  '#2563EB',
  '#059669',
  '#D97706',
  '#7C3AED',
];

export interface CollectibleSpec {
  type: CollectibleType;
  name: string;
  points: number;
  growth: number;
  effectDescription: string;
}

export const COLLECTIBLE_SPECS: Record<CollectibleType, CollectibleSpec> = {
  bone: {
    type: 'bone',
    name: 'Hueso Sabroso',
    points: 10,
    growth: 1,
    effectDescription: 'Suma 1 amigo perrito a la fila',
  },
  duck: {
    type: 'duck',
    name: 'Patito de Hule',
    points: 25,
    growth: 1,
    effectDescription: '¡Guau feliz! +15 pts extra y ladrido musical',
  },
  frisbee: {
    type: 'frisbee',
    name: 'Frisbee Veloz',
    points: 30,
    growth: 1,
    effectDescription: 'Acelera al perrito líder y duplica puntos por 4.5s',
  },
  teddy: {
    type: 'teddy',
    name: 'Osito de Peluche',
    points: 40,
    growth: 2,
    effectDescription: 'Suma 2 amigos y relaja el paso por 5s',
  },
  heart: {
    type: 'heart',
    name: 'Corazón de Vida',
    points: 20,
    growth: 0,
    effectDescription: 'Aparece al quedar 1 vida para recuperar hasta 3',
  },
};

export const BASE_LEVELS: LevelDefinition[] = [
  {
    level: 1,
    scenario: 'garden',
    title: 'Mañana en el Jardín',
    stepIntervalMs: 255,
    targetItems: 5,
    mudCount: 0,
    specialSpawnChance: 0.28,
  },
  {
    level: 2,
    scenario: 'garden',
    title: 'Jardín con Charcos',
    stepIntervalMs: 235,
    targetItems: 6,
    mudCount: 3,
    specialSpawnChance: 0.35,
  },
  {
    level: 3,
    scenario: 'park',
    title: 'Feria del Parque',
    stepIntervalMs: 215,
    targetItems: 7,
    mudCount: 5,
    specialSpawnChance: 0.42,
  },
  {
    level: 4,
    scenario: 'park',
    title: 'Carrusel Acelerado',
    stepIntervalMs: 198,
    targetItems: 8,
    mudCount: 7,
    specialSpawnChance: 0.46,
  },
  {
    level: 5,
    scenario: 'beach',
    title: 'Brisa de la Playa',
    stepIntervalMs: 182,
    targetItems: 9,
    mudCount: 8,
    specialSpawnChance: 0.5,
  },
  {
    level: 6,
    scenario: 'beach',
    title: 'Marea Rápida',
    stepIntervalMs: 168,
    targetItems: 10,
    mudCount: 10,
    specialSpawnChance: 0.52,
  },
];

export function getLevelDefinition(
  levelNumber: number,
  preferredStartScenario?: ScenarioId
): LevelDefinition {
  if (levelNumber <= BASE_LEVELS.length) {
    const base = BASE_LEVELS[levelNumber - 1];
    if (levelNumber === 1 && preferredStartScenario) {
      const scenarioTitles: Record<ScenarioId, string> = {
        garden: 'Mañana en el Jardín',
        park: 'Feria del Parque',
        beach: 'Brisa de la Playa',
      };
      return {
        ...base,
        scenario: preferredStartScenario,
        title: scenarioTitles[preferredStartScenario],
      };
    }
    return base;
  }

  const cycle: ScenarioId[] = ['garden', 'park', 'beach'];
  const scenario = cycle[(levelNumber - 1) % cycle.length];
  const scenarioNames: Record<ScenarioId, string> = {
    garden: 'Jardín Maestro',
    park: 'Parque Nocturno',
    beach: 'Playa Infinita',
  };

  return {
    level: levelNumber,
    scenario,
    title: `${scenarioNames[scenario]} · Nv. ${levelNumber}`,
    stepIntervalMs: Math.max(135, 168 - (levelNumber - 6) * 5),
    targetItems: 10 + (levelNumber - 6) * 2,
    mudCount: Math.min(14, 10 + (levelNumber - 6)),
    specialSpawnChance: 0.55,
  };
}
