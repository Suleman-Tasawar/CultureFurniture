import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-obsidian text-ivory">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <Link to="/" className="inline-flex items-center gap-3">
            <img
              src="/assets/logo.svg"
              alt="ETHNO Woodwares"
              className="h-10 w-10 rounded-lg bg-emerald-deep p-1.5"
            />
            <span className="font-serif text-2xl font-semibold text-brass">
              ETHNO Woodwares
            </span>
          </Link>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-ivory/70">
            Celebrating Pakistani heritage woodworking through contemporary, enduring
            silhouettes—hand-finished in solid sheesham, walnut, and hammered brass.
          </p>
          <div className="mt-6 flex items-center gap-4">
            <a
              href="#facebook"
              aria-label="Facebook"
              className="rounded-full bg-white/10 p-2.5 transition hover:bg-brass/20"
            >
              <img src="/assets/facebook.svg" alt="Facebook" className="h-4 w-4" />
            </a>
            <a
              href="#instagram"
              aria-label="Instagram"
              className="rounded-full bg-white/10 p-2.5 transition hover:bg-brass/20"
            >
              <img src="/assets/instagram.svg" alt="Instagram" className="h-4 w-4" />
            </a>
            <a
              href="#linkedin"
              aria-label="LinkedIn"
              className="rounded-full bg-white/10 p-2.5 transition hover:bg-brass/20"
            >
              <img src="/assets/linkedin.svg" alt="LinkedIn" className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-serif text-lg font-semibold text-brass">Collections</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
            <li>
              <Link to="/products/sofas" className="hover:text-brass">
                Sofas & Lounges
              </Link>
            </li>
            <li>
              <Link to="/products/beds" className="hover:text-brass">
                Heritage Beds
              </Link>
            </li>
            <li>
              <Link to="/products/tables" className="hover:text-brass">
                Tables & Consoles
              </Link>
            </li>
            <li>
              <Link to="/products/closets" className="hover:text-brass">
                Wardrobes & Closets
              </Link>
            </li>
            <li>
              <Link to="/products/racks" className="hover:text-brass">
                Entryway & Racks
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-lg font-semibold text-brass">House</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
            <li>
              <Link to="/about" className="hover:text-brass">
                Our Craftsmanship
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-brass">
                Custom Orders & Contact
              </Link>
            </li>
            <li>
              <Link to="/notify" className="hover:text-brass">
                Launch Notifications
              </Link>
            </li>
            <li>
              <Link to="/auth" className="hover:text-brass">
                Sign In / Admin Portal
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-ivory/50">
        © {new Date().getFullYear()} ETHNO Woodwares (CultureFurniture). Crafted with
        Pakistani heritage.
      </div>
    </footer>
  );
}
