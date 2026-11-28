import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { storeApi, type CategoryDTO, type ProductDTO } from "../lib/api";
import ProductCard from "../components/ProductCard";

export default function CatalogPage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const activeCategory = slug || "all";
  const initialQuery = searchParams.get("search") || "";
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [sort, setSort] = useState("featured");
  const [inStockOnly, setInStockOnly] = useState(false);

  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSearchInput(searchParams.get("search") || "");
  }, [searchParams]);

  useEffect(() => {
    storeApi.getCategories().then((res) => setCategories(res.categories));
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const search = searchParams.get("search") || undefined;

    storeApi
      .getProducts({
        category: activeCategory,
        search,
        sort,
        inStock: inStockOnly,
      })
      .then((res) => {
        if (active) setProducts(res.products);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeCategory, searchParams, sort, inStockOnly]);

  const handleCategorySelect = (nextSlug: string) => {
    const q = searchParams.get("search");
    const suffix = q ? `?search=${encodeURIComponent(q)}` : "";
    navigate(nextSlug === "all" ? `/products${suffix}` : `/products/${nextSlug}${suffix}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (trimmed) {
      setSearchParams({ search: trimmed });
    } else {
      setSearchParams({});
    }
  };

  const activeCatObj = categories.find((c) => c.slug === activeCategory);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="rounded-3xl bg-emerald-deep px-8 py-10 text-ivory">
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-brass">
          ETHNO Woodwares Collection
        </span>
        <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">
          {activeCatObj ? activeCatObj.name : "All Furniture"}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ivory/80">
          {activeCatObj?.description ||
            "Browse solid sheesham sofas, carved Mughal beds, brass-inlaid tables, wardrobes, and display racks crafted in Pakistan."}
        </p>
      </div>

      {/* Category Pills + Filter Toolbar */}
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleCategorySelect("all")}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              activeCategory === "all"
                ? "bg-emerald-deep text-ivory"
                : "border border-stone-300 bg-white text-obsidian hover:border-emerald-deep"
            }`}
          >
            All Pieces
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategorySelect(cat.slug)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                activeCategory === cat.slug
                  ? "bg-emerald-deep text-ivory"
                  : "border border-stone-300 bg-white text-obsidian hover:border-emerald-deep"
              }`}
            >
              {cat.name}
              {typeof cat.productCount === "number" ? ` (${cat.productCount})` : ""}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Filter by keyword..."
              className="w-56 rounded-full border border-stone-300 bg-white py-2 pl-9 pr-8 text-xs text-obsidian focus:border-emerald-deep focus:outline-none"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setSearchParams({});
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-obsidian"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </form>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-obsidian">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-emerald-deep"
            />
            In Stock
          </label>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs">
            <SlidersHorizontal className="h-3.5 w-3.5 text-stone-500" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
              className="bg-transparent font-medium text-obsidian focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="popular">Most Popular</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-96 animate-pulse rounded-2xl bg-stone-200" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-stone-200 bg-white p-12 text-center">
          <h2 className="font-serif text-3xl font-semibold text-obsidian">
            No matching furniture found
          </h2>
          <p className="mt-2 text-sm text-stone-600">
            Try clearing your search filter or switching to another room category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchInput("");
              setSearchParams({});
              setInStockOnly(false);
              navigate("/products");
            }}
            className="mt-6 rounded-full bg-emerald-deep px-6 py-2.5 text-sm font-semibold text-ivory hover:bg-brass hover:text-obsidian"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
