"use client";

import { useEffect } from "react";
import { useCategoryStore } from "@/stores/categoryStore";
import { useShallow } from "zustand/react/shallow";

type ViewCategoryProps = {
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export default function ViewCategory({
  selectedId,
  onSelect,
}: ViewCategoryProps) {
  const { categories, loadCategory } = useCategoryStore(
    useShallow((state) => ({
      categories: state.categories,
      loadCategory: state.loadCategory,
    })),
  );

  useEffect(() => {
    loadCategory();
  }, [loadCategory]);

  // inside the component, so it can use categories, selectedId and onSelect
  function renderTree(parentId: string | null): React.ReactNode {
    const children = categories.filter(
      (c) => (c.parentId ?? null) === parentId,
    );
    /*[
      { name: "women", id: "W", parentId: null },
      { name: "kids", id: "K", parentId: null },
    ];*/
    if (children.length === 0) return null;

    return (
      <ul
        className={
          parentId
            ? "ml-4 mt-1 space-y-1 border-l border-gray-200 pl-3"
            : "space-y-2"
        }
      >
        {children.map((c) => {
          const hasChildren = categories.some((x) => x.parentId === c.id);

          const option = (
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="category-to-delete"
                value={c.id}
                checked={selectedId === c.id}
                onChange={() => onSelect(c.id)}
                className="accent-blue-600"
              />
              <span
                className={parentId ? "text-sm text-gray-700" : "font-medium"}
              >
                {c.name}
              </span>
            </label>
          );

          return (
            <li key={c.id}>
              {hasChildren ? (
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md px-2 py-1 hover:bg-gray-50 [&::-webkit-details-marker]:hidden">
                    <span className="text-xs text-gray-500 transition-transform group-open:rotate-90">
                      ▶
                    </span>
                    {option}
                  </summary>
                  {renderTree(c.id)}
                </details>
              ) : (
                <div className="px-2 py-1 pl-7">{option}</div>
              )}
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <fieldset>
      <legend>Select a category</legend>
      <div className="rounded-lg border bg-white p-4">
        <h2 className="mb-3 font-bold">Categories</h2>
        {renderTree(null)}
      </div>
    </fieldset>
  );
}
