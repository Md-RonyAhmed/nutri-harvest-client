export type ProductCategory = string;

export interface ProductVariant {
  id: string;
  label: string;
  /** Current offer price in BDT, or null when pricing is not yet configured */
  price: number | null;
  /** Optional regular price in BDT for showing discount */
  regularPrice?: number | null;
}

export interface ProductImage {
  url: string;
  publicId?: string;
  alt?: string;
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
  secondaryImage?: string;
  cloudinaryPublicId?: string;
  secondaryCloudinaryPublicId?: string;
  images?: ProductImage[];
  weightOrQuantity?: string;
  ingredientsBn?: string;
  storageBn?: string;
  sku?: string;
  stockQuantity?: number;
  isActive?: boolean;
  displayOrder?: number;
  freeGoldenSpoon?: boolean;
  freeDeliveryNoteBn?: string;
  isFeatured?: boolean;
  isCombo?: boolean;
  comboItemsBn?: string[];
  comboProductIds?: string[];
  variants: ProductVariant[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryDoc {
  id: string;
  slug: string;
  labelBn: string;
  labelEn?: string;
  displayOrder: number;
  isActive: boolean;
}
