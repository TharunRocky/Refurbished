"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
} from "lucide-react";

const API_BASE = "/api";

/* =========================
   STATUS FLOW (SINGLE SOURCE)
========================= */
const STATUS_FLOW = [
  { key: "confirmed", label: "Order Placed", icon: CheckCircle },
  { key: "processing", label: "Processing", icon: Clock },
  { key: "shipped", label: "Shipped", icon: Package },
  { key: "in_transit", label: "In Transit", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle },
];

export default function TrackOrder() {
  return (
    <Suspense fallback={<div className="p-16 text-center">Loading...</div>}>
      <TrackOrderInner />
    </Suspense>
  );
}

function TrackOrderInner() {
  const searchParams = useSearchParams();
  const paramTrackingId = searchParams.get("trackingId") || "";

  const [trackingId, setTrackingId] = useState(paramTrackingId);
  const [order, setOrder] = useState(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  /* =========================
     FETCH ORDER
  ========================= */
  const fetchOrder = async (id) => {
    if (!id) return;

    setLoading(true);
    setSearched(true);

    try {
      const res = await fetch(`${API_BASE}/orders/track/${id}`);
      if (!res.ok) throw new Error("Not found");
      const data = await res.json();
      setOrder(data);
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     SUBMIT
  ========================= */
  const handleTrack = (e) => {
    e.preventDefault();
    fetchOrder(trackingId);
  };

  /* =========================
     AUTO TRACK FROM URL
  ========================= */
  useEffect(() => {
    if (paramTrackingId) {
      fetchOrder(paramTrackingId);
    }
  }, [paramTrackingId]);

  /* =========================
     TIMELINE BUILDER
  ========================= */
 const buildTimeline = (status) => {
  const normalizedStatus = status?.toLowerCase();

  // If order is cancelled → stop timeline
  if (normalizedStatus === "cancelled") {
    return STATUS_FLOW.map(step => ({
      ...step,
      completed: false,
    }));
  }

  const currentIndex = STATUS_FLOW.findIndex(
    s => s.key === normalizedStatus
  );

  return STATUS_FLOW.map((step, index) => ({
    ...step,
    completed: index <= currentIndex,
  }));
};

  

  return (
    <div className="min-h-screen py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">

          <h1 className="text-4xl font-bold mb-8 text-center">
            Track Your Order
          </h1>

          {/* Search */}
          <Card className="mb-8">
            <CardContent className="p-6">
              <form onSubmit={handleTrack}>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Label htmlFor="trackingId">Tracking ID</Label>
                    <Input
                      id="trackingId"
                      value={trackingId}
                      onChange={(e) => setTrackingId(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" size="lg" disabled={loading}>
                    Track
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Result */}
          {searched && (
            <Card>
              {loading ? (
                <CardContent className="p-12 text-center">
                  Loading order details...
                </CardContent>
              ) : order ? (
                <>
                  <CardHeader>
                    <div className="flex justify-between">
                      <div>
                        <h2 className="text-2xl font-bold">Order Details</h2>
                        <p className="text-gray-600">Order ID: {order.id}</p>
                        <p className="text-gray-600">
                          Tracking ID: {order.trackingId}
                        </p>
                      </div>

                      <span
  className={`px-4 py-2 rounded-full font-semibold capitalize ${
    order.status === "cancelled"
      ? "bg-red-100 text-red-800"
      : "bg-blue-100 text-blue-800"
  }`}
>
  {order.status.replace("_", " ")}
</span>
                    </div>
                  </CardHeader>

                  <CardContent>
                    {/* Timeline */}
                    {order.status === "cancelled" && (
  <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
    This order has been cancelled.
  </div>
)}
                    <div className="mb-8">
                      <h3 className="font-semibold mb-6">Order Timeline</h3>
                      <div className="space-y-6">
                        {buildTimeline(order.status).map((step, idx) => {
                          const Icon = step.icon;
                          return (
                            <div key={idx} className="flex gap-4">
                              <div
                                className={`w-12 h-12 rounded-full flex items-center justify-center ${
                                  step.completed
                                    ? "bg-blue-600 text-white"
                                    : "bg-gray-200 text-gray-400"
                                }`}
                              >
                                <Icon className="w-6 h-6" />
                              </div>
                              <div className="pt-2">
                                <h4
                                  className={`font-semibold ${
                                    step.completed ? "" : "text-gray-400"
                                  }`}
                                >
                                  {step.label}
                                </h4>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Shipping Address */}
                    <div className="bg-gray-50 rounded-lg p-6 mb-6">
                      <h3 className="font-semibold mb-3">Shipping Address</h3>
                      <p>{order.shipping?.fullName}</p>
                      <p className="text-gray-600">{order.shipping?.address}</p>
                      <p className="text-gray-600">
                        {order.shipping?.city}, {order.shipping?.state} -{" "}
                        {order.shipping?.pincode}
                      </p>
                      <p className="text-gray-600">{order.shipping?.phone}</p>
                    </div>

                    {/* Items */}
                    <div>
                      <h3 className="font-semibold mb-4">Order Items</h3>
                      {order.items.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex gap-4 pb-4 border-b mb-4"
                        >
                          <img
                            src={item.image}
                            className="w-20 h-20 object-cover rounded"
                          />
                          <div>
                            <h4 className="font-semibold">{item.name}</h4>
                            <p className="text-sm text-gray-600">
                              Qty: {item.quantity}
                            </p>
                            <p className="font-semibold text-blue-600">
                              ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Total */}
                    <div className="mt-6 pt-6 border-t flex justify-between text-lg">
                      <span className="font-semibold">Total</span>
                      <span className="font-bold text-blue-600">
                        ₹{order.total.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </CardContent>
                </>
              ) : (
                <CardContent className="p-12 text-center">
                  <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-xl font-semibold mb-2">
                    Order not found
                  </h3>
                  <p className="text-gray-600">
                    Please check your Tracking ID.
                  </p>
                </CardContent>
              )}
            </Card>
          )}

        </div>
      </div>
    </div>
  );
}
