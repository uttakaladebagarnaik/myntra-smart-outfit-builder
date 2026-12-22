import { PRODUCTS } from '../data/products';
import type { Occasion, Product, StylistMessage } from '../types';
import { formatINR } from './format';

function detectOccasion(query: string): Occasion {
  const lower = query.toLowerCase();
  if (/(party|club|cocktail|night|date|evening|reception|dinner)/.test(lower)) {
    return 'Party';
  }
  if (/(office|work|formal|interview|meeting|corporate|blazer|business)/.test(lower)) {
    return 'Office';
  }
  if (/(ethnic|festive|diwali|kurta|puja|traditional|wedding|sangeet|palazzo|indian)/.test(lower)) {
    return 'Ethnic';
  }
  return 'Casual';
}

function detectBudget(query: string): number | null {
  const cleaned = query.replace(/,/g, '');
  const match = cleaned.match(
    /(?:under|below|within|budget|max|<=|less than|around)?\s*₹?\s*(\d{4,5})\b/i
  );
  if (!match) return null;
  const num = Number(match[1]);
  return Number.isFinite(num) && num >= 1000 ? num : null;
}

function pickBestCombination(
  occasion: Occasion,
  budget: number | null
): {
  top: Product;
  bottom: Product;
  extra: Product;
  withinBudget: boolean;
} {
  const tops = PRODUCTS.filter((p) => p.category === 'Tops');
  const bottoms = PRODUCTS.filter((p) => p.category === 'Bottoms');
  const extras = PRODUCTS.filter(
    (p) => p.category === 'Footwear' || p.category === 'Accessories'
  );

  let bestCombo: {
    top: Product;
    bottom: Product;
    extra: Product;
    score: number;
    withinBudget: boolean;
  } | null = null;

  for (const top of tops) {
    for (const bottom of bottoms) {
      for (const extra of extras) {
        const subtotal = top.price + bottom.price + extra.price;
        const discounted = Math.round(subtotal * 0.9);
        const matchCount =
          (top.occasion === occasion ? 1 : 0) +
          (bottom.occasion === occasion ? 1 : 0) +
          (extra.occasion === occasion ? 1 : 0);

        const withinBudget = budget ? discounted <= budget || subtotal <= budget : true;
        let score = matchCount * 25 + (top.rating + bottom.rating + extra.rating) * 2;

        if (budget) {
          if (discounted <= budget) {
            score += 40 - (budget - discounted) * 0.005;
          } else {
            score -= (discounted - budget) * 0.05;
          }
        }

        if (!bestCombo || score > bestCombo.score) {
          bestCombo = { top, bottom, extra, score, withinBudget };
        }
      }
    }
  }

  return bestCombo
    ? {
        top: bestCombo.top,
        bottom: bestCombo.bottom,
        extra: bestCombo.extra,
        withinBudget: bestCombo.withinBudget,
      }
    : { top: tops[0], bottom: bottoms[0], extra: extras[0], withinBudget: true };
}

const STYLING_NOTES: Record<Occasion, string> = {
  Party: 'Dark fluid fabrics paired with clean metallic accents for an understated evening look.',
  Office: 'Crisp tailoring and cushioned footwear designed for long workdays.',
  Ethnic: 'Breathable festive weaves finished with subtle zari detail.',
  Casual: 'Relaxed everyday staples that layer easily from morning to evening.',
};

const OCCASION_TITLES: Record<Occasion, string> = {
  Party: 'Evening Edit',
  Office: 'Workwear Set',
  Ethnic: 'Festive Pairing',
  Casual: 'Everyday Look',
};

export function generateStylistReply(userText: string): StylistMessage {
  const occasion = detectOccasion(userText);
  const budget = detectBudget(userText);
  const { top, bottom, extra, withinBudget } = pickBestCombination(occasion, budget);

  const totalPrice = top.price + bottom.price + extra.price;
  const discountedPrice = Math.round(totalPrice * 0.9);

  let intro = `Here is a ${occasion.toLowerCase()} pairing from our current catalog`;
  if (budget) {
    intro += withinBudget
      ? `, within your ${formatINR(budget)} budget after the 10% bundle discount.`
      : ` — our closest pairing to ${formatINR(budget)} after the 10% bundle discount.`;
  } else {
    intro += `, with 10% off when bought together.`;
  }

  return {
    id: `bot-${Date.now()}-${Math.random()}`,
    sender: 'bot',
    text: intro,
    timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    recommendation: {
      title: OCCASION_TITLES[occasion],
      occasion,
      topId: top.id,
      bottomId: bottom.id,
      footwearOrAccessoryId: extra.id,
      totalPrice,
      discountedPrice,
      note: STYLING_NOTES[occasion],
    },
  };
}
