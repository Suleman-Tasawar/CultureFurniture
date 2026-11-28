import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { categoryInputSchema, slugify, type CategoryInput } from "@shared/schemas";
import { adminApi, storeApi, type CategoryDTO } from "../../lib/api";
import { useStore } from "../../context/StoreContext";

export default function AdminCategories() {
  const { notify } = useStore();
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryDTO | null>(null);

  const form = useForm<CategoryInput>({
    resolver: zodResolver(categoryInputSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      imageUrl: "/assets/prod--chairM.png",
      displayOrder: 0,
    },
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await storeApi.getCategories();
      setCategories(res.categories);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    form.reset({
      name: "",
      slug: "",
      description: "",
      imageUrl: "/assets/prod--chairM.png",
      displayOrder: categories.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (cat: CategoryDTO) => {
    setEditing(cat);
    form.reset({
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      imageUrl: cat.imageUrl,
      displayOrder: cat.displayOrder,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: CategoryInput) => {
    try {
      if (editing) {
        await adminApi.updateCategory(editing.id, values);
        notify(`Updated category "${values.name}"`);
      } else {
        await adminApi.createCategory(values);
        notify(`Created category "${values.name}"`);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not save category", "error");
    }
  };

  const handleDelete = async (cat: CategoryDTO) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await adminApi.deleteCategory(cat.id);
      notify(`Deleted category "${cat.name}"`, "info");
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-semibold text-obsidian">
            Categories
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Organize storefront collections and display order.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-deep px-5 py-3 text-xs font-semibold text-ivory transition hover:bg-brass hover:text-obsidian"
        >
          <Plus className="h-4 w-4" />
          Add Category
        </button>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-stone-200" />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start gap-4">
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="h-16 w-16 rounded-xl bg-ivory-warm object-cover"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-2xl font-semibold text-obsidian">
                      {cat.name}
                    </h2>
                    <span className="rounded-full bg-ivory-warm px-2.5 py-0.5 text-xs font-medium text-walnut">
                      {cat.productCount ?? 0} pcs
                    </span>
                  </div>
                  <p className="text-xs text-stone-400">/{cat.slug}</p>
                  <p className="mt-2 line-clamp-2 text-xs text-stone-600">
                    {cat.description}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-2 border-t border-stone-100 pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 hover:border-emerald-deep hover:text-emerald-deep"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat)}
                  className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 hover:border-red-300 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <h2 className="font-serif text-3xl font-semibold text-obsidian">
                {editing ? `Edit: ${editing.name}` : "New Category"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-2 text-stone-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                  Name
                </label>
                <input
                  {...form.register("name", {
                    onChange: (e) => {
                      if (!editing) {
                        form.setValue("slug", slugify(e.target.value), {
                          shouldValidate: true,
                        });
                      }
                    },
                  })}
                  className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
                />
                {form.formState.errors.name && (
                  <p className="mt-1 text-xs text-red-600">
                    {form.formState.errors.name.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                    Slug
                  </label>
                  <input
                    {...form.register("slug")}
                    className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
                  />
                  {form.formState.errors.slug && (
                    <p className="mt-1 text-xs text-red-600">
                      {form.formState.errors.slug.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                    Display Order
                  </label>
                  <input
                    type="number"
                    {...form.register("displayOrder", { valueAsNumber: true })}
                    className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                  Cover Image Path / URL
                </label>
                <input
                  {...form.register("imageUrl")}
                  className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                  Description
                </label>
                <textarea
                  rows={2}
                  {...form.register("description")}
                  className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-stone-300 px-5 py-2 text-xs font-semibold text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={form.formState.isSubmitting}
                  className="rounded-full bg-emerald-deep px-6 py-2 text-xs font-semibold text-ivory hover:bg-brass hover:text-obsidian"
                >
                  {editing ? "Save Changes" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
