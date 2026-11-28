import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { storeApi, type CategoryDTO, type ProductDTO } from "../lib/api";
import ProductCard from "../components/ProductCard";

export default function HomePage() {
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [featured, setFeatured] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      storeApi.getCategories(),
      storeApi.getProducts({ sort: "featured" }),
    ])
      .then(([catRes, prodRes]) => {
        if (!active) return;
        setCategories(catRes.categories);
        setFeatured(prodRes.products.slice(0, 6));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-emerald-deep text-ivory">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brass/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-sage/10 blur-3xl" />

        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-brass/30 bg-brass/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-brass">
              <Sparkles className="h-3.5 w-3.5" />
              Handcrafted in Pakistan
            </div>
            <h1 className="mt-6 font-serif text-5xl font-semibold leading-[1.06] tracking-tight text-ivory sm:text-6xl lg:text-7xl">
              Heirloom Woodwork,{" "}
              <span className="italic text-brass">Reimagined</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-ivory/80 sm:text-lg">
              Explore the rich tapestry of Pakistani furniture heritage—solid Chiniot
              sheesham, hand-inlaid brass, and contemporary silhouettes built to endure
              for generations.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-full bg-brass px-7 py-3.5 text-sm font-semibold text-obsidian transition hover:bg-sand"
              >
                Explore Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-ivory/25 px-7 py-3.5 text-sm font-semibold text-ivory transition hover:border-brass hover:text-brass"
              >
                Bespoke Inquiry
              </Link>
            </div>

            <div className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-white/10 pt-8">
              <div>
                <p className="font-serif text-3xl font-semibold text-brass">100%</p>
                <p className="text-xs text-ivory/70">Solid Sheesham</p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold text-brass">21+</p>
                <p className="text-xs text-ivory/70">Signature Pieces</p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold text-brass">5 Yr</p>
                <p className="text-xs text-ivory/70">Joinery Warranty</p>
              </div>
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-emerald-rich/60 p-4 shadow-2xl">
              <img
                src="/assets/home.png"
                alt="ETHNO Woodwares signature furniture"
                className="mx-auto max-h-[460px] w-full rounded-2xl object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-walnut">
              Curated Rooms
            </span>
            <h2 className="mt-2 font-serif text-4xl font-semibold text-obsidian">
              Browse by Category
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-deep hover:text-brass-dark"
          >
            View all pieces
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products/${cat.slug}`}
              className="group relative overflow-hidden rounded-2xl border border-stone-200 bg-white p-4 transition hover:-translate-y-1 hover:border-brass hover:shadow-editorial"
            >
              <div className="aspect-square overflow-hidden rounded-xl bg-ivory-warm">
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <h3 className="font-serif text-xl font-semibold text-obsidian">
                  {cat.name}
                </h3>
                <span className="rounded-full bg-ivory-warm px-2 py-0.5 text-[11px] font-medium text-walnut">
                  {cat.productCount ?? 0}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Collection */}
      <section className="bg-ivory-warm/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-walnut">
                Atelier Highlights
              </span>
              <h2 className="mt-2 font-serif text-4xl font-semibold text-obsidian">
                Signature Pieces
              </h2>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-deep hover:text-brass-dark"
            >
              Shop full catalog
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="h-96 animate-pulse rounded-2xl bg-stone-200/70"
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Launch Drops CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 overflow-hidden rounded-3xl bg-obsidian px-8 py-12 text-ivory md:grid-cols-12 md:px-12">
          <div className="md:col-span-8">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-brass">
              Limited Craft Releases
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
              Be First to Know When New Artisan Drops Arrive
            </h2>
            <p className="mt-3 max-w-xl text-sm text-ivory/75">
              Receive seasonal showroom previews, restock alerts, and bespoke solid-wood
              commission windows directly in your inbox.
            </p>
          </div>
          <div className="flex md:col-span-4 md:justify-end">
            <Link
              to="/notify"
              className="inline-flex items-center gap-2 rounded-full bg-brass px-7 py-3.5 text-sm font-semibold text-obsidian transition hover:bg-sand"
            >
              Join Launch List
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
