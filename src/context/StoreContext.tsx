import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { PRODUCT_MAP } from '../data/products';
import { SEED_FEEDBACK, SEED_ORDERS, SEED_SAVED_OUTFITS } from '../data/seedData';
import type {
  CartItem,
  FeedbackReason,
  NavTab,
  Occasion,
  Order,
  OrderFeedback,
  OutfitSelection,
  Product,
  SavedOutfit,
  Size,
  SizeProfile,
  ToastMessage,
} from '../types';
import { readStorage, writeStorage } from '../utils/storage';

interface StoreContextValue {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;

  // Outfit Builder
  outfit: OutfitSelection;
  selectForOutfit: (product: Product, silent?: boolean) => void;
  clearOutfitSlot: (slot: keyof OutfitSelection) => void;
  clearOutfit: () => void;
  loadOutfitIds: (ids: { top?: string | null; bottom?: string | null; footwearOrAccessory?: string | null }, switchTab?: boolean) => void;
  savedOutfits: SavedOutfit[];
  saveCurrentOutfit: (name: string) => void;
  deleteSavedOutfit: (id: string) => void;
  incrementOutfitSaveCount: (id: string) => void;

  // Size Advisor & Fit modal
  sizeProfile: SizeProfile;
  setSizeProfile: (profile: SizeProfile) => void;
  recommendedSize: Size | null;
  setRecommendedSize: (size: Size | null) => void;
  lastConfidence: number | null;
  setLastConfidence: (confidence: number | null) => void;
  fitModalProduct: Product | null;
  openFitModal: (product: Product) => void;
  closeFitModal: () => void;

  // Cart & Checkout
  cart: CartItem[];
  cartCount: number;
  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  addToCart: (product: Product, size?: Size, fitConfidence?: number) => void;
  addBundleToCart: (products: Product[], size?: Size) => void;
  updateCartQuantity: (productId: string, size: Size, delta: number) => void;
  removeFromCart: (productId: string, size: Size) => void;
  clearCart: () => void;

  // Orders & Feedback
  orders: Order[];
  feedbackList: OrderFeedback[];
  placeOrder: (customer: {
    customerName: string;
    email: string;
    address: string;
    city: string;
    pincode: string;
    paymentMethod: 'UPI' | 'Card' | 'COD';
  }) => Order;
  submitOrderFeedback: (payload: {
    orderId: string;
    reason: FeedbackReason;
    comment: string;
    sizePurchased: Size;
  }) => void;

  // Catalog Search Trigger
  catalogSearchQuery: string;
  setCatalogSearchQuery: (q: string) => void;
  searchInputTrigger: number;
  requestSearchFocus: () => void;

  // Toast
  toast: ToastMessage | null;
  showToast: (
    text: string,
    type?: ToastMessage['type'],
    action?: { actionLabel: string; onAction: () => void }
  ) => void;
  dismissToast: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const DEFAULT_OUTFIT: OutfitSelection = {
  top: 'top-1',
  bottom: 'bot-1',
  footwearOrAccessory: 'ftw-1',
};

const DEFAULT_SIZE_PROFILE: SizeProfile = {
  heightCm: 172,
  weightKg: 68,
  preferredFit: 'Regular',
};

function getInitialOutfitFromUrl(): { selection: OutfitSelection; loadedFromUrl: boolean } {
  if (typeof window === 'undefined') {
    return { selection: DEFAULT_OUTFIT, loadedFromUrl: false };
  }
  const params = new URLSearchParams(window.location.search);
  const topParam = params.get('top');
  const bottomParam = params.get('bottom');
  const footwearParam = params.get('footwear') ?? params.get('accessory');

  if (topParam || bottomParam || footwearParam) {
    const validTop = topParam && PRODUCT_MAP[topParam]?.category === 'Tops' ? topParam : null;
    const validBottom = bottomParam && PRODUCT_MAP[bottomParam]?.category === 'Bottoms' ? bottomParam : null;
    const validFootwear =
      footwearParam &&
      (PRODUCT_MAP[footwearParam]?.category === 'Footwear' ||
        PRODUCT_MAP[footwearParam]?.category === 'Accessories')
        ? footwearParam
        : null;

    if (validTop || validBottom || validFootwear) {
      return {
        selection: {
          top: validTop,
          bottom: validBottom,
          footwearOrAccessory: validFootwear,
        },
        loadedFromUrl: true,
      };
    }
  }

  const stored = readStorage<OutfitSelection>('outfit', DEFAULT_OUTFIT);
  return {
    selection: {
      top: stored?.top && PRODUCT_MAP[stored.top]?.category === 'Tops' ? stored.top : DEFAULT_OUTFIT.top,
      bottom:
        stored?.bottom && PRODUCT_MAP[stored.bottom]?.category === 'Bottoms'
          ? stored.bottom
          : DEFAULT_OUTFIT.bottom,
      footwearOrAccessory:
        stored?.footwearOrAccessory &&
        (PRODUCT_MAP[stored.footwearOrAccessory]?.category === 'Footwear' ||
          PRODUCT_MAP[stored.footwearOrAccessory]?.category === 'Accessories')
          ? stored.footwearOrAccessory
          : DEFAULT_OUTFIT.footwearOrAccessory,
    },
    loadedFromUrl: false,
  };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const initialUrlState = useMemo(() => getInitialOutfitFromUrl(), []);

  const [activeTab, setActiveTab] = useState<NavTab>(
    initialUrlState.loadedFromUrl ? 'builder' : 'catalog'
  );
  const [outfit, setOutfit] = useState<OutfitSelection>(initialUrlState.selection);
  const [savedOutfits, setSavedOutfits] = useState<SavedOutfit[]>(() =>
    readStorage<SavedOutfit[]>('saved_outfits', SEED_SAVED_OUTFITS)
  );
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>('cart', []));
  const [orders, setOrders] = useState<Order[]>(() => readStorage<Order[]>('orders', SEED_ORDERS));
  const [feedbackList, setFeedbackList] = useState<OrderFeedback[]>(() =>
    readStorage<OrderFeedback[]>('feedback', SEED_FEEDBACK)
  );
  const [sizeProfile, setSizeProfile] = useState<SizeProfile>(() =>
    readStorage<SizeProfile>('size_profile', DEFAULT_SIZE_PROFILE)
  );
  const [recommendedSize, setRecommendedSize] = useState<Size | null>(() =>
    readStorage<Size | null>('recommended_size', null)
  );
  const [lastConfidence, setLastConfidence] = useState<number | null>(() =>
    readStorage<number | null>('last_confidence', null)
  );
  const [fitModalProduct, setFitModalProduct] = useState<Product | null>(null);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [catalogSearchQuery, setCatalogSearchQuery] = useState('');
  const [searchInputTrigger, setSearchInputTrigger] = useState(0);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const requestSearchFocus = useCallback(() => {
    setActiveTab('catalog');
    setSearchInputTrigger((n) => n + 1);
  }, []);

  const showToast = useCallback(
    (
      text: string,
      type: ToastMessage['type'] = 'success',
      action?: { actionLabel: string; onAction: () => void }
    ) => {
      setToast({
        id: String(Date.now()) + Math.random(),
        text,
        type,
        actionLabel: action?.actionLabel,
        onAction: action?.onAction,
      });
    },
    []
  );

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const duration = toast.onAction ? 5000 : 3200;
    const timer = window.setTimeout(() => setToast(null), duration);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (initialUrlState.loadedFromUrl) {
      showToast('Shared outfit loaded into your Outfit Builder!', 'info');
    }
  }, [initialUrlState.loadedFromUrl, showToast]);

  // Persist to localStorage
  useEffect(() => writeStorage('outfit', outfit), [outfit]);
  useEffect(() => writeStorage('saved_outfits', savedOutfits), [savedOutfits]);
  useEffect(() => writeStorage('cart', cart), [cart]);
  useEffect(() => writeStorage('orders', orders), [orders]);
  useEffect(() => writeStorage('feedback', feedbackList), [feedbackList]);
  useEffect(() => writeStorage('size_profile', sizeProfile), [sizeProfile]);
  useEffect(() => writeStorage('recommended_size', recommendedSize), [recommendedSize]);
  useEffect(() => writeStorage('last_confidence', lastConfidence), [lastConfidence]);

  const selectForOutfit = useCallback(
    (product: Product, silent = false) => {
      setOutfit((prev) => {
        if (product.category === 'Tops') return { ...prev, top: product.id };
        if (product.category === 'Bottoms') return { ...prev, bottom: product.id };
        return { ...prev, footwearOrAccessory: product.id };
      });
      if (!silent) {
        showToast(`Added "${product.name}" to Outfit Builder`);
      }
    },
    [showToast]
  );

  const clearOutfitSlot = useCallback(
    (slot: keyof OutfitSelection) => {
      const removedId = outfit[slot];
      if (!removedId) return;
      const removedProduct = PRODUCT_MAP[removedId];
      setOutfit((prev) => ({ ...prev, [slot]: null }));
      showToast(
        `Removed ${removedProduct ? `"${removedProduct.name}"` : 'item'} from board`,
        'info',
        {
          actionLabel: 'Undo',
          onAction: () => {
            setOutfit((curr) => ({ ...curr, [slot]: removedId }));
          },
        }
      );
    },
    [outfit, showToast]
  );

  const clearOutfit = useCallback(() => {
    if (!outfit.top && !outfit.bottom && !outfit.footwearOrAccessory) return;
    const snapshot = { ...outfit };
    setOutfit({ top: null, bottom: null, footwearOrAccessory: null });
    showToast('Cleared outfit board', 'info', {
      actionLabel: 'Undo',
      onAction: () => {
        setOutfit(snapshot);
      },
    });
  }, [outfit, showToast]);

  const loadOutfitIds = useCallback(
    (
      ids: { top?: string | null; bottom?: string | null; footwearOrAccessory?: string | null },
      switchTab = true
    ) => {
      setOutfit({
        top: ids.top ?? null,
        bottom: ids.bottom ?? null,
        footwearOrAccessory: ids.footwearOrAccessory ?? null,
      });
      if (switchTab) setActiveTab('builder');
      showToast('Look loaded into Outfit Builder!');
    },
    [showToast]
  );

  const saveCurrentOutfit = useCallback(
    (name: string) => {
      const items = [
        outfit.top ? PRODUCT_MAP[outfit.top] : null,
        outfit.bottom ? PRODUCT_MAP[outfit.bottom] : null,
        outfit.footwearOrAccessory ? PRODUCT_MAP[outfit.footwearOrAccessory] : null,
      ].filter((p): p is Product => Boolean(p));

      if (items.length === 0) {
        showToast('Add at least one item before saving an outfit', 'warning');
        return;
      }

      const totalPrice = items.reduce((sum, p) => sum + p.price, 0);
      const isBundle = items.length >= 2;
      const discountedPrice = isBundle ? Math.round(totalPrice * 0.9) : totalPrice;
      const primaryOccasion: Occasion = items[0].occasion;

      const newSaved: SavedOutfit = {
        id: `outfit-${Date.now()}`,
        name: name.trim() || `${primaryOccasion} Signature Look`,
        topId: outfit.top,
        bottomId: outfit.bottom,
        footwearOrAccessoryId: outfit.footwearOrAccessory,
        totalPrice,
        discountedPrice,
        occasion: primaryOccasion,
        createdAt: new Date().toISOString(),
        saves: 1,
      };

      setSavedOutfits((prev) => [newSaved, ...prev]);
      showToast(`Saved "${newSaved.name}" to your profile!`);
    },
    [outfit, showToast]
  );

  const deleteSavedOutfit = useCallback(
    (id: string) => {
      setSavedOutfits((prev) => prev.filter((item) => item.id !== id));
      showToast('Removed saved outfit', 'info');
    },
    [showToast]
  );

  const incrementOutfitSaveCount = useCallback(
    (id: string) => {
      setSavedOutfits((prev) =>
        prev.map((item) => (item.id === id ? { ...item, saves: item.saves + 1 } : item))
      );
      showToast('Hearted outfit look!');
    },
    [showToast]
  );

  const openFitModal = useCallback((product: Product) => {
    setFitModalProduct(product);
  }, []);

  const closeFitModal = useCallback(() => {
    setFitModalProduct(null);
  }, []);

  const openCartDrawer = useCallback(() => setIsCartDrawerOpen(true), []);
  const closeCartDrawer = useCallback(() => setIsCartDrawerOpen(false), []);

  const addToCart = useCallback(
    (product: Product, size?: Size, fitConfidence?: number) => {
      const resolvedSize: Size =
        size && product.sizes.includes(size)
          ? size
          : recommendedSize && product.sizes.includes(recommendedSize)
            ? recommendedSize
            : product.sizes.includes('M')
              ? 'M'
              : product.sizes[0];

      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.productId === product.id && item.size === resolvedSize
        );
        if (existingIndex >= 0) {
          return prev.map((item, idx) =>
            idx === existingIndex
              ? {
                  ...item,
                  quantity: item.quantity + 1,
                  fitConfidence: fitConfidence ?? item.fitConfidence ?? lastConfidence ?? undefined,
                }
              : item
          );
        }
        return [
          ...prev,
          {
            productId: product.id,
            size: resolvedSize,
            quantity: 1,
            fitConfidence: fitConfidence ?? lastConfidence ?? undefined,
          },
        ];
      });
      showToast(`Added ${product.name} (${resolvedSize}) to bag`);
    },
    [recommendedSize, lastConfidence, showToast]
  );

  const addBundleToCart = useCallback(
    (products: Product[], size?: Size) => {
      if (products.length === 0) return;
      setCart((prev) => {
        let next = [...prev];
        for (const product of products) {
          const resolvedSize: Size =
            size && product.sizes.includes(size)
              ? size
              : recommendedSize && product.sizes.includes(recommendedSize)
                ? recommendedSize
                : product.sizes.includes('M')
                  ? 'M'
                  : product.sizes[0];
          const existingIndex = next.findIndex(
            (item) => item.productId === product.id && item.size === resolvedSize
          );
          if (existingIndex >= 0) {
            next[existingIndex] = {
              ...next[existingIndex],
              quantity: next[existingIndex].quantity + 1,
            };
          } else {
            next.push({
              productId: product.id,
              size: resolvedSize,
              quantity: 1,
              fitConfidence: lastConfidence ?? 91,
            });
          }
        }
        return next;
      });
      showToast(`Added ${products.length}-piece outfit bundle (10% off) to bag!`);
    },
    [recommendedSize, lastConfidence, showToast]
  );

  const updateCartQuantity = useCallback((productId: string, size: Size, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback(
    (productId: string, size: Size) => {
      setCart((prev) => prev.filter((item) => !(item.productId === productId && item.size === size)));
      showToast('Removed item from bag', 'info');
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const placeOrder = useCallback(
    (customer: {
      customerName: string;
      email: string;
      address: string;
      city: string;
      pincode: string;
      paymentMethod: 'UPI' | 'Card' | 'COD';
    }): Order => {
      const subtotal = cart.reduce((sum, item) => {
        const product = PRODUCT_MAP[item.productId];
        return sum + (product ? product.price * item.quantity : 0);
      }, 0);
      const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
      const discount = totalItems >= 2 ? Math.round(subtotal * 0.1) : 0;
      const total = subtotal - discount;
      const confidences = cart
        .map((item) => item.fitConfidence)
        .filter((v): v is number => typeof v === 'number');
      const avgFitConfidence =
        confidences.length > 0
          ? Math.round(confidences.reduce((a, b) => a + b, 0) / confidences.length)
          : lastConfidence ?? 91;

      const order: Order = {
        id: `MYN-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        items: [...cart],
        subtotal,
        discount,
        total,
        ...customer,
        avgFitConfidence,
        createdAt: new Date().toISOString(),
        feedbackSubmitted: false,
      };

      setOrders((prev) => [order, ...prev]);
      setCart([]);
      showToast(`Order ${order.id} placed successfully!`);
      return order;
    },
    [cart, lastConfidence, showToast]
  );

  const submitOrderFeedback = useCallback(
    (payload: {
      orderId: string;
      reason: FeedbackReason;
      comment: string;
      sizePurchased: Size;
    }) => {
      const entry: OrderFeedback = {
        id: `fb-${Date.now()}`,
        ...payload,
        submittedAt: new Date().toISOString(),
      };
      setFeedbackList((prev) => [entry, ...prev]);
      setOrders((prev) =>
        prev.map((order) =>
          order.id === payload.orderId ? { ...order, feedbackSubmitted: true } : order
        )
      );
      showToast('Thank you! Feedback synced live to Store Insights.');
    },
    [showToast]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      activeTab,
      setActiveTab,
      outfit,
      selectForOutfit,
      clearOutfitSlot,
      clearOutfit,
      loadOutfitIds,
      savedOutfits,
      saveCurrentOutfit,
      deleteSavedOutfit,
      incrementOutfitSaveCount,
      sizeProfile,
      setSizeProfile,
      recommendedSize,
      setRecommendedSize,
      lastConfidence,
      setLastConfidence,
      fitModalProduct,
      openFitModal,
      closeFitModal,
      cart,
      cartCount,
      isCartDrawerOpen,
      openCartDrawer,
      closeCartDrawer,
      addToCart,
      addBundleToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      orders,
      feedbackList,
      placeOrder,
      submitOrderFeedback,
      catalogSearchQuery,
      setCatalogSearchQuery,
      searchInputTrigger,
      requestSearchFocus,
      toast,
      showToast,
      dismissToast,
    }),
    [
      activeTab,
      outfit,
      selectForOutfit,
      clearOutfitSlot,
      clearOutfit,
      loadOutfitIds,
      savedOutfits,
      saveCurrentOutfit,
      deleteSavedOutfit,
      incrementOutfitSaveCount,
      sizeProfile,
      recommendedSize,
      lastConfidence,
      fitModalProduct,
      openFitModal,
      closeFitModal,
      cart,
      cartCount,
      isCartDrawerOpen,
      openCartDrawer,
      closeCartDrawer,
      addToCart,
      addBundleToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      orders,
      feedbackList,
      placeOrder,
      submitOrderFeedback,
      catalogSearchQuery,
      setCatalogSearchQuery,
      searchInputTrigger,
      requestSearchFocus,
      toast,
      showToast,
      dismissToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within a StoreProvider');
  return ctx;
}
