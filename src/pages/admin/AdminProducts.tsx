import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ImagePlus,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  formatPKR,
  getEffectivePrice,
  productInputSchema,
  slugify,
  type ProductInput,
} from "@shared/schemas";
import {
  adminApi,
  storeApi,
  type CategoryDTO,
  type ProductDTO,
} from "../../lib/api";
import { useStore } from "../../context/StoreContext";

const DEFAULT_FINISHES = [
  { name: "Royal Emerald", hex: "#1d3532" },
  { name: "Sheesham Walnut", hex: "#6f4e37" },
];

export default function AdminProducts() {
  const { notify } = useStore();
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [assets, setAssets] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductDTO | null>(null);
  const [uploading, setUploading] = useState(false);
  const [showAssetPicker, setShowAssetPicker] = useState(false);

  const form = useForm<ProductInput>({
    resolver: zodResolver(productInputSchema),
    defaultValues: {
      name: "",
      slug: "",
      categoryId: 1,
      imageUrl: "/assets/prod--chairM.png",
      price: 50000,
      salePrice: null,
      stock: 10,
      finishes: DEFAULT_FINISHES,
      details: "",
      featured: false,
      isActive: true,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "finishes",
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes, assetRes] = await Promise.all([
        adminApi.getProducts(),
        storeApi.getCategories(),
        adminApi.getAssets(),
      ]);
      setProducts(prodRes.products);
      setCategories(catRes.categories);
      setAssets(assetRes.assets);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load products", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const openCreateModal = () => {
    setEditingProduct(null);
    setShowAssetPicker(false);
    form.reset({
      name: "",
      slug: "",
      categoryId: categories[0]?.id ?? 1,
      imageUrl: assets[0] || "/assets/prod--chairM.png",
      price: 45000,
      salePrice: null,
      stock: 8,
      finishes: DEFAULT_FINISHES,
      details: "",
      featured: false,
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (product: ProductDTO) => {
    setEditingProduct(product);
    setShowAssetPicker(false);
    form.reset({
      name: product.name,
      slug: product.slug,
      categoryId: product.categoryId,
      imageUrl: product.imageUrl,
      price: product.price,
      salePrice: product.salePrice,
      stock: product.stock,
      finishes: product.finishes.length > 0 ? product.finishes : DEFAULT_FINISHES,
      details: product.details,
      featured: product.featured,
      isActive: product.isActive,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await adminApi.uploadImage(file);
      form.setValue("imageUrl", res.url, { shouldValidate: true });
      setAssets((prev) => [res.url, ...prev]);
      notify("Image uploaded successfully");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Upload failed", "error");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const onSubmit = async (values: ProductInput) => {
    try {
      if (editingProduct) {
        await adminApi.updateProduct(editingProduct.id, values);
        notify(`Updated "${values.name}"`);
      } else {
        await adminApi.createProduct(values);
        notify(`Published "${values.name}" to the storefront`);
      }
      setModalOpen(false);
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not save product", "error");
    }
  };

  const handleDelete = async (product: ProductDTO) => {
    if (!window.confirm(`Delete "${product.name}" permanently?`)) return;
    try {
      await adminApi.deleteProduct(product.id);
      notify(`Deleted "${product.name}"`, "info");
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
    } catch (err) {
      notify(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.categoryName.toLowerCase().includes(search.toLowerCase())
  );

  const previewImageUrl = form.watch("imageUrl");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-semibold text-obsidian">
            Products Catalog
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Add, edit, price, and manage workshop inventory across all categories.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-deep px-5 py-3 text-xs font-semibold text-ivory transition hover:bg-brass hover:text-obsidian"
        >
          <Plus className="h-4 w-4" />
          Add New Product
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products or category..."
          className="w-full rounded-full border border-stone-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-emerald-deep focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-10 text-center text-sm text-stone-500">
            Loading catalog...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-ivory-warm text-xs uppercase tracking-wider text-stone-600">
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Stock</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filtered.map((prod) => (
                  <tr key={prod.id} className="hover:bg-ivory/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.imageUrl}
                          alt={prod.name}
                          className="h-12 w-12 rounded-lg bg-ivory-warm object-cover"
                        />
                        <div>
                          <div className="flex items-center gap-1.5 font-semibold text-obsidian">
                            <span>{prod.name}</span>
                            {prod.featured && (
                              <Star className="h-3.5 w-3.5 fill-brass text-brass" />
                            )}
                          </div>
                          <span className="text-xs text-stone-400">/{prod.slug}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-stone-700">{prod.categoryName}</td>
                    <td className="px-5 py-3.5">
                      <span className="font-semibold text-emerald-deep">
                        {formatPKR(getEffectivePrice(prod))}
                      </span>
                      {prod.salePrice && prod.salePrice < prod.price && (
                        <span className="ml-2 text-xs text-stone-400 line-through">
                          {formatPKR(prod.price)}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          prod.stock <= 3
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {prod.stock} units
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          prod.isActive
                            ? "bg-emerald-deep/10 text-emerald-deep"
                            : "bg-stone-200 text-stone-600"
                        }`}
                      >
                        {prod.isActive ? "Active" : "Draft"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(prod)}
                          aria-label={`Edit ${prod.name}`}
                          className="rounded-lg border border-stone-200 p-2 text-stone-600 hover:border-emerald-deep hover:text-emerald-deep"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(prod)}
                          aria-label={`Delete ${prod.name}`}
                          className="rounded-lg border border-stone-200 p-2 text-stone-600 hover:border-red-300 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Product Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/60 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <h2 className="font-serif text-3xl font-semibold text-obsidian">
                {editingProduct ? `Edit: ${editingProduct.name}` : "Add New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-2 text-stone-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                    Product Name
                  </label>
                  <input
                    {...form.register("name", {
                      onChange: (e) => {
                        if (!editingProduct) {
                          form.setValue("slug", slugify(e.target.value), {
                            shouldValidate: true,
                          });
                        }
                      },
                    })}
                    placeholder="Chiniot Royal Diwan"
                    className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
                  />
                  {form.formState.errors.name && (
                    <p className="mt-1 text-xs text-red-600">
                      {form.formState.errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                    URL Slug
                  </label>
                  <input
                    {...form.register("slug")}
                    placeholder="chiniot-royal-diwan"
                    className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
                  />
                  {form.formState.errors.slug && (
                    <p className="mt-1 text-xs text-red-600">
                      {form.formState.errors.slug.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                    Category
                  </label>
                  <select
                    {...form.register("categoryId", { valueAsNumber: true })}
                    className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                    Regular Price (Rs)
                  </label>
                  <input
                    type="number"
                    {...form.register("price", { valueAsNumber: true })}
                    className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
                  />
                  {form.formState.errors.price && (
                    <p className="mt-1 text-xs text-red-600">
                      {form.formState.errors.price.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                    Sale Price (Opt.)
                  </label>
                  <input
                    type="number"
                    {...form.register("salePrice", {
                      setValueAs: (v) =>
                        v === "" || v === null || v === undefined || Number.isNaN(Number(v))
                          ? null
                          : Number(v),
                    })}
                    placeholder="None"
                    className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
                  />
                  {form.formState.errors.salePrice && (
                    <p className="mt-1 text-xs text-red-600">
                      {form.formState.errors.salePrice.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                    Stock Count
                  </label>
                  <input
                    type="number"
                    {...form.register("stock", { valueAsNumber: true })}
                    className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
                  />
                </div>

                <label className="mt-6 flex cursor-pointer items-center gap-2.5 text-sm font-medium text-obsidian">
                  <input
                    type="checkbox"
                    {...form.register("featured")}
                    className="h-4 w-4 accent-emerald-deep"
                  />
                  Featured on Home Page
                </label>

                <label className="mt-6 flex cursor-pointer items-center gap-2.5 text-sm font-medium text-obsidian">
                  <input
                    type="checkbox"
                    {...form.register("isActive")}
                    className="h-4 w-4 accent-emerald-deep"
                  />
                  Published (Active)
                </label>
              </div>

              {/* Image Upload / Gallery / URL */}
              <div className="rounded-2xl border border-stone-200 bg-ivory-warm/70 p-4">
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                  Product Image
                </label>
                <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <img
                    src={previewImageUrl || "/assets/prod--chairM.png"}
                    alt="Preview"
                    className="h-24 w-28 shrink-0 rounded-xl border border-stone-200 bg-white object-cover"
                  />
                  <div className="flex-1 space-y-2.5">
                    <input
                      {...form.register("imageUrl")}
                      placeholder="/assets/prod--chairM.png or https://..."
                      className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs focus:border-emerald-deep focus:outline-none"
                    />
                    <div className="flex flex-wrap gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-emerald-deep px-3.5 py-1.5 text-xs font-semibold text-ivory hover:bg-brass hover:text-obsidian">
                        <Upload className="h-3.5 w-3.5" />
                        {uploading ? "Uploading..." : "Upload Image"}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/avif"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowAssetPicker((v) => !v)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-medium text-obsidian hover:border-emerald-deep"
                      >
                        <ImagePlus className="h-3.5 w-3.5" />
                        {showAssetPicker ? "Hide Gallery" : "Choose Existing Asset"}
                      </button>
                    </div>
                  </div>
                </div>

                {showAssetPicker && (
                  <div className="mt-4 grid max-h-44 grid-cols-4 gap-2 overflow-y-auto rounded-xl border border-stone-200 bg-white p-2 sm:grid-cols-6">
                    {assets.map((assetPath) => (
                      <button
                        key={assetPath}
                        type="button"
                        onClick={() => {
                          form.setValue("imageUrl", assetPath, {
                            shouldValidate: true,
                          });
                          setShowAssetPicker(false);
                        }}
                        className={`overflow-hidden rounded-lg border-2 ${
                          previewImageUrl === assetPath
                            ? "border-emerald-deep"
                            : "border-transparent hover:border-brass"
                        }`}
                      >
                        <img
                          src={assetPath}
                          alt={assetPath}
                          className="h-14 w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Finishes Array */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                    Available Finishes
                  </label>
                  <button
                    type="button"
                    onClick={() => append({ name: "Teak Natural", hex: "#9c6b3b" })}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-deep hover:text-brass-dark"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Finish
                  </button>
                </div>

                <div className="mt-2 space-y-2">
                  {fields.map((field, index) => (
                    <div key={field.id} className="flex items-center gap-2">
                      <input
                        type="color"
                        {...form.register(`finishes.${index}.hex`)}
                        className="h-9 w-12 cursor-pointer rounded-lg border border-stone-300 bg-white p-1"
                      />
                      <input
                        {...form.register(`finishes.${index}.name`)}
                        placeholder="Finish label (e.g. Sheesham Walnut)"
                        className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-xs focus:border-emerald-deep focus:outline-none"
                      />
                      {fields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          className="rounded-lg p-2 text-stone-400 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                {form.formState.errors.finishes && (
                  <p className="mt-1 text-xs text-red-600">
                    {form.formState.errors.finishes.message}
                  </p>
                )}
              </div>

              {/* Details */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                  Craftsmanship Description
                </label>
                <textarea
                  rows={3}
                  {...form.register("details")}
                  placeholder="Describe timber species, dimensions, upholstery, and artisan detailing..."
                  className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
                />
                {form.formState.errors.details && (
                  <p className="mt-1 text-xs text-red-600">
                    {form.formState.errors.details.message}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-3 border-t border-stone-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-stone-300 px-5 py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={form.formState.isSubmitting}
                  className="rounded-full bg-emerald-deep px-6 py-2.5 text-xs font-semibold text-ivory transition hover:bg-brass hover:text-obsidian disabled:opacity-60"
                >
                  {form.formState.isSubmitting
                    ? "Saving..."
                    : editingProduct
                    ? "Save Changes"
                    : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
