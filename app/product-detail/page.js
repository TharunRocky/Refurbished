"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import {
  Star,
  Heart,
  ShoppingCart,
  Minus,
  Plus,
  Check,
  Truck,
  RotateCcw,
  Shield,
  ChevronLeft,
} from "lucide-react";
import { toast } from "../hooks/use-toast";

const API_BASE ="/api";

export default function ProductDetail({ id }) {
  const router = useRouter();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);

  /* =========================
     FETCH PRODUCT
  ========================= */
  useEffect(() => {
    const loadProduct = async () => {
      try {
        const res = await fetch(`${API_BASE}/products/${id}`);
        const data = await res.json();
        setProduct(data);

        const relatedRes = await fetch(
          `${API_BASE}/products?brand=${data.brand}&limit=4`
        );
        const related = await relatedRes.json();
        setRelatedProducts(related.filter(p => p.id !== data.id));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Link href="/shop">
          <Button>Back to Shop</Button>
        </Link>
      </div>
    );
  }

  /* =========================
     CART ACTIONS
  ========================= */
  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const existing = cart.find(i => i.id === product.id);

    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({ ...product, quantity });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cartUpdated"));

    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    });
  };

  const buyNow = () => {
    addToCart();
    router.push("/cart");
  };

  /* =========================
     UI
  ========================= */
  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">

        {/* Breadcrumb */}
        <Link
          href="/shop"
          className="flex items-center text-gray-600 hover:text-blue-600 mb-6"
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Back to Shop
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">

          {/* Images */}
          <div>
            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-4">
              <img
                src={product.images?.[selectedImage] || product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="grid grid-cols-4 gap-2">
              {(product.images || [product.image]).map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-square border-2 rounded-lg ${
                    selectedImage === idx
                      ? "border-blue-600"
                      : "border-transparent"
                  }`}
                >
                  <img src={img} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div>
            <div className="flex gap-2 mb-3">
              {product.isSale && <Badge variant="destructive">Sale</Badge>}
              {product.isHot && <Badge className="bg-orange-500">Hot</Badge>}
              <Badge variant="outline">{product.condition}</Badge>
            </div>

            <h1 className="text-3xl font-bold mb-4">{product.fullName}</h1>

            <div className="flex items-center gap-4 mb-6">
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < Math.floor(product.rating)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
              <span className="text-gray-600">
                ({product.reviews} reviews)
              </span>
            </div>

            <div className="flex items-baseline gap-4 mb-6">
              <span className="text-4xl font-bold text-blue-600">
                ₹{product.price.toLocaleString("en-IN")}
              </span>
              <span className="text-2xl line-through text-gray-400">
                ₹{product.originalPrice.toLocaleString("en-IN")}
              </span>
              <Badge className="bg-green-500">{product.discount}% OFF</Badge>
            </div>

            <p className="text-gray-600 mb-6">{product.description}</p>

            {/* Quantity */}
            <div className="mb-6">
              <label className="block mb-2 font-medium">Quantity</label>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Minus />
                </Button>
                <span className="w-12 text-center font-semibold">
                  {quantity}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  <Plus />
                </Button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4 mb-6">
              <Button className="flex-1" size="lg" onClick={addToCart}>
                <ShoppingCart className="mr-2" /> Add to Cart
              </Button>
              <Button size="lg" variant="outline" onClick={buyNow}>
                Buy Now
              </Button>
              <Button size="lg" variant="outline">
                <Heart />
              </Button>
            </div>

            {/* Features */}
            <div className="space-y-3 text-sm">
              <div className="flex gap-3">
                <Truck className="text-blue-600" /> Free Pan India Delivery
              </div>
              <div className="flex gap-3">
                <RotateCcw className="text-blue-600" /> 7-Day Return Policy
              </div>
              <div className="flex gap-3">
                <Shield className="text-blue-600" /> {product.warranty} Warranty
              </div>
              <div className="flex gap-3 text-green-600">
                <Check /> In Stock
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="description">
          <TabsList>
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="specifications">Specifications</TabsTrigger>
            <TabsTrigger value="warranty">Warranty</TabsTrigger>
            <TabsTrigger value="reviews">
              Reviews ({product.reviews})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="description">
            <Card>
              <CardContent className="p-6">
                {product.description}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="specifications">
            <Card>
              <CardContent className="p-6 space-y-3">
                <p><b>Processor:</b> {product.processor}</p>
                <p><b>RAM:</b> {product.ram}</p>
                <p><b>Storage:</b> {product.storage}</p>
                <p><b>Graphics:</b> {product.graphics}</p>
                <p><b>Display:</b> {product.screen}</p>
                <p><b>Condition:</b> {product.condition}</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <h2 className="text-3xl font-bold mb-8">Related Products</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map(rp => (
                <Link key={rp.id} href={`/product/${rp.id}`}>
                  <Card className="hover:shadow-lg transition">
                    <img src={rp.image} className="aspect-square object-cover" />
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-sm mb-2">{rp.name}</h3>
                      <span className="font-bold text-blue-600">
                        ₹{rp.price.toLocaleString("en-IN")}
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
