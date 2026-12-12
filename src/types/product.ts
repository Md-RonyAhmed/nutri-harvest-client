export type ProductCategory =
  | 'seeds-oats'
  | 'honey-oil'
  | 'nuts'
  | 'rice-flour'
  | 'combo';

export interface ProductVariant {
  id: string;
  label: string;
  /** Current offer price in BDT, or null when pricing is not yet configured */
  price: number | null;
  /** Optional regular price in BDT for showing discount */
  regularPrice?: number | null;
}

export interface Product {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  category: ProductCategory;
  shortDescBn: string;
  longDescBn: string;
  highlightsBn: string[];
  badgeBn?: string;
  image?: string;
  freeGoldenSpoon?: boolean;
  freeDeliveryNoteBn?: string;
  isFeatured?: boolean;
  isCombo?: boolean;
  comboItemsBn?: string[];
  variants: ProductVariant[];
}
