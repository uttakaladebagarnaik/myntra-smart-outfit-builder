export type Category = 'Tops' | 'Bottoms' | 'Footwear' | 'Accessories';

export type Occasion = 'Casual' | 'Ethnic' | 'Party' | 'Office';

export type Size = 'S' | 'M' | 'L' | 'XL';

export type PreferredFit = 'Slim' | 'Regular' | 'Relaxed';

export type NavTab = 'catalog' | 'builder' | 'size-advisor' | 'cart' | 'insights';

export type FeedbackReason =
  | 'Perfect Fit'
  | 'Too Tight'
  | 'Too Loose'
  | 'Color Mismatch'
  | "Style Didn't Match";

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Category;
  occasion: Occasion;
  price: number;
  mrp: number;
  rating: number;
  ratingCount: number;
  sizes: Size[];
  color: string;
  image: string;
  description: string;
  fabric: string;
  fitNote: string;
  tags: string[];
}

export interface OutfitSelection {
  top: string | null;
  bottom: string | null;
  footwearOrAccessory: string | null;
}

export interface SavedOutfit {
  id: string;
  name: string;
  topId: string | null;
  bottomId: string | null;
  footwearOrAccessoryId: string | null;
  totalPrice: number;
  discountedPrice: number;
  occasion: Occasion;
  createdAt: string;
  saves: number;
}

export interface SizeProfile {
  heightCm: number;
  weightKg: number;
  preferredFit: PreferredFit;
}

export interface SizeRecommendation {
  size: Size;
  confidence: number;
  bmi: number;
  explanation: string;
  fitSummary: string;
  alternatives: { size: Size; note: string }[];
}

export interface CartItem {
  productId: string;
  size: Size;
  quantity: number;
  fitConfidence?: number;
}

export interface OrderFeedback {
  id: string;
  orderId: string;
  reason: FeedbackReason;
  comment: string;
  sizePurchased: Size;
  submittedAt: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  customerName: string;
  email: string;
  address: string;
  city: string;
  pincode: string;
  paymentMethod: 'UPI' | 'Card' | 'COD';
  avgFitConfidence: number;
  createdAt: string;
  feedbackSubmitted?: boolean;
}

export interface ToastMessage {
  id: string;
  text: string;
  type?: 'success' | 'info' | 'warning';
  actionLabel?: string;
  onAction?: () => void;
}

export interface StylistMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: string;
  recommendation?: {
    title: string;
    occasion: Occasion;
    topId: string;
    bottomId: string;
    footwearOrAccessoryId: string;
    totalPrice: number;
    discountedPrice: number;
    note: string;
  };
}
