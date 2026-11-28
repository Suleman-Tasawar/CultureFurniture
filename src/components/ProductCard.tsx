import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingBag } from "lucide-react";
import { formatPKR, getDiscountPercent, getEffectivePrice } from "@shared/schemas";
import { storeApi, type ProductDTO } from "../lib/api";
import { useStore } from "../context/StoreContext";

export default function ProductCard({ product }: { product: ProductDTO }) {
  const { addToCart } = useStore();
  const [likes, setLikes] = useState(product.likes);
  const [liked, setLiked] = useState(false);

  const effectivePrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product);

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (liked) return;
    setLiked(true);
    setLikes((n) => n + 1);
    try {
      const res = await storeApi.likeProduct(product.id);
      setLikes(res.likes);
    } catch {
      setLiked(false);
      setLikes(product.likes);
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-editorial">
      <Link
        to={`/product/${product.slug}`}
        className="relative aspect-[4/3] overflow-hidden bg-ivory-warm"
      >
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-obsidian/80 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-ivory backdrop-blur-sm">
            {product.categoryName}
          </span>
          {discountPct > 0 && (
            <span className="rounded-full bg-brass px-2.5 py-1 text-[11px] font-bold text-obsidian">
              Save {discountPct}%
            </span>
          )}
          {product.stock <= 0 && (
            <span className="rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white">
              Sold Out
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleLike}
          aria-label="Favorite piece"
          className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-obsidian shadow-sm backdrop-blur-sm transition hover:bg-white"
        >
          <Heart
            className={`h-3.5 w-3.5 ${
              liked ? "fill-red-500 text-red-500" : "text-stone-600"
            }`}
          />
          <span>{likes}</span>
        </button>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <Link to={`/product/${product.slug}`}>
            <h3 className="font-serif text-xl font-semibold text-obsidian transition group-hover:text-emerald-deep">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone-600">
            {product.details}
          </p>

          {product.finishes.length > 0 && (
            <div className="mt-3 flex items-center gap-1.5">
              {product.finishes.slice(0, 4).map((finish) => (
                <span
                  key={finish.name}
                  title={finish.name}
                  className="h-4 w-4 rounded-full border border-stone-300"
                  style={{ backgroundColor: finish.hex }}
                />
              ))}
              <span className="ml-1 text-[11px] text-stone-500">
                {product.finishes.length}{" "}
                {product.finishes.length === 1 ? "finish" : "finishes"}
              </span>
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-4">
          <div>
            <span className="block text-lg font-bold text-emerald-deep">
              {formatPKR(effectivePrice)}
            </span>
            {discountPct > 0 && (
              <span className="block text-xs text-stone-400 line-through">
                {formatPKR(product.price)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => addToCart(product, product.finishes[0]?.name, 1)}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-deep px-4 py-2 text-xs font-semibold text-ivory transition hover:bg-brass hover:text-obsidian disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {product.stock > 0 ? "Add to Bag" : "Unavailable"}
          </button>
        </div>
      </div>
    </article>
  );
}
