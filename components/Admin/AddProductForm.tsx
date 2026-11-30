"use client";

import { useActionState, useEffect, useState, useRef } from "react";
import { useCategoryStore } from "@/stores/categoryStore";
import { useProductStore } from "@/stores/productStore";
import { postProduct } from "@/lib/Helper/product";
import SubmitButton from "@/components/common/SubmitButton";
import { createSlug } from "@/lib/slug";

//interface type for the form
type FormValues = {
  name: string;
  slug: string;
  description: string;
  price: string;
  stock: string;
  categoryId: string;
};

type FormState = {
  error: string;
  success: string;
  //what the user typed, so the form refills after an error (React resets the form after every action)
  values: FormValues;
};

//initial values
const emptyValues: FormValues = {
  name: "",
  slug: "",
  description: "",
  price: "",
  stock: "10",
  categoryId: "",
};

const initialState: FormState = { error: "", success: "", values: emptyValues };

const inputClass =
  "border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500";

export default function AddProductForm() {
  const { categories, loadCategory } = useCategoryStore();
  const { loadProduct } = useProductStore();
  const [error, setError] = useState("");

  //i have state for image so controlled input onChange can be done by REAct
  const [images, setImages] = useState<File[]>([]);
  const MAX_FILE_SIZE = 5 * 1024 * 1024;
  const ALLOWED_TYPES = new Set(["image/jpeg", "image/png"]);
  const slugRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadCategory();
  }, [loadCategory]);

  //formstate - error, success and values(previousvalues) and formData current form value
  async function addProductAction(
    prevState: FormState,
    formData: FormData,
  ): Promise<FormState> {
    const values = Object.fromEntries(
      Object.keys(emptyValues).map((key) => [
        key,
        String(formData.get(key) ?? ""),
      ]),
    ) as FormValues;

    //validation
    if (!values.name.trim()) {
      return { error: "Name is required", success: "", values };
    }
    if (Number(values.price) <= 0) {
      return { error: "Price must be greater than 0", success: "", values };
    }
    if (!values.categoryId) {
      return { error: "Please select a category", success: "", values };
    }

    images.forEach((image) => formData.append("images", image));

    try {
      const product = await postProduct(formData);
      setImages([]);
      await loadProduct();
      return {
        error: "",
        success: `"${product.name}" added`,
        values: emptyValues,
      };
    } catch {
      return { error: "Failed to save product", success: "", values };
    }
  }

  const [state, runAction] = useActionState(addProductAction, initialState);

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];

    setError("");
    if (!file) return;

    if (!ALLOWED_TYPES.has(file.type)) {
      setError("Choose a JPG or PNG image.");
      input.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("The image must be 5 MB or smaller.");
      input.value = "";
    }
    setImages((prev) => [...prev, file]);
  }

  function handleRemove(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  const categoryById = new Map(categories.map((c) => [c.id, c]));
  return (
    <form
      action={runAction}
      className="bg-amber-200 rounded-xl shadow-sm border p-6 space-y-5"
    >
      <h1 className="text-2xl font-bold">Product Page</h1>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium">Product Name</label>
        <input
          name="name"
          defaultValue={state.values.name}
          placeholder="Enter product name"
          className={inputClass}
          onChange={(e) => {
            if (slugRef.current) {
              slugRef.current.value = createSlug(e.target.value); // write straight into the slug box
            }
          }}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium">Slug</label>
        <input
          ref={slugRef}
          name="slug"
          readOnly
          defaultValue={state.values.slug}
          placeholder="Enter slug"
          className={inputClass}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium">Description</label>
        <textarea
          name="description"
          rows={4}
          defaultValue={state.values.description}
          placeholder="Enter description"
          className={inputClass}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium">Price</label>
        <input
          name="price"
          type="number"
          step="0.01"
          defaultValue={state.values.price}
          placeholder="Enter price"
          className={inputClass}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium">Stock</label>
        <input
          name="stock"
          type="number"
          defaultValue={state.values.stock}
          className={inputClass}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium">Category</label>
        <select
          name="categoryId"
          defaultValue={state.values.categoryId}
          className={inputClass}
        >
          <option value="">Select Category</option>
          {categories.map((category) => {
            const parent = category.parentId
              ? categoryById.get(category.parentId)
              : undefined;

            return (
              <option key={category.id} value={category.id}>
                {parent ? `${parent.name} - ${category.name}` : category.name}
              </option>
            );
          })}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium">Product Images</label>

        {/* no name, so FormData skips it - images are appended from state instead */}
        <input
          id="images"
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,image/jpeg,image/png"
          onChange={handleImageChange}
          className="block w-full cursor-pointer rounded-md border border-gray-300 bg-white text-sm text-gray-600
      file:mr-4 file:cursor-pointer file:border-0 file:bg-blue-600 file:px-4 file:py-2
      file:text-sm file:font-medium file:text-white hover:file:bg-blue-700
      focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <div className="flex flex-wrap gap-2">
          {images.map((image, index) => (
            <div
              key={`${image.name}-${index}`}
              className="flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm"
            >
              <span className="truncate max-w-35">{image.name}</span>

              <button
                type="button"
                onClick={() => handleRemove(index)}
                className="text-blue-500 hover:text-red-600 font-bold"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      <SubmitButton>Add Product</SubmitButton>

      {state.error && <p className="text-sm text-red-500">{state.error}</p>}
      {state.success && (
        <p className="text-sm text-green-600">{state.success}</p>
      )}
    </form>
  );
}
