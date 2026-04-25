/** @typedef {'clay'|'loam'|'sand'|'silt'|'peat'} SoilType */

/**
 * Ideal bands are heuristic (current temperature + recent rain snapshot).
 * @type {Array<{ name: string, tempMin: number, tempMax: number, rainLowMm: number, rainHighMm: number, preferredSoils: SoilType[], waterNeed: 'low'|'medium'|'high' }>}
 */
const CROP_PROFILES = [
  {
    name: 'Rice',
    tempMin: 20,
    tempMax: 35,
    rainLowMm: 0.5,
    rainHighMm: 30,
    preferredSoils: ['clay', 'loam', 'silt'],
    waterNeed: 'high',
  },
  {
    name: 'Maize',
    tempMin: 18,
    tempMax: 32,
    rainLowMm: 0,
    rainHighMm: 15,
    preferredSoils: ['loam', 'silt', 'clay'],
    waterNeed: 'medium',
  },
  {
    name: 'Wheat',
    tempMin: 12,
    tempMax: 25,
    rainLowMm: 0,
    rainHighMm: 8,
    preferredSoils: ['loam', 'clay', 'silt'],
    waterNeed: 'low',
  },
  {
    name: 'Potato',
    tempMin: 15,
    tempMax: 25,
    rainLowMm: 0,
    rainHighMm: 6,
    preferredSoils: ['loam', 'sand', 'silt'],
    waterNeed: 'medium',
  },
  {
    name: 'Tomato',
    tempMin: 18,
    tempMax: 28,
    rainLowMm: 0,
    rainHighMm: 10,
    preferredSoils: ['loam', 'sand'],
    waterNeed: 'medium',
  },
  {
    name: 'Sugarcane',
    tempMin: 24,
    tempMax: 35,
    rainLowMm: 0.5,
    rainHighMm: 25,
    preferredSoils: ['loam', 'clay'],
    waterNeed: 'high',
  },
  {
    name: 'Cotton',
    tempMin: 21,
    tempMax: 35,
    rainLowMm: 0,
    rainHighMm: 12,
    preferredSoils: ['loam', 'sand', 'clay'],
    waterNeed: 'medium',
  },
  {
    name: 'Barley',
    tempMin: 10,
    tempMax: 24,
    rainLowMm: 0,
    rainHighMm: 6,
    preferredSoils: ['loam', 'clay', 'silt'],
    waterNeed: 'low',
  },
  {
    name: 'Soybean',
    tempMin: 20,
    tempMax: 30,
    rainLowMm: 0,
    rainHighMm: 12,
    preferredSoils: ['loam', 'clay'],
    waterNeed: 'medium',
  },
  {
    name: 'Millet',
    tempMin: 20,
    tempMax: 35,
    rainLowMm: 0,
    rainHighMm: 8,
    preferredSoils: ['sand', 'loam'],
    waterNeed: 'low',
  },
];

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function tempScore(tempC, profile) {
  const mid = (profile.tempMin + profile.tempMax) / 2;
  const halfRange = Math.max(1, (profile.tempMax - profile.tempMin) / 2);
  const dist = Math.abs(tempC - mid) / halfRange;
  return clamp(100 - dist * 55, 0, 100);
}

function rainScore(rainMm, profile) {
  const inBand =
    rainMm >= profile.rainLowMm && rainMm <= profile.rainHighMm ? 1 : 0;
  if (inBand) return 100;

  let needBias = 0;
  if (profile.waterNeed === 'high') {
    needBias = rainMm < profile.rainLowMm ? -18 : 8;
  } else if (profile.waterNeed === 'low') {
    needBias = rainMm > profile.rainHighMm ? -12 : 5;
  } else {
    needBias = rainMm < profile.rainLowMm ? -10 : rainMm > profile.rainHighMm ? -8 : 0;
  }

  const distBelow = profile.rainLowMm > 0 ? profile.rainLowMm - rainMm : 0;
  const distAbove = rainMm - profile.rainHighMm;
  const penalty =
    distBelow > 0
      ? Math.min(55, distBelow * 6)
      : distAbove > 0
        ? Math.min(55, distAbove * 4)
        : 0;

  return clamp(100 - penalty + needBias, 0, 100);
}

/** @param {SoilType|string} soil */
function soilBonus(soil, profile) {
  const s = String(soil).toLowerCase();
  return profile.preferredSoils.includes(/** @type {SoilType} */ (s)) ? 6 : 0;
}

/**
 * @param {{ temperatureC: number, rainfallMm: number, soilType: string }} input
 * @returns {{ cropName: string, score: number }[]}
 */
export function scoreCrops(input) {
  const scored = CROP_PROFILES.map((p) => {
    const t = tempScore(input.temperatureC, p);
    const r = rainScore(input.rainfallMm, p);
    const soil = soilBonus(input.soilType, p);
    const score = clamp(0.58 * t + 0.35 * r + soil, 0, 100);
    return { cropName: p.name, score: Math.round(score * 10) / 10 };
  });

  return scored.sort((a, b) => b.score - a.score);
}
