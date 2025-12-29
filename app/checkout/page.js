"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useSession,singIn } from 'next-auth/react';
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";
import { toast } from "@/hooks/use-toast";
import { CreditCard, Wallet, Building } from "lucide-react";

const API_BASE ="/api";

export default function Checkout() {
  const router = useRouter();
   const { data: session, status } = useSession();
  const [cartItems, setCartItems] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [showAuth,setShowAuth] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
  });

  useEffect(() => {
  const fetchUser = async () => {
    try {
      const res = await fetch("/api/me");
      const userData = await res.json();

      setFormData({
        fullName: `${userData.firstName || ""} ${userData.lastName || ""}`.trim(),
        email: userData.email || "",
        phone: userData.phone || "",
        address: userData.address?.street || "",
        city: userData.address?.city || "",
        state: userData.address?.state || "",
        pincode: userData.address?.pincode || "",
        country: userData.address?.country || "India",
      });
    } catch (error) {
      console.error("Failed to fetch user data", error);
    }
  };

  fetchUser();
}, []);


  useEffect(() => {
    if (status === 'unauthenticated') {
     const currentPath = window.location.pathname + window.location.search;
      router.push(`/login?callbackUrl=${encodeURIComponent(currentPath)}`);
    } 

  }, [status]);


  useEffect(() => {
  const loadCart = async () => {
    // 🟡 Guest user
    if (!session) {
      console.log("No session");

      const localCart = JSON.parse(
        localStorage.getItem("cart") || "[]"
      );

      if (localCart.length === 0) {
        router.push("/cart");
        return;
      }

      setCartItems(localCart);
      return;
    }

    try {
      const res = await fetch("/api/cart");
      const data = await res.json();

      const items = data.items || [];

      if (items.length === 0) {
        router.push("/cart");
        return;
      }

      setCartItems(items);
    } catch (err) {
      console.error("Failed to load cart", err);
    }
  };

  loadCart();
}, [session, router]);


  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shipping = 0;
  const total = subtotal + shipping;

  const handleInputChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };


  /* =========================
     PLACE ORDER (API)
  ========================= */
  const handleSubmit = async e => {
    e.preventDefault();


    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({
          items: cartItems,
          shipping: formData,
          paymentMethod,
          subtotal,
          total,
        }),
      });

      if (!res.ok) throw new Error();

      const order = await res.json();

      localStorage.removeItem("cart");
      window.dispatchEvent(new Event("cartUpdated"));
      await fetch('api//cart/clear', {
        method: 'DELETE'
      });

      toast({
        title: "Order placed successfully",
        description: `Order ID: ${order.trackingId}`,
      });

      router.push(`/order-success/${order.trackingId}`);
    } catch {
      toast({
        title: "Order failed",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8">Checkout</h1>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Shipping + Payment */}
            <div className="lg:col-span-2 space-y-6">

              {/* Shipping */}
              <Card>
                <CardHeader>
                  <h2 className="text-2xl font-bold">
                    Shipping Information
                  </h2>
                </CardHeader>
                <CardContent className="space-y-4">

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Full Name *</Label>
                      <Input
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div>
                      <Label>Phone *</Label>
                      <Input
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Email *</Label>
                    <Input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div>
                    <Label>Address *</Label>
                    <Input
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <Input
                      placeholder="City"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      required
                    />
                    <Input
                      placeholder="State"
                      name="state"
                      value={formData.state}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <Input
                      placeholder="Pincode"
                      name="pincode"
                      maxLength={6}
                      value={formData.pincode}
                      onChange={handleInputChange}
                      required
                    />
                    <Input
                      name="country"
                      value={formData.country}
                      readOnly
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Payment */}
              <Card>
                <CardHeader>
                  <h2 className="text-2xl font-bold">
                    Payment Method
                  </h2>
                </CardHeader>
                <CardContent>
                  <RadioGroup
                    value={paymentMethod}
                    onValueChange={setPaymentMethod}
                  >
                    <div className="flex gap-3 p-4 border rounded-lg">
                      <RadioGroupItem value="cod" />
                      <Label className="flex gap-3 flex-1">
                        <Wallet /> Cash on Delivery
                      </Label>
                    </div>

                    <div className="flex gap-3 p-4 border rounded-lg opacity-50">
                      <RadioGroupItem value="card" disabled />
                      <Label className="flex gap-3 flex-1">
                        <CreditCard /> Card (Coming soon)
                      </Label>
                    </div>

                    <div className="flex gap-3 p-4 border rounded-lg opacity-50">
                      <RadioGroupItem value="upi" disabled />
                      <Label className="flex gap-3 flex-1">
                        <Building /> UPI (Coming soon)
                      </Label>
                    </div>
                  </RadioGroup>
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <div>
              <Card className="sticky top-4">
                <CardHeader>
                  <h2 className="text-2xl font-bold">
                    Order Summary
                  </h2>
                </CardHeader>
                <CardContent className="space-y-4">

                  {cartItems.map(item => (
                    <div key={item.id} className="flex gap-3">
                      <img
                        src={item.image}
                        className="w-16 h-16 object-cover rounded"
                      />
                      <div>
                        <p className="text-sm font-medium">
                          {item.name}
                        </p>
                        <p className="text-sm">
                          Qty: {item.quantity}
                        </p>
                        <p className="font-semibold">
                          ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>
                  ))}

                  <Separator />

                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span className="text-green-600">FREE</span>
                  </div>

                  <Separator />

                  <div className="flex justify-between text-lg">
                    <span>Total</span>
                    <span className="font-bold text-blue-600">
                      ₹{total.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <Button type="submit" size="lg" className="w-full">
                    Place Order
                  </Button>

                  <p className="text-xs text-gray-500 text-center">
                    By placing this order, you agree to our Terms.
                  </p>
                </CardContent>
              </Card>
            </div>

          </div>
        </form>
      </div>
    </div>
  );
}
