import { Award, Headphones, ShieldCheck, Truck } from "lucide-react";

const PILLARS = [
  {
    icon: Award,
    title: "Heirloom Craftsmanship",
    desc: "Seasoned sheesham & walnut carved by Chiniot master artisans.",
  },
  {
    icon: ShieldCheck,
    title: "5-Year Warranty",
    desc: "Structural joinery protection on every solid-wood frame.",
  },
  {
    icon: Truck,
    title: "Complimentary Shipping",
    desc: "Free white-glove delivery across Pakistan on orders over Rs 25,000.",
  },
  {
    icon: Headphones,
    title: "Dedicated Concierge",
    desc: "Custom finish consultations & responsive post-delivery support.",
  },
];

export default function AssuranceStrip() {
  return (
    <section className="border-y border-white/10 bg-emerald-deep text-ivory">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {PILLARS.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex items-start gap-4">
              <div className="rounded-xl border border-brass/30 bg-brass/10 p-3 text-brass">
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-brass">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ivory/75">
                  {item.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
