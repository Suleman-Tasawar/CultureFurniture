import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { formatPKR, getDiscountPercent, getEffectivePrice } from "@shared/schemas";
import { storeApi, type ProductDTO } from "../lib/api";
import { useStore } from "../context/StoreContext";
import ProductCard from "../components/ProductCard";

export default function ProductDetailPage() {
  const { idOrSlug } = useParams();
  const { addToCart } = useStore();

  const [product, setProduct] = useState<ProductDTO | null>(null);
  const [related, setRelated] = useState<ProductDTO[]>([]);
  const [selectedFinish, setSelectedFinish] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    if (!idOrSlug) return;
    let active = true;
    setLoading(true);
    setError(null);
    setQuantity(1);
    setLiked(false);

    storeApi
      .getProduct(idOrSlug)
      .then(async (res) => {
        if (!active) return;
        setProduct(res.product);
        setSelectedFinish(res.product.finishes[0]?.name || "Natural Wood");

        const relRes = await storeApi.getProducts({
          category: res.product.categorySlug,
        });
        if (active) {
          setRelated(
            relRes.products.filter((p) => p.id !== res.product.id).slice(0, 3)
          );
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Product not found");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [idOrSlug]);

  const handleLike = async () => {
    if (!product || liked) return;
    setLiked(true);
    setProduct({ ...product, likes: product.likes + 1 });
    try {
      const res = await storeApi.likeProduct(product.id);
      setProduct((prev) => (prev ? { ...prev, likes: res.likes } : prev));
    } catch {
      setLiked(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div className="aspect-[4/3] animate-pulse rounded-3xl bg-stone-200" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 animate-pulse rounded bg-stone-200" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-stone-200" />
            <div className="h-28 w-full animate-pulse rounded bg-stone-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-serif text-4xl font-semibold text-obsidian">
          Piece Not Found
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          {error || "This furniture piece may have been archived or moved."}
        </p>
        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-deep px-6 py-3 text-sm font-semibold text-ivory"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Catalog
        </Link>
      </div>
    );
  }

  const effectivePrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="mb-6 flex items-center gap-2 text-xs text-stone-500">
        <Link to="/products" className="hover:text-emerald-deep">
          Catalog
        </Link>
        <span>/</span>
        <Link
          to={`/products/${product.categorySlug}`}
          className="hover:text-emerald-deep"
        >
          {product.categoryName}
        </Link>
        <span>/</span>
        <span className="font-medium text-obsidian">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Product Image */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white p-3 shadow-sm">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="aspect-[4/3] w-full rounded-2xl object-cover"
            />
          </div>
        </div>

        {/* Product Info */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-4">
              <span className="rounded-full bg-emerald-deep/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-deep">
                {product.categoryName}
              </span>
              <button
                type="button"
                onClick={handleLike}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-obsidian transition hover:border-red-300"
              >
                <Heart
                  className={`h-4 w-4 ${
                    liked ? "fill-red-500 text-red-500" : "text-stone-500"
                  }`}
                />
                <span>{product.likes}</span>
              </button>
            </div>

            <h1 className="mt-4 font-serif text-4xl font-semibold text-obsidian sm:text-5xl">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-bold text-emerald-deep">
                {formatPKR(effectivePrice)}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="text-lg text-stone-400 line-through">
                    {formatPKR(product.price)}
                  </span>
                  <span className="rounded-full bg-brass/25 px-2.5 py-0.5 text-xs font-bold text-walnut">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>

            <p className="mt-5 text-sm leading-relaxed text-stone-700">
              {product.details}
            </p>

            {/* Finishes */}
            <div className="mt-7">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-stone-600">
                <span>Select Finish</span>
                <span className="text-obsidian">{selectedFinish}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                {product.finishes.map((finish) => {
                  const isSelected = selectedFinish === finish.name;
                  return (
                    <button
                      key={finish.name}
                      type="button"
                      onClick={() => setSelectedFinish(finish.name)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition ${
                        isSelected
                          ? "border-emerald-deep bg-emerald-deep/5 text-emerald-deep ring-2 ring-emerald-deep/20"
                          : "border-stone-300 bg-white text-stone-700 hover:border-obsidian"
                      }`}
                    >
                      <span
                        className="flex h-4 w-4 items-center justify-center rounded-full border border-stone-300"
                        style={{ backgroundColor: finish.hex }}
                      >
                        {isSelected && <Check className="h-2.5 w-2.5 text-white drop-shadow" />}
                      </span>
                      {finish.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stock & Quantity */}
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <div className="inline-flex items-center rounded-full border border-stone-300 bg-white px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2 text-stone-600 hover:text-obsidian"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[32px] text-center text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))
                  }
                  aria-label="Increase quantity"
                  className="p-2 text-stone-600 hover:text-obsidian"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => addToCart(product, selectedFinish, quantity)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-deep px-7 py-3.5 text-sm font-semibold text-ivory transition hover:bg-brass hover:text-obsidian disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
              >
                <ShoppingBag className="h-4 w-4" />
                {product.stock > 0 ? "Add to Bag" : "Out of Stock"}
              </button>
            </div>

            <p className="mt-3 text-xs text-stone-500">
              {product.stock > 0
                ? `${product.stock} piece(s) ready in workshop inventory`
                : "Currently out of stock — contact us for a custom build."}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 border-t border-stone-200 pt-6 text-xs text-stone-600">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-emerald-deep" />
              <span>Free delivery over Rs 25,000</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-deep" />
              <span>5-year frame warranty</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-stone-200 pt-12">
          <h2 className="font-serif text-3xl font-semibold text-obsidian">
            More in {product.categoryName}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
