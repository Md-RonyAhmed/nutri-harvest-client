'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { trackEvent } from '@/lib/analytics';
import { calculateCartTotals } from '@/lib/order';
import { CartItem } from '@/types/order';
import { Product, ProductVariant } from '@/types/product';

const CART_STORAGE_KEY = 'nutriharvest_cart_v1';
const EMPTY_CART: CartItem[] = [];

const cartListeners = new Set<() => void>();
const cartHydrationListeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY_CART;
let cartHydrated = false;

function readCartSnapshot(): CartItem[] {
  if (typeof window === 'undefined') return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedRaw) return cachedItems;
    cachedRaw = raw;
    if (!raw) {
      cachedItems = EMPTY_CART;
      return cachedItems;
    }
    const parsed = JSON.parse(raw);
    cachedItems = Array.isArray(parsed) ? (parsed as CartItem[]) : EMPTY_CART;
    return cachedItems;
  } catch {
    return EMPTY_CART;
  }
}

function getServerSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function getCartHydrationSnapshot(): boolean {
  return cartHydrated;
}

function getServerCartHydrationSnapshot(): boolean {
  return false;
}

function subscribeToCartHydration(listener: () => void): () => void {
  cartHydrationListeners.add(listener);
  queueMicrotask(() => {
    if (cartHydrated) return;
    cartHydrated = true;
    cartHydrationListeners.forEach((notify) => notify());
  });
  return () => {
    cartHydrationListeners.delete(listener);
  };
}

function subscribeToCart(listener: () => void): () => void {
  cartListeners.add(listener);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === CART_STORAGE_KEY) {
      cachedRaw = null;
      listener();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }
  return () => {
    cartListeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

function writeCart(nextItems: CartItem[]) {
  const serialized = JSON.stringify(nextItems);
  cachedRaw = serialized;
  cachedItems = nextItems;
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(CART_STORAGE_KEY, serialized);
    }
  } catch {
    // Ignore storage errors
  }
  cartListeners.forEach((listener) => listener());
}

interface OrderContextValue {
  items: CartItem[];
  isHydrated: boolean;
  totalCount: number;
  subtotal: number;
  hasUnpricedItems: boolean;
  isDrawerOpen: boolean;
  openDrawer: (source?: string) => void;
  closeDrawer: () => void;
  addItem: (product: Product, variant: ProductVariant, quantity?: number) => void;
  buyNow: (product: Product, variant: ProductVariant, quantity?: number) => void;
  updateQuantity: (productId: string, variantId: string, delta: number) => void;
  removeItem: (productId: string, variantId: string) => void;
  clearCart: () => void;
}

const OrderContext = createContext<OrderContextValue | null>(null);

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribeToCart, readCartSnapshot, getServerSnapshot);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const isHydrated = useSyncExternalStore(
    subscribeToCartHydration,
    getCartHydrationSnapshot,
    getServerCartHydrationSnapshot
  );
  const checkoutTrackedRef = useRef(false);

  const totals = useMemo(() => calculateCartTotals(items), [items]);

  useEffect(() => {
    let cancelled = false;

    async function refreshCartPrices() {
      try {
        const response = await fetch('/api/products', { cache: 'no-store' });
        const data: { products?: Product[]; error?: string } = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Could not refresh cart prices.');
        }
        if (!data.products) {
          throw new Error('Product catalog response did not contain products.');
        }
        if (cancelled) return;

        const productsById = new Map(data.products.map((product) => [product.id, product]));
        const currentItems = readCartSnapshot();
        const updatedItems = currentItems.map((item) => {
          const product = productsById.get(item.productId);
          const variant = product?.variants.find((candidate) => candidate.id === item.variantId);
          if (!product || !variant) return item;
          if (
            item.nameBn === product.nameBn &&
            item.nameEn === product.nameEn &&
            item.variantLabel === variant.label &&
            item.unitPrice === variant.price &&
            item.image === product.image
          ) {
            return item;
          }
          return {
            ...item,
            nameBn: product.nameBn,
            nameEn: product.nameEn,
            variantLabel: variant.label,
            unitPrice: variant.price,
            image: product.image,
          };
        });

        if (updatedItems.some((item, index) => item !== currentItems[index])) {
          writeCart(updatedItems);
        }
      } catch (error) {
        console.error(
          'Failed to refresh cart prices:',
          error instanceof Error ? error.message : 'Unknown error'
        );
      }
    }

    void refreshCartPrices();
    return () => {
      cancelled = true;
    };
  }, []);

  const openDrawer = useCallback(
    (source = 'unknown') => {
      setIsDrawerOpen(true);
      trackEvent.ctaClick('open_order_drawer', source);
      if (totals.totalCount > 0 && !checkoutTrackedRef.current) {
        trackEvent.beginCheckout(totals.totalCount, totals.subtotal);
        checkoutTrackedRef.current = true;
      }
    },
    [totals.subtotal, totals.totalCount]
  );

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  const addItem = useCallback((product: Product, variant: ProductVariant, quantity = 1) => {
    const prev = readCartSnapshot();
    const safeQuantity = Math.max(1, Math.min(50, Math.floor(quantity)));
    const idx = prev.findIndex(
      (item) => item.productId === product.id && item.variantId === variant.id
    );
    const next =
      idx >= 0
        ? prev.map((item, i) =>
            i === idx
              ? { ...item, quantity: Math.min(50, Math.max(1, item.quantity) + safeQuantity) }
              : item
          )
        : [
            ...prev,
            {
              productId: product.id,
              variantId: variant.id,
              slug: product.slug,
              nameBn: product.nameBn,
              nameEn: product.nameEn,
              variantLabel: variant.label,
              unitPrice: variant.price,
              quantity: safeQuantity,
              image: product.image,
            },
          ];
    writeCart(next);
    checkoutTrackedRef.current = false;
    trackEvent.addToCart(product.id, product.nameEn, variant.label, quantity, variant.price);
  }, []);

  const buyNow = useCallback(
    (product: Product, variant: ProductVariant, quantity = 1) => {
      const prev = readCartSnapshot();
      const alreadyInCart = prev.some(
        (item) => item.productId === product.id && item.variantId === variant.id
      );
      if (!alreadyInCart) {
        addItem(product, variant, quantity);
      }
    },
    [addItem]
  );

  const updateQuantity = useCallback((productId: string, variantId: string, delta: number) => {
    const prev = readCartSnapshot();
    const next = prev
      .map((item) => {
        if (item.productId !== productId || item.variantId !== variantId) return item;
        const nextQty = Math.min(50, Math.max(1, item.quantity) + delta);
        return nextQty > 0 ? { ...item, quantity: nextQty } : null;
      })
      .filter((item): item is CartItem => item !== null);
    writeCart(next);
  }, []);

  const removeItem = useCallback((productId: string, variantId: string) => {
    const prev = readCartSnapshot();
    writeCart(
      prev.filter((item) => !(item.productId === productId && item.variantId === variantId))
    );
  }, []);

  const clearCart = useCallback(() => {
    writeCart(EMPTY_CART);
    checkoutTrackedRef.current = false;
  }, []);

  const value = useMemo<OrderContextValue>(
    () => ({
      items,
      isHydrated,
      totalCount: totals.totalCount,
      subtotal: totals.subtotal,
      hasUnpricedItems: totals.hasUnpricedItems,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      buyNow,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, isHydrated, totals, isDrawerOpen, openDrawer, closeDrawer, addItem, buyNow, updateQuantity, removeItem, clearCart]
  );

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrder() {
  const ctx = useContext(OrderContext);
  if (!ctx) {
    throw new Error('useOrder must be used within an OrderProvider');
  }
  return ctx;
}
