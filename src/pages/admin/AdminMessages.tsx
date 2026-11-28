import { useEffect, useState } from "react";
import { CheckCircle2, Mail, MessageSquare } from "lucide-react";
import { adminApi, type InquiryDTO, type SubscriberDTO } from "../../lib/api";
import { useStore } from "../../context/StoreContext";

export default function AdminMessages() {
  const { notify } = useStore();
  const [inquiries, setInquiries] = useState<InquiryDTO[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminApi.getInquiries(), adminApi.getSubscribers()])
      .then(([inqRes, subRes]) => {
        setInquiries(inqRes.inquiries);
        setSubscribers(subRes.subscribers);
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleInquiryStatus = async (inq: InquiryDTO) => {
    const nextStatus = inq.status === "new" ? "resolved" : "new";
    try {
      const res = await adminApi.updateInquiryStatus(inq.id, nextStatus);
      setInquiries((prev) =>
        prev.map((item) => (item.id === inq.id ? res.inquiry : item))
      );
      notify(`Inquiry marked as ${nextStatus}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed", "error");
    }
  };

  if (loading) {
    return <div className="h-48 animate-pulse rounded-2xl bg-stone-200" />;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-4xl font-semibold text-obsidian">
          Inquiries & Launch List
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Customer custom-order inquiries and newsletter subscribers.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Inquiries */}
        <section className="space-y-4 lg:col-span-8">
          <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-obsidian">
            <MessageSquare className="h-5 w-5 text-emerald-deep" />
            Customer Inquiries ({inquiries.length})
          </h2>

          {inquiries.length === 0 ? (
            <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
              No inquiries received yet.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div
                key={inq.id}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-obsidian">{inq.name}</p>
                    <p className="text-xs text-stone-500">
                      {inq.email} · {inq.phone} · Source: {inq.referralSource}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleInquiryStatus(inq)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                      inq.status === "resolved"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {inq.status === "resolved" ? "Resolved" : "Mark Resolved"}
                  </button>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-stone-700">
                  {inq.message}
                </p>
              </div>
            ))
          )}
        </section>

        {/* Subscribers */}
        <section className="space-y-4 lg:col-span-4">
          <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-obsidian">
            <Mail className="h-5 w-5 text-emerald-deep" />
            Subscribers ({subscribers.length})
          </h2>

          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            {subscribers.length === 0 ? (
              <p className="text-center text-sm text-stone-500">
                No launch subscribers yet.
              </p>
            ) : (
              <ul className="divide-y divide-stone-100 text-sm">
                {subscribers.map((sub) => (
                  <li key={sub.id} className="py-2.5">
                    <p className="font-medium text-obsidian">{sub.email}</p>
                    <p className="text-[11px] text-stone-400">
                      {new Date(sub.createdAt).toLocaleDateString("en-PK")}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
