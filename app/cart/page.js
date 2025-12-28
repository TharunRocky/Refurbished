"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";
import { useSession } from 'next-auth/react';

export default function Cart() {
  const router = useRouter();
   const { data: session, status } = useSession();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  /* =========================
     LOAD CART FROM DB
  ========================= */
  const loadCart = async () => {

    if(!session){
      setLoading(true);
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      setCartItems(cart);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const res = await fetch("/api/cart");
      const data = await res.json();
      setCartItems(data.items || []);
    } catch (err) {
      console.error("Failed to load cart", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const saveLocalCart = (cart) => {
  localStorage.setItem("cart", JSON.stringify(cart));
  setCartItems(cart);
};

  /* =========================
     UPDATE QUANTITY (DB)
  ========================= */
  const updateQuantity = async (id, change) => {
  // ⛔ wait until auth status is resolved
  if (status === "loading") return;

  if (status === "unauthenticated") {
    setLoading(true);

    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const item = cart.find(i => i.id === id);

    if (!item) {
      setLoading(false);
      return;
    }

    item.quantity = Math.max(1, item.quantity + change);

    saveLocalCart(cart);
    window.dispatchEvent(new Event("cartUpdated"));

    setLoading(false);
    return;
  }

  try {
    setLoading(true);

    const res = await fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: id,
        change,
      }),
    });

    if (!res.ok) {
      throw new Error("Failed to update quantity");
    }

    await loadCart(); 
    window.dispatchEvent(new Event("cartUpdated"));
  } catch (err) {
    console.error("Quantity update failed", err);
  } finally {
    setLoading(false);
  }
};


  /* =========================
     REMOVE ITEM (DB)
  ========================= */
 const removeItem = async (id) => {
  // ⛔ wait until auth state is resolved
  if (status === "loading") return;

  /* =========================
     GUEST USER → localStorage
  ========================= */
  if (status === "unauthenticated") {
    setLoading(true);

    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const updated = cart.filter(item => item.id !== id);

    saveLocalCart(updated);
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
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: id }),
    });

    if (!res.ok) {
      throw new Error("Failed to remove item");
    }

    await loadCart(); // DB refresh
    window.dispatchEvent(new Event("cartUpdated"));
  } catch (err) {
    console.error("Remove item failed", err);
  } finally {
    setLoading(false);
  }
};

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const total = subtotal;

  /* =========================
     LOADING STATE
  ========================= */
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg font-semibold">Loading cart...</p>
      </div>
    );
  }

  /* =========================
     EMPTY CART
  ========================= */
  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center py-16">
        <div className="text-center">
          <ShoppingBag className="w-24 h-24 mx-auto text-gray-300 mb-6" />
          <h2 className="text-3xl font-bold mb-4">Your cart is empty</h2>
          <p className="text-gray-600 mb-8">
            Add some amazing refurbished laptops to your cart!
          </p>
          <Link href="/shop">
            <Button size="lg">
              Continue Shopping
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  /* =========================
     UI
  ========================= */
  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map(item => (
              <Card key={item.id}>
                <CardContent className="p-6">
                  <div className="flex gap-6">

                    <Link href={`/product/${item.id}`}>
                      <div className="w-32 h-32 bg-gray-100 rounded-lg overflow-hidden">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </Link>

                    <div className="flex-1">
                      <Link href={`/product/${item.id}`}>
                        <h3 className="font-semibold mb-2 hover:text-blue-600">
                          {item.name}
                        </h3>
                      </Link>

                      <p className="text-sm text-gray-600 mb-4">
                        {item.processor} | {item.ram} | {item.storage}
                      </p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => updateQuantity(item.id, -1)}
                          >
                            <Minus className="w-4 h-4" />
                          </Button>

                          <span className="font-semibold w-8 text-center">
                            {item.quantity}
                          </span>

                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => updateQuantity(item.id, 1)}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>

                        <div className="flex items-center gap-4">
                          <span className="text-xl font-bold text-blue-600">
                            ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                          </span>

                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeItem(item.id)}
                          >
                            <Trash2 className="w-5 h-5 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    </div>

                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <h2 className="text-2xl font-bold">Order Summary</h2>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">
                    Subtotal ({cartItems.length} items)
                  </span>
                  <span className="font-semibold">
                    ₹{subtotal.toLocaleString("en-IN")}
                  </span>
                </div>

                <Separator />

                <div className="flex justify-between text-lg">
                  <span className="font-semibold">Total</span>
                  <span className="font-bold text-blue-600">
                    ₹{total.toLocaleString("en-IN")}
                  </span>
                </div>
              </CardContent>

              <CardFooter className="flex-col gap-3">
                <Button
                  className="w-full"
                  size="lg"
                  onClick={() => router.push("/checkout")}
                >
                  Proceed to Checkout
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>

                <Link href="/shop" className="w-full">
                  <Button variant="outline" className="w-full">
                    Continue Shopping
                  </Button>
                </Link>
              </CardFooter>
            </Card>

            <Card className="mt-4">
              <CardContent className="p-6 space-y-3 text-sm">
                <div className="flex items-center gap-3">
                  ✔ Free Pan India Delivery
                </div>
                <div className="flex items-center gap-3">
                  ✔ 7-Day Return Policy
                </div>
                <div className="flex items-center gap-3">
                  ✔ Warranty Included
                </div>
                <div className="flex items-center gap-3">
                  ✔ Secure Payment
                </div>
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </div>
  );
}
