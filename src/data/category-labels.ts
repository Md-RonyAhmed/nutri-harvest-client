import type { Language } from '@/context/language-context';
import type { CategoryDoc } from '@/types/product';

const CATEGORY_LABELS_EN: Record<string, string> = {
  all: 'All Products',
  combo: 'Combo Packs',
  nuts: 'Nuts & Dried Fruit',
  'seeds-oats': 'Seeds & Oats',
  'honey-oil': 'Pure Honey',
};

export function getCategoryLabel(category: CategoryDoc, language: Language): string {
  if (language === 'bn') return category.labelBn;
  return category.labelEn || CATEGORY_LABELS_EN[category.slug] || category.slug;
}
