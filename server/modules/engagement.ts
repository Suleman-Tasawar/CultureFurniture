import { desc, eq } from "drizzle-orm";
import type { AppDatabase } from "../db/client";
import { inquiries, subscribers } from "../db/schema";
import type { ContactInquiryInput, NewsletterInput } from "../../shared/schemas";
import { DomainError } from "./catalog";

export function createEngagementModule(db: AppDatabase) {
  async function submitInquiry(input: ContactInquiryInput) {
    const [created] = await db.insert(inquiries).values(input).returning();
    return created;
  }

  async function listInquiries() {
    return db.select().from(inquiries).orderBy(desc(inquiries.createdAt));
  }

  async function updateInquiryStatus(id: number, status: "new" | "resolved") {
    const [updated] = await db
      .update(inquiries)
      .set({ status })
      .where(eq(inquiries.id, id))
      .returning();

    if (!updated) {
      throw new DomainError("Inquiry not found", 404);
    }
    return updated;
  }

  async function subscribeNewsletter(input: NewsletterInput) {
    const normalized = input.email.toLowerCase();
    const existing = await db
      .select()
      .from(subscribers)
      .where(eq(subscribers.email, normalized))
      .limit(1);

    if (existing.length > 0) {
      return { subscriber: existing[0], alreadySubscribed: true };
    }

    const [created] = await db
      .insert(subscribers)
      .values({ email: normalized })
      .returning();

    return { subscriber: created, alreadySubscribed: false };
  }

  async function listSubscribers() {
    return db.select().from(subscribers).orderBy(desc(subscribers.createdAt));
  }

  return {
    submitInquiry,
    listInquiries,
    updateInquiryStatus,
    subscribeNewsletter,
    listSubscribers,
  };
}

export type EngagementModule = ReturnType<typeof createEngagementModule>;
