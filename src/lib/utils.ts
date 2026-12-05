export { cn } from "cn";

import { Category, CategoryWithChildren } from "@/types/category";


export interface CategoryNode extends Category {
  children: CategoryNode[];
}

export const buildCategoryTree = (
  categories: Category[]
): CategoryNode[] => {
  const categoryMap = new Map<string, CategoryNode>();

  categories.forEach((category) => {
    categoryMap.set(category.id, {
      ...category,
      children: [],
    });
  });

  const roots: CategoryNode[] = [];

  categoryMap.forEach((category) => {
    if (category.parentId && categoryMap.has(category.parentId)) {
      categoryMap.get(category.parentId)!.children.push(category);
    } else {
      roots.push(category);
    }
  });

  const sortCategories = (items: CategoryNode[]) => {
    items.sort((a, b) => a.sortOrder - b.sortOrder);

    items.forEach((item) => {
      sortCategories(item.children);
    });
  };

  sortCategories(roots);

  return roots;
};


export   const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(price);
