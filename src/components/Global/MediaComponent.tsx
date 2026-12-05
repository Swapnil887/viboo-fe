
"use client";

import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

type SelectionType = "category" | "product" | "";

interface Category {
  name: string;
  slug: string;
}

interface ProductVariant {
  id: string;
  sku: string;
  barcode?: string;
  isActive: boolean;
}

interface Product {
  name: string;
  slug: string;
  productVariants: ProductVariant[];
}

export default function GlobalMediaComponent() {
  const [type, setType] = useState<SelectionType>("");

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("");
  const [selectedVariant, setSelectedVariant] = useState("");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleTypeChange = async (value: SelectionType) => {
    setType(value);

    setSelectedCategory("");
    setSelectedProduct("");
    setSelectedVariant("");
    setSelectedFile(null);

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (value === "category") {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/category`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch categories");
        }

        const result = await response.json();
        setCategories(result.data || []);
      }

      if (value === "product") {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/products`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const result = await response.json();
        setProducts(result.data || []);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  const currentProduct = products.find(
    (product) => product.slug === selectedProduct
  );

  // Detect whether selected file is an image or video.
  const mediaType = selectedFile?.type.startsWith("video/")
    ? "videos"
    : selectedFile?.type.startsWith("image/")
      ? "images"
      : "";

  // Generate S3 folder path.
  const getS3FolderPath = () => {
    if (!mediaType) return "";

    if (type === "category" && selectedCategory) {
      return `viboo/${mediaType}/category/${selectedCategory}`;
    }

    if (type === "product" && selectedProduct && selectedVariant) {
      return `viboo/${mediaType}/product/${selectedProduct}/${selectedVariant}`;
    }

    return "";
  };

  const s3FolderPath = getS3FolderPath();

  // Final S3 file path.
  const s3FilePath =
    s3FolderPath && selectedFile
      ? `${s3FolderPath}/${selectedFile.name}`
      : "";

  const handleFileChange = (file: File | undefined) => {
    setSelectedFile(file || null);
    setError("");
    setSuccess("");

    if (file && !file.type.startsWith("image/") &&
        !file.type.startsWith("video/")) {
      setError("Only image and video files are allowed.");
      setSelectedFile(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !s3FolderPath) {
      setError(
        "Please select a category/product, variant if required, and file."
      );
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();

      formData.append("folderPath", s3FolderPath);
      formData.append("file", selectedFile, selectedFile.name);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/media/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Upload failed");
      }

      setSuccess("File uploaded successfully!");
      console.log("Uploaded media:", result.data);

      setSelectedFile(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Upload failed"
      );
    } finally {
      setUploading(false);
    }
  };

  const canSelectFile =
    (type === "category" && Boolean(selectedCategory)) ||
    (type === "product" &&
      Boolean(selectedProduct) &&
      Boolean(selectedVariant));

  return (
    <div className="space-y-5 rounded-lg border p-5">

      {/* Select Type */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Select Type</label>

        <Select value={type} onValueChange={handleTypeChange as any}>
          <SelectTrigger>
            <SelectValue placeholder="Select category or product" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="category">Category</SelectItem>
            <SelectItem value="product">Product</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Category Selection */}
      {type === "category" && (
        <div className="space-y-2">
          <label className="text-sm font-medium">Select Category</label>

          <Select
            value={selectedCategory}
            onValueChange={(value) => {
              setSelectedCategory(value as any);
              setSelectedFile(null);
              setError("");
              setSuccess("");
            }}
            disabled={loading}
          >
            <SelectTrigger>
              <SelectValue
                placeholder={
                  loading ? "Loading categories..." : "Select category"
                }
              />
            </SelectTrigger>

            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.slug} value={category.slug}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Product Selection */}
      {type === "product" && (
        <>
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Product</label>

            <Select
              value={selectedProduct}
              onValueChange={(value ) => {
                setSelectedProduct(value as any);
                setSelectedVariant("");
                setSelectedFile(null);
                setError("");
                setSuccess("");
              }}
              disabled={loading}
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={
                    loading ? "Loading products..." : "Select product"
                  }
                />
              </SelectTrigger>

              <SelectContent>
                {products.map((product) => (
                  <SelectItem key={product.slug} value={product.slug}>
                    {product.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Variant Selection */}
          {currentProduct && (
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Select Product Variant
              </label>

              <Select
                value={selectedVariant}
                onValueChange={(value) => {
                  setSelectedVariant(value as any);
                  setSelectedFile(null);
                  setError("");
                  setSuccess("");
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select variant" />
                </SelectTrigger>

                <SelectContent>
                  {currentProduct.productVariants
                    ?.filter((variant) => variant.isActive)
                    .map((variant) => (
                      <SelectItem key={variant.id} value={variant.sku}>
                        {variant.sku}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </>
      )}

      {/* File Selection */}
      {canSelectFile && (
        <div className="space-y-2">
          <label className="text-sm font-medium">
            Select Image or Video
          </label>

          <input
            type="file"
            accept="image/*,video/*"
            onChange={(event) => {
              handleFileChange(event.target.files?.[0]);
              event.target.value = "";
            }}
            className="block w-full cursor-pointer rounded-md border p-2 text-sm"
          />

          {selectedFile && (
            <p className="text-sm text-muted-foreground">
              Selected: {selectedFile.name}
            </p>
          )}
        </div>
      )}

      {/* S3 Path Preview */}
      {s3FolderPath && (
        <div className="space-y-2 rounded-md bg-muted p-3">
          <label className="text-sm font-medium">
            S3 Folder Path
          </label>

          <div className="break-all font-mono text-sm">
            {s3FolderPath}/
          </div>

          {selectedFile && (
            <>
              <label className="text-sm font-medium">
                Final S3 File Path
              </label>

              <div className="break-all font-mono text-sm">
                {s3FilePath}
              </div>
            </>
          )}
        </div>
      )}

      {/* Upload Button */}
      {selectedFile && s3FolderPath && (
        <button
          type="button"
          onClick={handleUpload}
          disabled={uploading}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          {uploading ? "Uploading..." : "Upload File"}
        </button>
      )}

      {/* Messages */}
      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}

      {success && (
        <p className="text-sm text-green-600">{success}</p>
      )}
    </div>
  );
};