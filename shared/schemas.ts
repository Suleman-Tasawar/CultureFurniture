import { z } from "zod";

export const finishSchema = z.object({
  name: z.string().trim().min(1, "Finish name is required").max(40),
  hex: z
    .string()
    .trim()
    .regex(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, "Use a valid hex color like #3B2F2F"),
});

export type Finish = z.infer<typeof finishSchema>;

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2, "Category name must be at least 2 characters").max(60),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters")
    .max(60)
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  description: z.string().trim().max(300).optional(),
  imageUrl: z.string().trim().min(1, "Image path or URL is required"),
  displayOrder: z.number().int().min(0),
});

export type CategoryInput = z.infer<typeof categoryInputSchema>;

export const productInputSchema = z
  .object({
    name: z.string().trim().min(2, "Product name must be at least 2 characters").max(120),
    slug: z
      .string()
      .trim()
      .min(2, "Slug must be at least 2 characters")
      .max(140)
      .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
    categoryId: z.number().int().positive("Select a valid category"),
    imageUrl: z.string().trim().min(1, "Product image is required"),
    price: z.number().int().positive("Regular price must be greater than 0"),
    salePrice: z.number().int().positive("Sale price must be greater than 0").nullable(),
    stock: z.number().int().min(0, "Stock cannot be negative"),
    finishes: z.array(finishSchema).min(1, "Add at least one finish option"),
    details: z.string().trim().min(10, "Description must be at least 10 characters").max(2000),
    featured: z.boolean(),
    isActive: z.boolean(),
  })
  .refine((data) => data.salePrice === null || data.salePrice < data.price, {
    message: "Sale price must be lower than the regular price",
    path: ["salePrice"],
  });

export type ProductInput = z.infer<typeof productInputSchema>;

export const orderItemInputSchema = z.object({
  productId: z.number().int().positive(),
  finishName: z.string().trim().min(1).max(40),
  quantity: z.number().int().min(1).max(50),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required").max(120),
  customerEmail: z.string().trim().email("Enter a valid email address"),
  customerPhone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number")
    .max(25),
  shippingAddress: z.string().trim().min(8, "Enter a complete street address").max(300),
  city: z.string().trim().min(2, "City is required").max(80),
  paymentMethod: z.enum(["cod", "bank_transfer"]),
  notes: z.string().trim().max(500).optional(),
  items: z.array(orderItemInputSchema).min(1, "Your cart is empty"),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const orderStatusUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2, "Your name is required").max(100),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().min(7, "Enter a valid phone number").max(25),
  referralSource: z.string().trim().min(1, "Please select how you found us").max(80),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000),
});

export type ContactInquiryInput = z.infer<typeof contactInquirySchema>;

export const newsletterSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export type NewsletterInput = z.infer<typeof newsletterSchema>;

export const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type SignInInput = z.infer<typeof signInSchema>;

export const signUpSchema = z.object({
  name: z.string().trim().min(2, "Full name is required").max(80),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
});

export type SignUpInput = z.infer<typeof signUpSchema>;

export function getEffectivePrice(product: { price: number; salePrice: number | null }): number {
  if (product.salePrice !== null && product.salePrice > 0 && product.salePrice < product.price) {
    return product.salePrice;
  }
  return product.price;
}

export function getDiscountPercent(product: { price: number; salePrice: number | null }): number {
  if (product.salePrice === null || product.salePrice >= product.price) return 0;
  return Math.round(((product.price - product.salePrice) / product.price) * 100);
}

export function formatPKR(amount: number): string {
  return `Rs ${amount.toLocaleString("en-PK")}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
