import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-walnut">
            Our Heritage
          </span>
          <h1 className="mt-2 font-serif text-5xl font-semibold leading-tight text-obsidian">
            Pakistani Craftsmanship, Built for Today
          </h1>
          <p className="mt-5 text-base leading-relaxed text-stone-700">
            At ETHNO Woodwares (CultureFurniture), every piece begins with kiln-dried
            Pakistani sheesham and walnut timber, shaped by seasoned master woodworkers
            trained in Chiniot and Lahore traditions.
          </p>
          <p className="mt-4 text-base leading-relaxed text-stone-700">
            From intricate Mughal-inspired carving and hand-hammered brass inlay to clean
            contemporary joinery, we unite cultural artistry with architectural longevity
            so each sofa, bed, and cabinet becomes part of your family story.
          </p>

          <Link
            to="/products"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-emerald-deep px-7 py-3.5 text-sm font-semibold text-ivory transition hover:bg-brass hover:text-obsidian"
          >
            Explore Our Catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:col-span-6">
          <img
            src="/assets/prod--chairM2.png"
            alt="Handcrafted leather sofa"
            className="aspect-[4/5] w-full rounded-2xl object-cover shadow-editorial"
          />
          <div className="space-y-4 pt-8">
            <img
              src="/assets/prod--bed1.png"
              alt="Royal Mughal Bed"
              className="aspect-square w-full rounded-2xl object-cover shadow-editorial"
            />
            <img
              src="/assets/prod--table4.jpg"
              alt="Artisan solid wood table"
              className="aspect-[4/3] w-full rounded-2xl object-cover shadow-editorial"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
