import type { ScenarioId, ScenarioPalette } from './types';

/**
 * CAPA 2 (Fase 1): Escenarios y Paletas Visuales
 * Tres ambientes diferenciados: Jardín Soleado, Parque de Diversiones y Playa.
 */
export const SCENARIOS: Record<ScenarioId, ScenarioPalette> = {
  garden: {
    id: 'garden',
    name: 'Jardín Soleado',
    subtitle: 'Césped fresco, margaritas y cerca de madera',
    tileA: '#8ED06B',
    tileB: '#7EC459',
    borderFrame: '#8B5A2B',
    borderAccent: '#D9A76A',
    ambientGlow: 'rgba(255, 244, 180, 0.22)',
    calloutColor: '#166534',
    mudRim: '#4A2E1B',
    mudFill: '#6E472B',
    mudHighlight: '#916341',
  },
  park: {
    id: 'park',
    name: 'Parque de Diversiones',
    subtitle: 'Adoquines festivos, banderines de feria y confeti',
    tileA: '#F1E6CE',
    tileB: '#E6D8BA',
    borderFrame: '#B91C1C',
    borderAccent: '#F59E0B',
    ambientGlow: 'rgba(254, 215, 170, 0.24)',
    calloutColor: '#9A3412',
    mudRim: '#432B1D',
    mudFill: '#66432E',
    mudHighlight: '#855A3F',
  },
  beach: {
    id: 'beach',
    name: 'Playa',
    subtitle: 'Arena dorada, olas turquesa y conchas marinas',
    tileA: '#F5DC9C',
    tileB: '#ECD089',
    borderFrame: '#0E7490',
    borderAccent: '#38BDF8',
    ambientGlow: 'rgba(254, 249, 195, 0.25)',
    calloutColor: '#0E7490',
    mudRim: '#5C4028',
    mudFill: '#7D5836',
    mudHighlight: '#9C714A',
  },
};

export const SCENARIO_ORDER: ScenarioId[] = ['garden', 'park', 'beach'];
