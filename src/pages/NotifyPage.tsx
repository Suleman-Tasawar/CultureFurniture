import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Bell, CheckCircle2, Mail } from "lucide-react";
import { newsletterSchema, type NewsletterInput } from "@shared/schemas";
import { storeApi } from "../lib/api";
import { useStore } from "../context/StoreContext";

export default function NotifyPage() {
  const { notify } = useStore();
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterInput>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: NewsletterInput) => {
    try {
      const res = await storeApi.subscribeNewsletter(values);
      setSubscribedEmail(res.subscriber.email);
      reset();
      notify(
        res.alreadySubscribed
          ? "You are already on our launch list!"
          : "Welcome to the ETHNO Woodwares launch list!"
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : "Subscription failed", "error");
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <div className="rounded-3xl bg-emerald-deep px-8 py-14 text-center text-ivory shadow-editorial sm:px-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brass/15 text-brass">
          <Bell className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-serif text-4xl font-semibold text-brass sm:text-5xl">
          Notify the Launch
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ivory/80">
          Subscribe to receive seasonal furniture drops, limited-edition Chiniot wood
          restocks, and private showroom invitations.
        </p>

        {subscribedEmail ? (
          <div className="mx-auto mt-8 max-w-md rounded-2xl border border-brass/40 bg-emerald-rich p-6 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-brass" />
            <p className="mt-2 font-serif text-2xl font-semibold text-ivory">
              You’re on the list
            </p>
            <p className="mt-1 text-xs text-ivory/75">
              We’ll send early release previews to{" "}
              <span className="font-semibold text-brass">{subscribedEmail}</span>.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="mx-auto mt-8 max-w-lg"
          >
            <div className="flex flex-col gap-2 rounded-2xl bg-white p-2 sm:flex-row sm:items-center sm:rounded-full">
              <div className="flex flex-1 items-center gap-2 pl-3">
                <Mail className="h-4 w-4 text-stone-400" />
                <input
                  type="email"
                  {...register("email")}
                  placeholder="Enter your email address"
                  className="w-full bg-transparent py-2 text-sm text-obsidian placeholder:text-stone-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-xl bg-brass px-6 py-2.5 text-sm font-semibold text-obsidian transition hover:bg-sand disabled:opacity-60 sm:rounded-full"
              >
                {isSubmitting ? "Joining..." : "Register"}
              </button>
            </div>
            {errors.email && (
              <p className="mt-2 text-xs text-amber-300">{errors.email.message}</p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
