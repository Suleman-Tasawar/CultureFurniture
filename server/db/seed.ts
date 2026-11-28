import { count, eq } from "drizzle-orm";
import type { AppDatabase } from "./client";
import type { AppAuth } from "../auth";
import { categories, products, user } from "./schema";
import type { Finish } from "../../shared/schemas";

const SEED_CATEGORIES = [
  {
    name: "Sofas",
    slug: "sofas",
    description:
      "Hand-carved solid sheesham frames upholstered in rich Pakistani textiles and full-grain leather.",
    imageUrl: "/assets/prod--chairM.png",
    displayOrder: 1,
  },
  {
    name: "Beds",
    slug: "beds",
    description:
      "Heirloom king and queen bed frames inspired by Mughal arches and Chiniot woodwork.",
    imageUrl: "/assets/prod--bed1.png",
    displayOrder: 2,
  },
  {
    name: "Tables",
    slug: "tables",
    description:
      "Center, console, and dining tables finished in hand-rubbed walnut and brass inlay.",
    imageUrl: "/assets/prod--table2.jpg",
    displayOrder: 3,
  },
  {
    name: "Closets",
    slug: "closets",
    description:
      "Spacious solid-wood wardrobes with traditional brass hardware and cedar-lined interiors.",
    imageUrl: "/assets/prod--closet1.jpg",
    displayOrder: 4,
  },
  {
    name: "Racks",
    slug: "racks",
    description:
      "Artisanal display shelves, coat stands, and entryway racks built for everyday utility.",
    imageUrl: "/assets/prod--rack1.jpg",
    displayOrder: 5,
  },
];

const FINISH_PRESETS: Record<string, Finish[]> = {
  heritage: [
    { name: "Royal Emerald", hex: "#1d3532" },
    { name: "Sheesham Walnut", hex: "#6f4e37" },
    { name: "Ivory Linen", hex: "#f3efe6" },
  ],
  leather: [
    { name: "Saddle Cognac", hex: "#7b4829" },
    { name: "Deep Maroon", hex: "#5a1f25" },
    { name: "Warm Cream", hex: "#eadcc5" },
  ],
  modern: [
    { name: "Forest Teal", hex: "#234e49" },
    { name: "Antique Brass", hex: "#c89b54" },
    { name: "Charcoal", hex: "#232528" },
  ],
};

interface SeedProductDef {
  categorySlug: string;
  name: string;
  slug: string;
  imageUrl: string;
  price: number;
  salePrice: number | null;
  stock: number;
  likes: number;
  finishes: Finish[];
  details: string;
  featured: boolean;
}

const SEED_PRODUCTS: SeedProductDef[] = [
  {
    categorySlug: "sofas",
    name: "Heritage Carved Sofa",
    slug: "heritage-carved-sofa",
    imageUrl: "/assets/prod--chairM.png",
    price: 85000,
    salePrice: 69000,
    stock: 8,
    likes: 24,
    finishes: FINISH_PRESETS.heritage,
    details:
      "Hand-carved from seasoned Chiniot sheesham wood and upholstered in high-resilience woven fabric. Designed to anchor formal sitting rooms with enduring Pakistani craftsmanship.",
    featured: true,
  },
  {
    categorySlug: "sofas",
    name: "Elegance Leather Sofa",
    slug: "elegance-leather-sofa",
    price: 120000,
    salePrice: 98000,
    imageUrl: "/assets/prod--chairM2.png",
    stock: 5,
    likes: 19,
    finishes: FINISH_PRESETS.leather,
    details:
      "Supple full-grain leather wraps a kiln-dried hardwood frame, accented with hand-turned brass nailheads and deep cushioned seating for effortless comfort.",
    featured: true,
  },
  {
    categorySlug: "sofas",
    name: "Contemporary Lounge Sofa",
    slug: "contemporary-lounge-sofa",
    imageUrl: "/assets/prod--chairM3.png",
    price: 150000,
    salePrice: 125000,
    stock: 6,
    likes: 31,
    finishes: FINISH_PRESETS.modern,
    details:
      "Generous low-profile proportions meet subtle brass trim and plush velvet upholstery, bringing contemporary calm with heritage Pakistani joinery.",
    featured: true,
  },
  {
    categorySlug: "sofas",
    name: "Traditional Charm Sofa",
    slug: "traditional-charm-sofa",
    imageUrl: "/assets/prod--chairM4.jpg",
    price: 78000,
    salePrice: 64000,
    stock: 9,
    likes: 14,
    finishes: FINISH_PRESETS.heritage,
    details:
      "Intricate lattice armrests and mortise-and-tenon solid wood legs bring timeless courtyard charm into modern Pakistani apartments and homes.",
    featured: false,
  },
  {
    categorySlug: "sofas",
    name: "Grace Tufted Sofa",
    slug: "grace-tufted-sofa",
    imageUrl: "/assets/prod--chairM5.jpg",
    price: 92000,
    salePrice: 79000,
    stock: 7,
    likes: 11,
    finishes: FINISH_PRESETS.modern,
    details:
      "Deep diamond button-tufting over tailored linen upholstery paired with tapered walnut-stained legs for refined everyday living.",
    featured: false,
  },
  {
    categorySlug: "sofas",
    name: "Comfort Haven Sofa",
    slug: "comfort-haven-sofa",
    imageUrl: "/assets/prod--chairM6.jpg",
    price: 75000,
    salePrice: null,
    stock: 12,
    likes: 17,
    finishes: FINISH_PRESETS.heritage,
    details:
      "Supportive multi-density cushions and breathable cotton-blend weave engineered for long family gatherings and evening chai conversations.",
    featured: false,
  },
  {
    categorySlug: "beds",
    name: "Royal Mughal King Bed",
    slug: "royal-mughal-king-bed",
    imageUrl: "/assets/prod--bed1.png",
    price: 185000,
    salePrice: 155000,
    stock: 4,
    likes: 28,
    finishes: FINISH_PRESETS.heritage,
    details:
      "Featuring a tall sculpted headboard with traditional arch detailing, crafted in solid rosewood with heavy-duty slats for quiet nightly support.",
    featured: true,
  },
  {
    categorySlug: "beds",
    name: "Luxury Cane & Walnut Bed",
    slug: "luxury-cane-walnut-bed",
    imageUrl: "/assets/prod--bed2.png",
    price: 165000,
    salePrice: 138000,
    stock: 6,
    likes: 18,
    finishes: FINISH_PRESETS.leather,
    details:
      "Hand-woven natural rattan cane panels framed in warm oiled walnut wood, balancing airy lightness with unmistakable heirloom presence.",
    featured: false,
  },
  {
    categorySlug: "beds",
    name: "Modern Sanctuary Bed",
    slug: "modern-sanctuary-bed",
    imageUrl: "/assets/prod--bed3.png",
    price: 160000,
    salePrice: 129000,
    stock: 5,
    likes: 34,
    finishes: FINISH_PRESETS.modern,
    details:
      "Clean architectural lines meet padded bouclé headboard cushions and recessed solid-wood plinth rails for serene master bedrooms.",
    featured: true,
  },
  {
    categorySlug: "beds",
    name: "Classic Heritage Bed",
    slug: "classic-heritage-bed",
    imageUrl: "/assets/prod--bed4.jpg",
    price: 220000,
    salePrice: 179000,
    stock: 3,
    likes: 12,
    finishes: FINISH_PRESETS.heritage,
    details:
      "Turned corner posts and hand-rubbed lacquer finish showcase artisan chisel work passed down across generations in Punjab.",
    featured: false,
  },
  {
    categorySlug: "beds",
    name: "Dream Upholstered Bed",
    slug: "dream-upholstered-bed",
    imageUrl: "/assets/prod--bed5.jpg",
    price: 190000,
    salePrice: 149000,
    stock: 6,
    likes: 22,
    finishes: FINISH_PRESETS.modern,
    details:
      "Plush winged headboard in stain-resistant velvet set over an engineered hardwood platform for peaceful rest and timeless warmth.",
    featured: false,
  },
  {
    categorySlug: "beds",
    name: "Harmony Low-Profile Bed",
    slug: "harmony-low-profile-bed",
    imageUrl: "/assets/prod--bed6.jpg",
    price: 210000,
    salePrice: 168000,
    stock: 4,
    likes: 16,
    finishes: FINISH_PRESETS.leather,
    details:
      "Minimalist solid-sheesham platform bed with integrated floating side ledges and brushed antique brass corner accents.",
    featured: false,
  },
  {
    categorySlug: "tables",
    name: "Elegance Brass-Inlay Table",
    slug: "elegance-brass-inlay-table",
    imageUrl: "/assets/prod--table2.jpg",
    price: 35000,
    salePrice: 28000,
    stock: 11,
    likes: 21,
    finishes: FINISH_PRESETS.heritage,
    details:
      "Solid hardwood coffee table inlaid with delicate hand-hammered brass motifs and sealed with a heat-resistant matte finish.",
    featured: true,
  },
  {
    categorySlug: "tables",
    name: "Modern Fluted Center Table",
    slug: "modern-fluted-center-table",
    imageUrl: "/assets/prod--table3.jpg",
    price: 37000,
    salePrice: 29500,
    stock: 9,
    likes: 14,
    finishes: FINISH_PRESETS.modern,
    details:
      "Sculptural fluted drum base supporting a beveled solid-wood top—ideal for contemporary living rooms and tea lounges.",
    featured: false,
  },
  {
    categorySlug: "tables",
    name: "Classic Artisan Side Table",
    slug: "classic-artisan-side-table",
    imageUrl: "/assets/prod--table4.jpg",
    price: 30000,
    salePrice: 24000,
    stock: 15,
    likes: 10,
    finishes: FINISH_PRESETS.leather,
    details:
      "Compact yet sturdy bedside or sofa-side companion crafted from seasoned teak with a lower slatted shelf for books and tea trays.",
    featured: false,
  },
  {
    categorySlug: "closets",
    name: "Royale Three-Door Closet",
    slug: "royale-three-door-closet",
    imageUrl: "/assets/prod--closet1.jpg",
    price: 95000,
    salePrice: 78000,
    stock: 4,
    likes: 19,
    finishes: FINISH_PRESETS.heritage,
    details:
      "Full-height solid wood wardrobe featuring carved arch moldings, soft-close brass hinges, deep hanging space, and cedar-scented drawers.",
    featured: true,
  },
  {
    categorySlug: "closets",
    name: "Contemporary Louvered Closet",
    slug: "contemporary-louvered-closet",
    imageUrl: "/assets/prod--closet2.jpg",
    price: 68000,
    salePrice: 54000,
    stock: 6,
    likes: 27,
    finishes: FINISH_PRESETS.modern,
    details:
      "Breathable louvered wood doors keep garments fresh year-round, paired with modular interior shelving and concealed storage compartments.",
    featured: false,
  },
  {
    categorySlug: "closets",
    name: "Classic Two-Door Wardrobe",
    slug: "classic-two-door-wardrobe",
    imageUrl: "/assets/prod--closet3.jpg",
    price: 55000,
    salePrice: 45000,
    stock: 8,
    likes: 13,
    finishes: FINISH_PRESETS.leather,
    details:
      "Timeless bedroom armoire crafted for compact spaces without compromising structural weight, dovetail drawer joinery, or finish depth.",
    featured: false,
  },
  {
    categorySlug: "racks",
    name: "Vintage Entryway Rack",
    slug: "vintage-entryway-rack",
    imageUrl: "/assets/prod--rack1.jpg",
    price: 18000,
    salePrice: 14500,
    stock: 14,
    likes: 20,
    finishes: FINISH_PRESETS.heritage,
    details:
      "Solid sheesham hall stand with hand-forged brass hooks and slatted lower shoe tiers for welcoming, clutter-free foyers.",
    featured: false,
  },
  {
    categorySlug: "racks",
    name: "Modern Gallery Book Rack",
    slug: "modern-gallery-book-rack",
    imageUrl: "/assets/prod--rack2.jpg",
    price: 22000,
    salePrice: 18000,
    stock: 10,
    likes: 15,
    finishes: FINISH_PRESETS.modern,
    details:
      "Open-frame architectural shelving crafted to showcase ceramics, calligraphy, and hardcover collections with balanced proportions.",
    featured: false,
  },
  {
    categorySlug: "racks",
    name: "Chic Corner Display Rack",
    slug: "chic-corner-display-rack",
    imageUrl: "/assets/prod--rack3.jpg",
    price: 25000,
    salePrice: null,
    stock: 9,
    likes: 9,
    finishes: FINISH_PRESETS.leather,
    details:
      "Space-smart vertical display rack finished in warm natural oil, ideal for planters, brass lamps, and entryway essentials.",
    featured: false,
  },
];

export async function seedDatabase(db: AppDatabase, auth: AppAuth): Promise<void> {
  const [{ value: catCount }] = await db.select({ value: count() }).from(categories);

  if (catCount === 0) {
    const insertedCategories = await db
      .insert(categories)
      .values(SEED_CATEGORIES)
      .returning();

    const slugToId = new Map(insertedCategories.map((c) => [c.slug, c.id]));

    await db.insert(products).values(
      SEED_PRODUCTS.map((p) => ({
        categoryId: slugToId.get(p.categorySlug)!,
        name: p.name,
        slug: p.slug,
        imageUrl: p.imageUrl,
        price: p.price,
        salePrice: p.salePrice,
        stock: p.stock,
        likes: p.likes,
        finishes: p.finishes,
        details: p.details,
        featured: p.featured,
        isActive: true,
      }))
    );
  }

  // Ensure demo admin and customer users exist with valid Better Auth password hashes
  const adminEmail = "admin@ethnowoodwares.com";
  const existingAdmin = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, adminEmail))
    .limit(1);

  if (existingAdmin.length === 0) {
    await auth.api.signUpEmail({
      body: {
        name: "Store Administrator",
        email: adminEmail,
        password: process.env.SEED_ADMIN_PASSWORD || "Admin@12345",
      },
    });
    await db
      .update(user)
      .set({ role: "admin", emailVerified: true })
      .where(eq(user.email, adminEmail));
  }

  const customerEmail = "customer@ethnowoodwares.com";
  const existingCustomer = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, customerEmail))
    .limit(1);

  if (existingCustomer.length === 0) {
    await auth.api.signUpEmail({
      body: {
        name: "Ayesha Khan",
        email: customerEmail,
        password: process.env.SEED_CUSTOMER_PASSWORD || "Customer@12345",
      },
    });
    await db
      .update(user)
      .set({ role: "customer", emailVerified: true })
      .where(eq(user.email, customerEmail));
  }
}
