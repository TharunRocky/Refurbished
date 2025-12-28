"use client";

import { useEffect, useState } from "react";
import { useSession,signOut } from 'next-auth/react';
import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { User, Package, Heart, Settings, LogOut } from "lucide-react";

export default function Account() {
  const router = useRouter();
   const { data: session, status } = useSession();
  const [orders, setOrders] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      const currentPath = window.location.pathname + window.location.search;
      router.push(`/login?callbackUrl=${encodeURIComponent(currentPath)}`);
    }
    else{
      Promise.all([
      fetch("/api/me").then(r => r.json()),
      fetch("/api/orders").then(r => r.json()),
    ])
      .then(([userData, ordersData]) => {
        setUser(userData);
        setOrders(ordersData || []);
      })
      .catch(() => {
        router.push(`/login?callbackUrl=${encodeURIComponent(currentPath)}`);
      })
      .finally(() => setLoading(false));
    }

  }, [status,router]);

  const handleSignOut = async () => {
    await signOut({
    callbackUrl: '/', // redirect after logout
  });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading account...
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8">My Account</h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

          {/* Sidebar */}
          <Card className="lg:col-span-1 h-fit">
            <CardContent className="p-6">
              <div className="flex flex-col items-center mb-6">
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                  <User className="w-10 h-10 text-blue-600" />
                </div>
                <h3 className="font-semibold text-lg">
                  {user.firstName} {user.lastName}
                </h3>
                <p className="text-sm text-gray-600">
                  {user.email}
                </p>
              </div>

              <nav className="space-y-2">
                <a className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100">
                  <User className="w-5 h-5" /> Profile
                </a>
                <a className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100">
                  <Package className="w-5 h-5" /> Orders
                </a>
                <a className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100">
                  <Heart className="w-5 h-5" /> Wishlist
                </a>
                <a className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100">
                  <Settings className="w-5 h-5" /> Settings
                </a>

                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-3 p-3 rounded-lg text-red-600 hover:bg-red-50 w-full text-left"
                >
                  <LogOut className="w-5 h-5" />
                  Sign Out
                </button>
              </nav>
            </CardContent>
          </Card>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Tabs defaultValue="orders" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="orders">Orders</TabsTrigger>
                <TabsTrigger value="profile">Profile</TabsTrigger>
                <TabsTrigger value="wishlist">Wishlist</TabsTrigger>
              </TabsList>

              {/* Orders */}
              <TabsContent value="orders">
                <Card>
                  <CardHeader>
                    <h2 className="text-2xl font-bold">Order History</h2>
                  </CardHeader>
                  <CardContent>
                    {orders.length > 0 ? (
                      <div className="space-y-4">
                        {orders.map(order => (
                          <div key={order.id} className="border rounded-lg p-4">
                            <div className="flex justify-between mb-3">
                              <div>
                                <p className="font-semibold">
                                  Order #{order.id}
                                </p>
                                <p className="text-sm text-gray-600">
                                  {new Date(order.date).toLocaleDateString()}
                                </p>
                              </div>
                              <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                                {order.status}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <p className="font-semibold text-lg">
                                ₹{order.total.toLocaleString("en-IN")}
                              </p>
                              <Link href={`/track-order?trackingId=${order.trackingId}`}>
                                <Button variant="outline" size="sm">
                                  Track Order
                                </Button>
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                        <p className="text-gray-600 mb-4">No orders yet</p>
                        <Link href="/shop">
                          <Button>Start Shopping</Button>
                        </Link>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Profile */}
              <TabsContent value="profile">
  <Card>
    <CardHeader>
      <h2 className="text-2xl font-bold">Profile Information</h2>
    </CardHeader>

    <CardContent>
      <form className="space-y-4">

        {/* First / Last Name */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label htmlFor="firstName">First Name</Label>
            <Input
              id="firstName"
              value={user.firstName}
              readOnly
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="lastName">Last Name</Label>
            <Input
              id="lastName"
              value={user.lastName}
              readOnly
            />
          </div>
        </div>

        {/* Email */}
        <div className="space-y-1">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={user.email}
            readOnly
          />
        </div>

        {/* Phone */}
        <div className="space-y-1">
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            value={user.phone || ""}
            readOnly
          />
        </div>

        {/* Street Address */}
        <div className="space-y-1">
          <Label htmlFor="street">Street Address</Label>
          <Input
            id="street"
            value={user.address?.street || ""}
            readOnly
          />
        </div>

        {/* City / State / Pincode */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <Label htmlFor="city">City</Label>
            <Input
              id="city"
              value={user.address?.city || ""}
              readOnly
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="state">State</Label>
            <Input
              id="state"
              value={user.address?.state || ""}
              readOnly
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="pincode">Pincode</Label>
            <Input
              id="pincode"
              value={user.address?.pincode || ""}
              readOnly
            />
          </div>
        </div>

      </form>
    </CardContent>
  </Card>
</TabsContent>


              {/* Wishlist */}
              <TabsContent value="wishlist">
                <Card>
                  <CardHeader>
                    <h2 className="text-2xl font-bold">Wishlist</h2>
                  </CardHeader>
                  <CardContent className="text-center py-12">
                    <Heart className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-600 mb-4">Your wishlist is empty</p>
                    <Link href="/shop">
                      <Button>Browse Products</Button>
                    </Link>
                  </CardContent>
                </Card>
              </TabsContent>

            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
