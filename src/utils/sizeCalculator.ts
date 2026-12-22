import type { PreferredFit, Product, Size, SizeProfile, SizeRecommendation } from '../types';

const SIZE_ORDER: Size[] = ['S', 'M', 'L', 'XL'];

const SIZE_CENTERS = [
  { size: 'S' as Size, center: 20.2, min: 0, max: 21.8 },
  { size: 'M' as Size, center: 23.0, min: 21.8, max: 24.8 },
  { size: 'L' as Size, center: 26.2, min: 24.8, max: 28.0 },
  { size: 'XL' as Size, center: 29.8, min: 28.0, max: 60.0 },
];

const FIT_OFFSET: Record<PreferredFit, number> = {
  Slim: -0.9,
  Regular: 0,
  Relaxed: 1.15,
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function calculateSizeRecommendation(
  profile: SizeProfile,
  product?: Product | null
): SizeRecommendation {
  const heightM = clamp(profile.heightCm, 140, 210) / 100;
  const weightKg = clamp(profile.weightKg, 40, 140);
  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));

  // Height nudge: taller builds typically need slightly longer torso/sleeve sizing
  const heightAdjustment = (profile.heightCm - 170) * 0.04;
  // Garment-specific subtle bias
  const garmentAdjustment = product
    ? product.fitNote.toLowerCase().includes('size up')
      ? 0.55
      : product.fitNote.toLowerCase().includes('size down')
        ? -0.45
        : product.fitNote.toLowerCase().includes('relaxed')
          ? -0.2
          : 0
    : 0;

  const adjustedScore = bmi + heightAdjustment + FIT_OFFSET[profile.preferredFit] + garmentAdjustment;

  let matchedBand = SIZE_CENTERS.find(
    (band) => adjustedScore >= band.min && adjustedScore < band.max
  ) ?? SIZE_CENTERS[SIZE_CENTERS.length - 1];

  let size = matchedBand.size;
  let stockFallbackNote = '';

  // Respect product stock availability if checking a specific product
  if (product && !product.sizes.includes(size)) {
    const targetIdx = SIZE_ORDER.indexOf(size);
    const closestAvailable = [...product.sizes].sort(
      (a, b) => Math.abs(SIZE_ORDER.indexOf(a) - targetIdx) - Math.abs(SIZE_ORDER.indexOf(b) - targetIdx)
    )[0];
    if (closestAvailable) {
      stockFallbackNote = ` Your ideal ${size} is currently out of stock for this item, so ${closestAvailable} is the closest available match.`;
      size = closestAvailable;
      matchedBand = SIZE_CENTERS.find((b) => b.size === size) ?? matchedBand;
    }
  }

  // Distance from band center translates to realistic confidence % (79% - 97%)
  const distanceFromCenter = Math.abs(adjustedScore - matchedBand.center);
  let confidence = Math.round(clamp(97 - distanceFromCenter * 5.2, 79, 97));
  if (stockFallbackNote) {
    confidence = Math.max(76, confidence - 8);
  }

  const fitSummary =
    profile.preferredFit === 'Slim'
      ? 'Close-to-body tailored contour across chest and shoulders.'
      : profile.preferredFit === 'Relaxed'
        ? 'Extra ease through torso, sleeves, and waist for breathable movement.'
        : 'Balanced everyday drape — neither tight nor overly boxy.';

  const explanationParts = [
    `Based on ${profile.heightCm} cm height, ${profile.weightKg} kg weight (BMI ${bmi}), and a ${profile.preferredFit} fit preference, Size ${size} offers the strongest shoulder-to-waist alignment.`,
  ];

  if (product) {
    explanationParts.push(`For ${product.brand}'s ${product.name}: ${product.fitNote}`);
  }
  if (stockFallbackNote) {
    explanationParts.push(stockFallbackNote.trim());
  }

  const currentIdx = SIZE_ORDER.indexOf(size);
  const alternatives: { size: Size; note: string }[] = [];
  if (currentIdx > 0) {
    alternatives.push({
      size: SIZE_ORDER[currentIdx - 1],
      note: 'Snugger, more contoured silhouette',
    });
  }
  if (currentIdx < SIZE_ORDER.length - 1) {
    alternatives.push({
      size: SIZE_ORDER[currentIdx + 1],
      note: 'Looser drape with layering room',
    });
  }

  return {
    size,
    confidence,
    bmi,
    explanation: explanationParts.join(' '),
    fitSummary,
    alternatives,
  };
}

export const SIZE_GUIDE_ROWS: Array<{
  size: Size;
  chest: string;
  waist: string;
  height: string;
  weight: string;
}> = [
  { size: 'S', chest: '36–38 in', waist: '28–30 in', height: '158–170 cm', weight: '48–60 kg' },
  { size: 'M', chest: '38–40 in', waist: '31–33 in', height: '166–178 cm', weight: '61–72 kg' },
  { size: 'L', chest: '40–42 in', waist: '34–36 in', height: '172–184 cm', weight: '73–85 kg' },
  { size: 'XL', chest: '43–45 in', waist: '37–40 in', height: '176–192 cm', weight: '86–102 kg' },
];
