"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useSession } from "next-auth/react";
import {
  ShoppingCart,
  User,
  Search,
  Menu,
  Heart,
  Package,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const Navbar = () => {
  const pathname = usePathname();
  const [cartCount, setCartCount] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const { data: session, status } = useSession();

  useEffect(() => {
    updateCartCount();
    window.addEventListener("cartUpdated", updateCartCount);

    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("cartUpdated", updateCartCount);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [status]);

const updateCartCount = async () => {
  try {
    // ⛔ wait until auth status is resolved
    if (status === "loading") return;

    let items = [];

    /* =========================
       GUEST USER
    ========================= */
    if (status === "unauthenticated") {
      items = JSON.parse(localStorage.getItem("cart") || "[]");
    }

    /* =========================
       LOGGED-IN USER
    ========================= */
    if (status === "authenticated") {
      const res = await fetch("/api/cart");
      if (!res.ok) return;

      const data = await res.json();
      items = data.items || [];
    }

    setCartCount(
      items.reduce((sum, item) => sum + item.quantity, 0)
    );
  } catch (error) {
    console.error("Failed to update cart count", error);
  }
};



  const navLinks = [
    { path: "/", label: "Home" },
    { path: "/shop", label: "Shop" },
    { path: "/about", label: "About" },
    { path: "/faq", label: "FAQ" },
  ];

  return (
    <nav
      className={`sticky top-0 z-50 bg-white border-b transition-shadow ${
        isScrolled ? "shadow-md" : ""
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center">
              <Package className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900">ReTechie</span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map(link => (
              <Link
                key={link.path}
                href={link.path}
                className={`font-medium transition-colors hover:text-blue-600 ${
                  pathname === link.path
                    ? "text-blue-600"
                    : "text-gray-700"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Search */}
          <div className="hidden lg:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input placeholder="Search laptops..." className="pl-10" />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <Link href="/track-order">
              <Button variant="ghost" size="icon" className="hidden md:flex">
                <Package className="w-5 h-5" />
              </Button>
            </Link>

            <Button variant="ghost" size="icon" className="hidden md:flex">
              <Heart className="w-5 h-5" />
            </Button>

            <Link href="/cart" className="relative">
              <Button variant="ghost" size="icon">
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 bg-blue-600">
                    {cartCount}
                  </Badge>
                )}
              </Button>
            </Link>

            <Link href="/account">
              <Button variant="ghost" size="icon" className="hidden md:flex">
                <User className="w-5 h-5" />
              </Button>
            </Link>

            {/* Mobile Menu */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <div className="flex flex-col gap-6 mt-8">
                  <Input placeholder="Search laptops..." />
                  {navLinks.map(link => (
                    <Link
                      key={link.path}
                      href={link.path}
                      className={`text-lg font-medium ${
                        pathname === link.path
                          ? "text-blue-600"
                          : "text-gray-700"
                      }`}
                    >
                      {link.label}
                    </Link>
                  ))}
                  <Link href="/track-order">Track Order</Link>
                  <Link href="/account">My Account</Link>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
