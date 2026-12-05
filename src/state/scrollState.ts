export interface ScrollState {
  /** Normalized overall scroll progress from 0 to 1 */
  progress: number;
  /** Current stage index */
  stage: number;
  /** Normalized mouse coordinates (-1 to 1) for subtle 3D parallax */
  mouseX: number;
  mouseY: number;
  /** Reduced motion preference */
  reducedMotion: boolean;
}

export const scrollState: ScrollState = {
  progress: 0,
  stage: 0,
  mouseX: 0,
  mouseY: 0,
  reducedMotion: false,
};

export const AURELLE_STAGE_COLORS = [
  '#F5F0E7', // 0: Hero - Soft Warm Ivory
  '#F9F4EC', // 1: Stage 1 Floating Soap - Creamy Champagne
  '#DCEEF0', // 2: Stage 2 Falling Toward Water - Light Aqua Mist
  '#B8DDE0', // 3: Stage 3 Water Impact - Crystal Aqua Blue
  '#9ECDD4', // 4: Stage 4 Underwater - Deep Serene Aqua
  '#F4F8F9', // 5: Stage 5 Foam Explosion - Silky White Pearl
  '#FBF3E8', // 6: WOW Reveal - Golden Champagne Ivory
  '#A7B49A', // 7: Ingredients - Soft Botanical Sage
  '#E8DCC8', // 8: Our Story - Champagne Beige
  '#F5F0E7', // 9: Collection & 3D Showcase - Warm Ivory
  '#F9F4EC', // 10: Testimonials & Final - Warm Ivory
];

export interface SoapProduct {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  price: number;
  weight: string;
  color: string;
  accentColor: string;
  notes: string[];
}

export const AURELLE_PRODUCTS: SoapProduct[] = [
  {
    id: 'aurelle-botanical',
    name: 'AURELLE BOTANICAL',
    subtitle: 'Fresh Botanical-Inspired Soap',
    description:
      'Cold-pressed Tuscan olive oil, crushed sage leaf, and alpine aloe vera slow-cured for six weeks for a grounding, mineral-rich cleanse.',
    price: 42,
    weight: '160g / 5.6 oz',
    color: '#EDE7DA',
    accentColor: '#68765A',
    notes: ['Aloe Vera', 'Wild Sage', 'Cold-Pressed Olive'],
  },
  {
    id: 'aurelle-bloom',
    name: 'AURELLE BLOOM',
    subtitle: 'Floral-Inspired Soap',
    description:
      'Delicate French lavender blossom, Damascus rosewater, and raw shea butter whipped into a velvety, calming floral lather.',
    price: 46,
    weight: '160g / 5.6 oz',
    color: '#F3E8E2',
    accentColor: '#C4A46B',
    notes: ['French Lavender', 'Rose Petal', 'Raw Shea Butter'],
  },
  {
    id: 'aurelle-pure',
    name: 'AURELLE PURE',
    subtitle: 'Minimal, Pure-Care Soap',
    description:
      'Unscented virgin coconut milk, botanical squalane, and pure spring water formulated for sensitive skin and weightless hydration.',
    price: 38,
    weight: '160g / 5.6 oz',
    color: '#F7F4EE',
    accentColor: '#A7B49A',
    notes: ['Virgin Coconut', 'Botanical Squalane', 'Spring Water'],
  },
];
