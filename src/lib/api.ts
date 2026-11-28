import type {
  CategoryInput,
  CheckoutInput,
  ContactInquiryInput,
  Finish,
  NewsletterInput,
  OrderStatus,
  ProductInput,
} from "@shared/schemas";

export interface CategoryDTO {
  id: number;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  displayOrder: number;
  productCount?: number;
}

export interface ProductDTO {
  id: number;
  categoryId: number;
  categoryName: string;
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
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItemDTO {
  id: number;
  orderId: number;
  productId: number | null;
  productName: string;
  productImage: string;
  finishName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderDTO {
  id: number;
  orderNumber: string;
  userId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  paymentMethod: string;
  notes: string;
  subtotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItemDTO[];
}

export interface InquiryDTO {
  id: number;
  name: string;
  email: string;
  phone: string;
  referralSource: string;
  message: string;
  status: "new" | "resolved";
  createdAt: string;
}

export interface SubscriberDTO {
  id: number;
  email: string;
  createdAt: string;
}

export interface DashboardStatsDTO {
  totalProducts: number;
  activeProducts: number;
  lowStockCount: number;
  totalCategories: number;
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  newInquiries: number;
  totalSubscribers: number;
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const isFormData = init?.body instanceof FormData;
  const res = await fetch(url, {
    credentials: "include",
    ...init,
    headers: isFormData
      ? init?.headers
      : {
          "Content-Type": "application/json",
          ...(init?.headers ?? {}),
        },
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const issueMessage = Array.isArray(payload?.issues) && payload.issues[0]?.message;
    throw new Error(issueMessage || payload?.error || `Request failed (${res.status})`);
  }
  return payload as T;
}

export const storeApi = {
  getCategories: () => request<{ categories: CategoryDTO[] }>("/api/categories"),

  getProducts: (params?: {
    category?: string;
    search?: string;
    sort?: string;
    inStock?: boolean;
  }) => {
    const qs = new URLSearchParams();
    if (params?.category && params.category !== "all") qs.set("category", params.category);
    if (params?.search) qs.set("search", params.search);
    if (params?.sort) qs.set("sort", params.sort);
    if (params?.inStock) qs.set("inStock", "true");
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<{ products: ProductDTO[] }>(`/api/products${suffix}`);
  },

  getProduct: (idOrSlug: string) =>
    request<{ product: ProductDTO }>(`/api/products/${encodeURIComponent(idOrSlug)}`),

  likeProduct: (id: number) =>
    request<{ id: number; likes: number }>(`/api/products/${id}/like`, {
      method: "POST",
    }),

  placeOrder: (data: CheckoutInput) =>
    request<{ order: OrderDTO }>("/api/orders", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getMyOrders: () => request<{ orders: OrderDTO[] }>("/api/orders/mine"),

  submitInquiry: (data: ContactInquiryInput) =>
    request<{ inquiry: InquiryDTO }>("/api/inquiries", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  subscribeNewsletter: (data: NewsletterInput) =>
    request<{ subscriber: SubscriberDTO; alreadySubscribed: boolean }>(
      "/api/subscribers",
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    ),
};

export const adminApi = {
  getStats: () => request<{ stats: DashboardStatsDTO }>("/api/admin/stats"),
  getAssets: () => request<{ assets: string[] }>("/api/admin/assets"),

  uploadImage: async (file: File) => {
    const form = new FormData();
    form.append("image", file);
    return request<{ url: string; filename: string }>("/api/admin/upload", {
      method: "POST",
      body: form,
    });
  },

  getProducts: () => request<{ products: ProductDTO[] }>("/api/admin/products"),
  createProduct: (data: ProductInput) =>
    request<{ product: ProductDTO }>("/api/admin/products", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateProduct: (id: number, data: ProductInput) =>
    request<{ product: ProductDTO }>(`/api/admin/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteProduct: (id: number) =>
    request<{ deleted: boolean }>(`/api/admin/products/${id}`, {
      method: "DELETE",
    }),

  createCategory: (data: CategoryInput) =>
    request<{ category: CategoryDTO }>("/api/admin/categories", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateCategory: (id: number, data: CategoryInput) =>
    request<{ category: CategoryDTO }>(`/api/admin/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteCategory: (id: number) =>
    request<{ deleted: boolean }>(`/api/admin/categories/${id}`, {
      method: "DELETE",
    }),

  getOrders: () => request<{ orders: OrderDTO[] }>("/api/admin/orders"),
  updateOrderStatus: (id: number, status: OrderStatus) =>
    request<{ order: OrderDTO }>(`/api/admin/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  getInquiries: () => request<{ inquiries: InquiryDTO[] }>("/api/admin/inquiries"),
  updateInquiryStatus: (id: number, status: "new" | "resolved") =>
    request<{ inquiry: InquiryDTO }>(`/api/admin/inquiries/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  getSubscribers: () =>
    request<{ subscribers: SubscriberDTO[] }>("/api/admin/subscribers"),
};
