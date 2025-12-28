"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSession } from "next-auth/react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Truck,
  ShieldCheck,
  RotateCcw,
  Headphones,
  Star,
  Heart,
  ShoppingCart,
  ArrowRight,
} from "lucide-react";

/* =========================
   HOME
========================= */

export default function Home() {
  const [products, setProducts] = useState([]);
  const { data: session, status } = useSession();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  /* =========================
     FETCH PRODUCTS
  ========================= */
 useEffect(() => {
  const fetchProducts = async () => {
    try {
      setLoading(true);

      console.log("📡 Fetching products...");
      const res = await fetch("/api/products");

      if (!res.ok) {
        throw new Error("Failed to fetch products");
      }

      const data = await res.json();
      console.log("✅ Products received:", data);

      setProducts(data || []);
    } catch (error) {
      console.error("❌ Product fetch error:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  fetchProducts();
}, []);


  /* =========================
     STATIC DATA
  ========================= */
  const features = [
    {
      id: 1,
      title: "Free Pan India Delivery",
      description: "Wherever you are, ReTechie delivers — Quick & Safe.",
      icon: "truck",
    },
    {
      id: 2,
      title: "Secure Payment",
      description: "Pay with popular and secure payment methods",
      icon: "shield-check",
    },
    {
      id: 3,
      title: "7-days Return Policy",
      description: "Packages must be returned within 7 days",
      icon: "rotate-ccw",
    },
    {
      id: 4,
      title: "24/7 Help Center",
      description: "We'll respond to you within 24 hours",
      icon: "headphones",
    },
  ];

  const brands = [
    { id: 1, name: "Lenovo", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/Lenovo_logo_2015.svg/200px-Lenovo_logo_2015.svg.png" },
    { id: 2, name: "Apple", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Apple_logo_black.svg/200px-Apple_logo_black.svg.png" },
    { id: 3, name: "HP", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/HP_logo_2012.svg/200px-HP_logo_2012.svg.png" },
    { id: 4, name: "Dell", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Dell_Logo.svg/200px-Dell_Logo.svg.png" },
    { id: 5, name: "Intel", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Intel_logo_%282006-2020%29.svg/200px-Intel_logo_%282006-2020%29.svg.png" },
    { id: 6, name: "ASUS", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/ASUS_Logo.svg/200px-ASUS_Logo.svg.png" },
  ];

  const faqs = [
    {
      id: 1,
      question: "What is the difference between a refurbished laptop and a used laptop?",
      answer:
        "A refurbished laptop is restored and certified by professionals, often with a warranty.",
    },
    {
      id: 2,
      question: "Are refurbished laptops reliable?",
      answer:
        "Yes! All refurbished laptops are thoroughly tested and certified.",
    },
    {
      id: 3,
      question: "Do you offer warranty on used laptops?",
      answer:
        "Yes, we offer limited warranty on select laptops.",
    },
    {
      id: 4,
      question: "Which brands of refurbished laptops are available?",
      answer:
        "Dell, HP, Lenovo, Apple, Asus and more.",
    },
  ];

  /* =========================
     FILTERS
  ========================= */
  const featuredProducts = products.slice(0, 8);
  const dellProducts = products.filter(p => p.brand === "Dell").slice(0, 4);
  const hpProducts = products.filter(p => p.brand === "HP").slice(0, 4);

  /* =========================
     HELPERS
  ========================= */
  const getIcon = icon => {
    const icons = {
      truck: Truck,
      "shield-check": ShieldCheck,
      "rotate-ccw": RotateCcw,
      headphones: Headphones,
    };
    const Icon = icons[icon];
    return Icon ? <Icon className="w-8 h-8" /> : null;
  };

  const saveLocalCart = (cart) => {
  localStorage.setItem("cart", JSON.stringify(cart));
  setCartItems(cart);
  // window.dispatchEvent(new Event("cartUpdated"));
};

const addToCart = async (product) => {
  // ⛔ Block while session status is resolving
  if (status === "loading") return;

  /* =========================
     GUEST USER → localStorage
  ========================= */
  if (!session) {
    setLoading(true);

    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const existing = cart.find(item => item.id === product.id);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        ...product,
        quantity: 1,
      });
    }

    saveLocalCart(cart); // your helper
    window.dispatchEvent(new Event("cartUpdated"));

    setLoading(false);
    return;
  }

  /* =========================
     LOGGED-IN USER → DB
  ========================= */
  try {
    setLoading(true);

    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product: {
          id: product.id,          // ✅ matches backend logic
          name: product.name,
          price: product.price,
          image: product.image,
          processor: product.processor,
          ram: product.ram,
          storage: product.storage,
        },
      }),
    });

    if (!res.ok) {
      throw new Error("Failed to add to cart");
    }

    window.dispatchEvent(new Event("cartUpdated"));
  } catch (err) {
    console.error("Add to cart error:", err);
  } finally {
    setLoading(false);
  }
};



  /* =========================
     COMPONENTS
  ========================= */
  const ProductSkeleton = () => (
    <Card className="animate-pulse">
      <div className="aspect-square bg-gray-200" />
      <CardContent className="p-4">
        <div className="h-4 bg-gray-200 rounded mb-2" />
        <div className="h-4 bg-gray-200 rounded w-2/3 mb-4" />
        <div className="h-6 bg-gray-200 rounded w-1/2" />
      </CardContent>
    </Card>
  );

  const ProductCard = ({ product }) => (
    <Card className="group overflow-hidden hover:shadow-xl transition-all">
      <CardHeader className="p-0 relative">
        <Link href={`/product/${product.id}`}>
          <img
            src={product.image}
            alt={product.name}
            className="aspect-square w-full object-cover group-hover:scale-110 transition"
          />
        </Link>

        <div className="absolute top-3 left-3 flex gap-2">
          {product.isSale && <Badge variant="destructive">Sale</Badge>}
          {product.isHot && <Badge className="bg-orange-500">Hot</Badge>}
        </div>

        <Button
          size="icon"
          variant="ghost"
          className="absolute top-3 right-3 bg-white/80"
        >
          <Heart className="w-5 h-5" />
        </Button>
      </CardHeader>

      <CardContent className="p-4">
        <Link href={`/product/${product.id}`}>
          <h3 className="font-semibold text-sm mb-2 hover:text-blue-600">
            {product.name}
          </h3>
        </Link>

        <div className="flex items-center gap-1 mb-2">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`w-4 h-4 ${
                i < Math.floor(product.rating)
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-gray-300"
              }`}
            />
          ))}
          <span className="text-xs text-gray-500 ml-1">
            ({product.reviews})
          </span>
        </div>

        <div className="flex gap-2">
          <span className="text-lg font-bold text-blue-600">
            ₹{product.price.toLocaleString("en-IN")}
          </span>
          <span className="text-sm line-through text-gray-400">
            ₹{product.originalPrice.toLocaleString("en-IN")}
          </span>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Button className="w-full" onClick={() => addToCart(product)}>
          <ShoppingCart className="w-4 h-4 mr-2" /> Add to Cart
        </Button>
      </CardFooter>
    </Card>
  );

  /* =========================
     UI
  ========================= */
  return (
    <div className="min-h-screen">

      {/* HERO */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-20 text-center">
        <Badge className="mb-4 bg-blue-600">Free Pan India Delivery</Badge>
        <h1 className="text-5xl font-bold mb-4">
          Buy Refurbished Laptop Today
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Save Up to 70% with Warranty & Quality Assurance!
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/shop">
            <Button size="lg">
              Shop Now <ArrowRight className="ml-2" />
            </Button>
          </Link>
          <Link href="/about">
            <Button size="lg" variant="outline">
              Learn More
            </Button>
          </Link>
        </div>
      </section>

      {/* FEATURES */}
      <section className="py-12 border-b">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 container mx-auto">
          {features.map(f => (
            <div key={f.id} className="flex gap-4">
              {getIcon(f.icon)}
              <div>
                <h3 className="font-semibold">{f.title}</h3>
                <p className="text-sm text-gray-600">{f.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PRODUCTS */}
      {[
        { title: "Crazy Refurbished Deals", list: featuredProducts },
        { title: "Dell Refurbished Laptops", list: dellProducts },
        { title: "HP Refurbished Laptops", list: hpProducts },
      ].map((section, i) => (
        <section key={i} className="py-16">
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold mb-8">{section.title}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {loading
                ? Array.from({ length: 4 }).map((_, idx) => (
                    <ProductSkeleton key={idx} />
                  ))
                : section.list.map(p => (
                    <ProductCard key={p.id} product={p} />
                  ))}
            </div>
          </div>
        </section>
      ))}

      {/* BRANDS */}
      <section className="py-16 bg-gray-50">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 container mx-auto">
          {brands.map(b => (
            <img
              key={b.id}
              src={b.logo}
              alt={b.name}
              className="mx-auto h-12"
            />
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible>
            {faqs.map(f => (
              <AccordionItem key={f.id} value={String(f.id)}>
                <AccordionTrigger>{f.question}</AccordionTrigger>
                <AccordionContent>{f.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

    </div>
  );
}
