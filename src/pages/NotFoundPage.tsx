import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16 text-center">
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-walnut">
          404 Error
        </span>
        <h1 className="mt-2 font-serif text-7xl font-semibold text-emerald-deep">
          Page Not Found
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-stone-600">
          The room or piece you are looking for is not in our current collection.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-full bg-emerald-deep px-7 py-3 text-sm font-semibold text-ivory transition hover:bg-brass hover:text-obsidian"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
