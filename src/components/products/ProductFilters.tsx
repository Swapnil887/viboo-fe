
"use client";

import { useState } from "react";

interface AttributeValue {
  id: string;
  attributeId: string;
  value: string;
  slug: string;
  sortOrder: number;
}

interface ProductAttribute {
  id: string;
  name: string;
  slug: string;
  dataType: "TEXT" | "BOOLEAN" | "NUMBER";
  isFilterable: boolean;
  isSearchable: boolean;
  isActive: boolean;
  values: AttributeValue[];
}

export interface AppliedFilters {
  attributes: Record<string, string[]>;
  minPrice: string;
  maxPrice: string;
}

interface Props {
  filters: ProductAttribute[];
  onApply: (filters: AppliedFilters) => void;
}

export default function ProductFilters({
  filters,
  onApply,
}: Props) {
  const [selectedFilters, setSelectedFilters] =
    useState<AppliedFilters>({
      attributes: {},
      minPrice: "",
      maxPrice: "",
    });

  // Handle attribute selection
  const handleAttributeChange = (
    attributeSlug: string,
    valueSlug: string
  ) => {
    setSelectedFilters((prev) => {
      const currentValues =
        prev.attributes[attributeSlug] || [];

      const updatedValues = currentValues.includes(valueSlug)
        ? currentValues.filter((value) => value !== valueSlug)
        : [...currentValues, valueSlug];

      const updatedAttributes = { ...prev.attributes };

      if (updatedValues.length > 0) {
        updatedAttributes[attributeSlug] = updatedValues;
      } else {
        delete updatedAttributes[attributeSlug];
      }

      return {
        ...prev,
        attributes: updatedAttributes,
      };
    });
  };

  // Handle price changes
  const handlePriceChange = (
    field: "minPrice" | "maxPrice",
    value: string
  ) => {
    setSelectedFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Clear all filters
  const handleClear = () => {
    const emptyFilters: AppliedFilters = {
      attributes: {},
      minPrice: "",
      maxPrice: "",
    };

    setSelectedFilters(emptyFilters);
    onApply(emptyFilters);
  };

  // Apply filters
  const handleApply = () => {
    onApply(selectedFilters);
  };

  // Count selected filters
  const selectedCount =
    Object.values(selectedFilters.attributes).reduce(
      (total, values) => total + values.length,
      0
    ) +
    (selectedFilters.minPrice ? 1 : 0) +
    (selectedFilters.maxPrice ? 1 : 0);

  // Only show active and filterable attributes
  const visibleFilters = filters.filter(
    (attribute) =>
      // attribute.isActive &&
      // // attribute.isFilterable &&
      attribute.values?.length > 0
  );

  return (
    <aside className="w-full rounded-lg border border-gray-200 bg-white p-4">

      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">
          Filters
        </h2>

        <button
          onClick={handleClear}
          className="text-sm font-medium text-red-600 hover:underline"
        >
          Clear All
        </button>
      </div>

      {/* Price Filter */}
      <div className="border-b border-gray-200 py-4">
        <h3 className="mb-3 font-semibold text-gray-900">
          Price
        </h3>

        <div className="flex gap-3">
          <input
            type="number"
            min="0"
            placeholder="Min Price"
            value={selectedFilters.minPrice}
            onChange={(e) =>
              handlePriceChange("minPrice", e.target.value)
            }
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black"
          />

          <input
            type="number"
            min="0"
            placeholder="Max Price"
            value={selectedFilters.maxPrice}
            onChange={(e) =>
              handlePriceChange("maxPrice", e.target.value)
            }
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black"
          />
        </div>
      </div>

      {/* Dynamic Attribute Filters */}
      {visibleFilters.map((attribute) => (
        <div
          key={attribute.id}
          className="border-b border-gray-200 py-4"
        >
          <h3 className="mb-3 font-semibold text-gray-900">
            {attribute.name}
          </h3>

          <div className="space-y-3">
            {[...attribute.values]
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((item) => {
                const isChecked =
                  selectedFilters.attributes[
                    attribute.slug
                  ]?.includes(item.slug) || false;

                return (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-center gap-3 text-sm text-gray-700"
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() =>
                        handleAttributeChange(
                          attribute.slug,
                          item.slug
                        )
                      }
                      className="h-4 w-4 rounded border-gray-300 accent-black"
                    />

                    <span>{item.value}</span>
                  </label>
                );
              })}
          </div>
        </div>
      ))}

      {/* Apply Button */}
      <button
        onClick={handleApply}
        className="mt-5 w-full rounded-md bg-black px-4 py-3 font-semibold text-white transition hover:bg-gray-800"
      >
        Apply Filters
        {selectedCount > 0 && ` (${selectedCount})`}
      </button>
    </aside>
  );
}
