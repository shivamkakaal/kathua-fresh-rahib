"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Loader2, Image as ImageIcon, Plus, X, Upload, AlertCircle } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

interface ProductFormProps {
  initialData: any;
  categories: { id: string; name: string }[];
  isNew: boolean;
}

interface NutritionalInfo {
  calories?: number;
  protein?: number;
  carbs?: number;
  fiber?: number;
  fat?: number;
  sugar?: number;
  serving_size?: string;
}

interface ImageValidation {
  file: File;
  preview: string;
  error?: string;
}

export default function ProductForm({ initialData, categories, isNew }: ProductFormProps) {
  const router = useRouter();
  const supabase = createClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    slug: initialData?.slug || "",
    category_id: initialData?.category_id || "",
    short_description: initialData?.short_description || "",
    description: initialData?.description || "",
    price: initialData?.price || "",
    mrp: initialData?.mrp || "",
    is_active: initialData?.is_active ?? true,
    is_bestseller: initialData?.is_bestseller ?? false,
    is_featured: initialData?.is_featured ?? false,
    images: (initialData?.images as string[]) || [],
    tags: (initialData?.tags as string[]) || [],
    nutritional_info: (initialData?.nutritional_info as NutritionalInfo) || {},
  });

  const [newTag, setNewTag] = useState("");

  // Validate image: 1:1 ratio, max 1MB
  const validateImage = (file: File): Promise<{ valid: boolean; error?: string }> => {
    return new Promise((resolve) => {
      // Check file size (1MB = 1024 * 1024 bytes)
      const maxSize = 1 * 1024 * 1024;
      if (file.size > maxSize) {
        resolve({ valid: false, error: "Image size must be less than 1MB" });
        return;
      }

      // Check aspect ratio (must be 1:1)
      const img = new Image();
      img.onload = () => {
        const ratio = img.width / img.height;
        // Allow slight variance (0.95 to 1.05) for rounding
        if (ratio < 0.95 || ratio > 1.05) {
          resolve({ valid: false, error: "Image must be square (1:1 aspect ratio)" });
          return;
        }
        resolve({ valid: true });
      };
      img.onerror = () => {
        resolve({ valid: false, error: "Invalid image file" });
      };
      img.src = URL.createObjectURL(file);
    });
  };

  // Convert file to base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Handle image upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setError(null);

    const file = files[0];

    // Validate image
    const validation = await validateImage(file);
    if (!validation.valid) {
      setError(validation.error || "Image validation failed");
      setIsUploading(false);
      return;
    }

    try {
      // Convert to base64 for storage (or you could upload to Supabase Storage)
      const base64 = await fileToBase64(file);
      
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, base64]
      }));
    } catch (err) {
      setError("Failed to process image. Please try again.");
    } finally {
      setIsUploading(false);
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // Handle drop
  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length === 0) return;

    setIsUploading(true);
    setError(null);

    const file = files[0];

    // Validate it's an image
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file");
      setIsUploading(false);
      return;
    }

    // Validate image
    const validation = await validateImage(file);
    if (!validation.valid) {
      setError(validation.error || "Image validation failed");
      setIsUploading(false);
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, base64]
      }));
    } catch (err) {
      setError("Failed to process image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const removeImage = (indexToRemove: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, index) => index !== indexToRemove)
    }));
  };
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setFormData((prev) => ({
      ...prev,
      name: val,
      slug: isNew ? val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "") : prev.slug
    }));
  };

  // Helper functions for managing tags and nutritional info
  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({ ...prev, tags: [...prev.tags, newTag.trim()] }));
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(tag => tag !== tagToRemove) }));
  };

  const updateNutritionalInfo = (field: keyof NutritionalInfo, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      nutritional_info: { ...prev.nutritional_info, [field]: value }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      // Build Payload
      const payload = {
        name: formData.name,
        slug: formData.slug,
        category_id: formData.category_id || null,
        short_description: formData.short_description,
        description: formData.description,
        price: parseFloat(formData.price.toString()),
        mrp: formData.mrp ? parseFloat(formData.mrp.toString()) : null,
        is_active: formData.is_active,
        is_bestseller: formData.is_bestseller,
        is_featured: formData.is_featured,
        images: formData.images,
        tags: formData.tags,
        nutritional_info: formData.nutritional_info,
      };

      const res = await fetch(`/api/admin/products${!isNew ? `/${initialData.id}` : ''}`, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save product");

      router.push("/admin/products");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/products" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft size={24} className="text-gray-600" />
          </Link>
          <h1 className="text-2xl font-bold text-[var(--brand-dark)]">
            {isNew ? "Add New Product" : "Edit Product"}
          </h1>
        </div>
        <button 
          type="submit" 
          disabled={isSubmitting}
          className="flex items-center gap-2 px-6 py-2.5 bg-[var(--brand-primary)] text-white rounded-xl font-medium hover:bg-green-600 transition-colors disabled:opacity-50"
        >
          {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          Save Product
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-[var(--brand-dark)] border-b border-gray-100 pb-2 mb-4">Basic Information</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
                <input 
                  type="text" 
                  required
                  value={formData.name}
                  onChange={handleNameChange}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">URL Slug *</label>
                <input 
                  type="text" 
                  required
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all bg-gray-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Short Description</label>
              <input 
                type="text" 
                value={formData.short_description}
                onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all"
                placeholder="Ex: Fresh, juicy, and packed with vitamins."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Description</label>
              <textarea 
                rows={5}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all"
              />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="text-lg font-bold text-[var(--brand-dark)] border-b border-gray-100 pb-2 mb-4">Pricing</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Selling Price (₹) *</label>
                <input 
                  type="number" 
                  required
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">MRP / Compare at Price (₹)</label>
                <input 
                  type="number" 
                  min="0"
                  step="0.01"
                  value={formData.mrp}
                  onChange={(e) => setFormData({ ...formData, mrp: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* Nutritional Values Section */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="text-lg font-bold text-[var(--brand-dark)] border-b border-gray-100 pb-2 mb-4">Nutritional Values <span className="text-sm font-normal text-gray-500">(per serving)</span></h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Calories</label>
                <input 
                  type="number" 
                  min="0"
                  value={formData.nutritional_info?.calories || ""}
                  onChange={(e) => updateNutritionalInfo("calories", e.target.value ? parseInt(e.target.value) : "")}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all"
                  placeholder="kcal"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Protein (g)</label>
                <input 
                  type="number" 
                  min="0"
                  step="0.1"
                  value={formData.nutritional_info?.protein || ""}
                  onChange={(e) => updateNutritionalInfo("protein", e.target.value ? parseFloat(e.target.value) : "")}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all"
                  placeholder="g"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Carbs (g)</label>
                <input 
                  type="number" 
                  min="0"
                  step="0.1"
                  value={formData.nutritional_info?.carbs || ""}
                  onChange={(e) => updateNutritionalInfo("carbs", e.target.value ? parseFloat(e.target.value) : "")}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all"
                  placeholder="g"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fiber (g)</label>
                <input 
                  type="number" 
                  min="0"
                  step="0.1"
                  value={formData.nutritional_info?.fiber || ""}
                  onChange={(e) => updateNutritionalInfo("fiber", e.target.value ? parseFloat(e.target.value) : "")}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all"
                  placeholder="g"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fat (g)</label>
                <input 
                  type="number" 
                  min="0"
                  step="0.1"
                  value={formData.nutritional_info?.fat || ""}
                  onChange={(e) => updateNutritionalInfo("fat", e.target.value ? parseFloat(e.target.value) : "")}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all"
                  placeholder="g"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sugar (g)</label>
                <input 
                  type="number" 
                  min="0"
                  step="0.1"
                  value={formData.nutritional_info?.sugar || ""}
                  onChange={(e) => updateNutritionalInfo("sugar", e.target.value ? parseFloat(e.target.value) : "")}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all"
                  placeholder="g"
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Serving Size</label>
              <input 
                type="text" 
                value={formData.nutritional_info?.serving_size || ""}
                onChange={(e) => updateNutritionalInfo("serving_size", e.target.value)}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all"
                placeholder="e.g., 1 cup (200g)"
              />
            </div>
          </div>

          {/* Tags Section */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="text-lg font-bold text-[var(--brand-dark)] border-b border-gray-100 pb-2 mb-4">Tags</h2>
            <div className="flex gap-2 mb-3">
              <input 
                type="text" 
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all"
                placeholder="Add a tag (e.g., Fresh, Organic)"
              />
              <button
                type="button"
                onClick={addTag}
                disabled={!newTag.trim()}
                className="px-4 py-2 bg-[var(--brand-primary)] text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
              >
                <Plus size={20} />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="hover:text-green-600"
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Settings */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-[var(--brand-dark)] border-b border-gray-100 pb-2 mb-4">Organization</h2>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select 
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all bg-white"
              >
                <option value="">Select a Category</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-[var(--brand-dark)] border-b border-gray-100 pb-2 mb-4">Status & Visibility</h2>
            
            <label className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="w-5 h-5 text-green-600 rounded border-gray-300 focus:ring-green-500"
              />
              <span className="font-medium text-gray-800">Active (Visible)</span>
            </label>
            <label className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.is_bestseller}
                onChange={(e) => setFormData({ ...formData, is_bestseller: e.target.checked })}
                className="w-5 h-5 text-yellow-500 rounded border-gray-300 focus:ring-yellow-500"
              />
              <span className="font-medium text-gray-800">Best Seller</span>
            </label>
            <label className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.is_featured}
                onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                className="w-5 h-5 text-blue-500 rounded border-gray-300 focus:ring-blue-500"
              />
              <span className="font-medium text-gray-800">Featured on Home</span>
            </label>
          </div>

          {/* Product Images Section - File Upload with Drag & Drop */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-[var(--brand-dark)] border-b border-gray-100 pb-2 mb-4">Product Images</h2>
            
            {/* Upload Placeholder */}
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-300 rounded-xl p-6 cursor-pointer hover:border-[var(--brand-primary)] hover:bg-green-50 transition-all"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <div className="text-center">
                {isUploading ? (
                  <Loader2 className="w-10 h-10 mx-auto text-[var(--brand-primary)] animate-spin" />
                ) : (
                  <Upload className="w-10 h-10 mx-auto text-gray-400" />
                )}
                <p className="mt-2 text-sm font-medium text-gray-700">
                  {isUploading ? "Uploading..." : "Click or drag & drop to upload"}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Square images only (1:1) • Max 1MB • JPG, PNG, WebP
                </p>
              </div>
            </div>

            {/* Validation Info */}
            <div className="flex items-start gap-2 text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
              <AlertCircle size={14} className="text-amber-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-700">Image Requirements:</p>
                <ul className="mt-1 space-y-0.5">
                  <li>• Must be square (1:1 aspect ratio)</li>
                  <li>• Maximum file size: 1MB</li>
                  <li>• Recommended size: 600x600px or larger</li>
                  <li>• First image will be the main product image</li>
                </ul>
              </div>
            </div>
            
            {/* Image Gallery */}
            {formData.images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 mt-4">
                {formData.images.map((img, index) => (
                  <div key={index} className="relative group border border-gray-200 rounded-xl overflow-hidden bg-gray-50 aspect-square">
                    <img src={img} alt={`Product ${index + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={14} />
                    </button>
                    {index === 0 && (
                      <span className="absolute bottom-2 left-2 px-2 py-1 bg-green-500 text-white text-xs rounded">Main</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
