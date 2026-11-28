import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import CartDrawer from "./CartDrawer";
import AssuranceStrip from "./AssuranceStrip";
import Footer from "./Footer";
import ToastViewport from "./ToastViewport";

export default function StorefrontLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory text-obsidian">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <AssuranceStrip />
      <Footer />
      <CartDrawer />
      <ToastViewport />
    </div>
  );
}
