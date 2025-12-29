"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle } from "lucide-react";

export default function OrderSuccessPage() {
  const { orderId } = useParams(); // ✅ REQUIRED

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!orderId) return;

    const fetchOrder = async () => {
      try {
        setLoading(true);

        const res = await fetch(`/api/orders/track/${orderId}`);
        if (!res.ok) throw new Error("Order not found");

        const data = await res.json();

        // handle wrapped or direct API responses
        const orderData = data.order || data;

        // force re-render
        setOrder({ ...orderData });
      } catch (err) {
        console.error("Fetch order failed:", err);
        setOrder(null);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
    //sendOrderWhatsApp();
   // NotifyUsers();
  }, [orderId]);


  // const sendOrderWhatsApp = async () => {
  //   await fetch("/api/orders/create", {
  //     method: "POST",
  //     headers: { "Content-Type": "application/json" },
  //     body: JSON.stringify({
  //       phone: "91xxxxx",
  //       template: "hello_world",
  //       variables: [
  //         orderId,
  //         "₹999",
  //         "Cash on Delivery"
  //       ]
  //     })
  //   });
  // };

   const NotifyUsers = async () => {
    await fetch("/api/orders/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: "ORD12345",
        customerName: "Raj",
        customerPhone: "917799787548",
        totalAmount: "999",
        paymentMethod: "COD"
      }
      )
    });
  };

  if (!orderId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Preparing your order...
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Order not found</h2>
          <Link href="/">
            <Button>Go to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  /* =====================
     SUCCESS UI
  ===================== */

  return (
    <div className="min-h-screen py-16">
      <div className="container mx-auto px-4">
        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-12 text-center">

            <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />

            <h1 className="text-3xl font-bold mb-4">
              Order Placed Successfully!
            </h1>

            <p className="text-gray-600 mb-8">
              Thank you for your order. We’ve received it and will begin
              processing shortly.
            </p>

            <div className="bg-gray-50 rounded-lg p-6 mb-8 text-left">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Order ID</p>
                  <p className="font-semibold">
                    {order.id || order._id}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Tracking ID</p>
                  <p className="font-semibold">{orderId}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Amount</p>
                  <p className="font-semibold text-blue-600">
                    ₹{order.total?.toLocaleString("en-IN")}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Payment Method</p>
                  <p className="font-semibold">
                    {order.paymentMethod || "Cash on Delivery"}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Link href={`/track-order?trackingId=${orderId}`}>
                <Button className="w-full" size="lg">
                  Track Your Order
                </Button>
              </Link>

              <Link href="/shop">
                <Button variant="outline" className="w-full" size="lg">
                  Continue Shopping
                </Button>
              </Link>
            </div>

          </CardContent>
        </Card>
      </div>
    </div>
  );
}