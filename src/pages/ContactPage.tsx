import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Mail, MapPin, Phone, Send } from "lucide-react";
import { contactInquirySchema, type ContactInquiryInput } from "@shared/schemas";
import { storeApi } from "../lib/api";
import { useStore } from "../context/StoreContext";

export default function ContactPage() {
  const { notify } = useStore();
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInquiryInput>({
    resolver: zodResolver(contactInquirySchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      referralSource: "Instagram / Social Media",
      message: "",
    },
  });

  const onSubmit = async (values: ContactInquiryInput) => {
    try {
      await storeApi.submitInquiry(values);
      setSubmitted(true);
      reset();
      notify("Inquiry received! Our workshop team will respond shortly.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to send message", "error");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-editorial lg:grid-cols-12">
        {/* Info Panel */}
        <div className="flex flex-col justify-between bg-emerald-deep p-8 text-ivory sm:p-10 lg:col-span-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-brass">
              Atelier Concierge
            </span>
            <h1 className="mt-2 font-serif text-4xl font-semibold">
              Get in Touch
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ivory/80">
              Looking for custom wood dimensions, fabric swatches, or architectural trade
              pricing? Send our Chiniot & Lahore workshop team a direct inquiry.
            </p>

            <div className="mt-8 space-y-5 text-sm">
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 text-brass" />
                <div>
                  <p className="font-semibold text-ivory">Phone</p>
                  <a href="tel:+923001234567" className="text-ivory/80 hover:text-brass">
                    +92 300 123 4567
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 text-brass" />
                <div>
                  <p className="font-semibold text-ivory">Email</p>
                  <a
                    href="mailto:support@ethnowoodwares.com"
                    className="text-ivory/80 hover:text-brass"
                  >
                    support@ethnowoodwares.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 text-brass" />
                <div>
                  <p className="font-semibold text-ivory">Showroom</p>
                  <p className="text-ivory/80">Gulberg III, Lahore · Pakistan</p>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-10 text-xs text-ivory/60">
            Workshop Hours: Mon–Sat, 10:00 AM – 8:00 PM PKT
          </p>
        </div>

        {/* Form Panel */}
        <div className="p-8 sm:p-10 lg:col-span-7">
          {submitted ? (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center">
              <CheckCircle2 className="h-12 w-12 text-emerald-deep" />
              <h2 className="mt-4 font-serif text-3xl font-semibold text-obsidian">
                Message Received
              </h2>
              <p className="mt-2 max-w-md text-sm text-stone-600">
                Your inquiry has been logged directly into our studio dashboard. A
                design specialist will reach out within one business day.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-6 rounded-full bg-emerald-deep px-6 py-2.5 text-sm font-semibold text-ivory"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                    Your Name
                  </label>
                  <input
                    {...register("name")}
                    placeholder="Hamza Tariq"
                    className="mt-1.5 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                    Email
                  </label>
                  <input
                    type="email"
                    {...register("email")}
                    placeholder="hamza@example.com"
                    className="mt-1.5 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                    Phone Number
                  </label>
                  <input
                    {...register("phone")}
                    placeholder="+92 321 9876543"
                    className="mt-1.5 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                    How did you find us?
                  </label>
                  <select
                    {...register("referralSource")}
                    className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
                  >
                    <option value="Instagram / Social Media">
                      Instagram / Social Media
                    </option>
                    <option value="Friend or Architect Referral">
                      Friend or Architect Referral
                    </option>
                    <option value="Google Search">Google Search</option>
                    <option value="Lahore Showroom Visit">Lahore Showroom Visit</option>
                  </select>
                  {errors.referralSource && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.referralSource.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                  Message
                </label>
                <textarea
                  rows={4}
                  {...register("message")}
                  placeholder="Tell us about the piece, dimensions, or wood finish you have in mind..."
                  className="mt-1.5 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm focus:border-emerald-deep focus:outline-none"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-deep py-3.5 text-sm font-semibold text-ivory transition hover:bg-brass hover:text-obsidian disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {isSubmitting ? "Sending..." : "Send Inquiry"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
