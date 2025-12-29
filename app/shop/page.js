"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useSession } from "next-auth/react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
  Star,
  Heart,
  ShoppingCart,
  Filter,
  X,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const API_BASE ="/api";

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [sortBy, setSortBy] = useState("featured");
  const { data: session, status } = useSession();
  const [cartItems, setCartItems] = useState([]);
  const [priceRange, setPriceRange] = useState([0, 100000]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  /* =========================
     FETCH PRODUCTS
  ========================= */
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const res = await fetch(`${API_BASE}/products`);
        const data = await res.json();
        setProducts(data || []);
      } catch (err) {
        console.error("Failed to load products", err);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  /* =========================
     DERIVED DATA
  ========================= */
  const brands = useMemo(
    () => [...new Set(products.map(p => p.brand))],
    [products]
  );

  const categories = useMemo(
    () => [...new Set(products.map(p => p.category))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (selectedBrands.length > 0) {
      result = result.filter(p => selectedBrands.includes(p.brand));
    }

    if (selectedCategories.length > 0) {
      result = result.filter(p => selectedCategories.includes(p.category));
    }

    result = result.filter(
      p => p.price >= priceRange[0] && p.price <= priceRange[1]
    );

    switch (sortBy) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;
      case "name":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }

    return result;
  }, [products, selectedBrands, selectedCategories, priceRange, sortBy]);

 const saveLocalCart = (cart) => {
  localStorage.setItem("cart", JSON.stringify(cart));
  setCartItems(cart);
  window.dispatchEvent(new Event("cartUpdated"));
};

  const addToCart = async (product) => {
    if(!session){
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
      saveLocalCart(cart);
      setLoading(false);
      return;
    }
  try {
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product: {
          id: product.id,        // MUST match DB ObjectId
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

    // keep your existing UI listeners working
    window.dispatchEvent(new Event("cartUpdated"));
  } catch (error) {
    console.error("Add to cart error:", error);
  }
};

  /* =========================
     FILTER HELPERS
  ========================= */
  const handleToggle = (value, setter) => {
    setter(prev =>
      prev.includes(value)
        ? prev.filter(v => v !== value)
        : [...prev, value]
    );
  };

  const clearFilters = () => {
    setSelectedBrands([]);
    setSelectedCategories([]);
    setPriceRange([0, 100000]);
    setSortBy("featured");
  };

  /* =========================
     COMPONENTS
  ========================= */
  const FilterSection = () => (
    <div className="space-y-6">
      {/* Brands */}
      <div>
        <h3 className="font-semibold mb-4">Brands</h3>
        {brands.map(brand => (
          <div key={brand} className="flex items-center space-x-2">
            <Checkbox
              checked={selectedBrands.includes(brand)}
              onCheckedChange={() =>
                handleToggle(brand, setSelectedBrands)
              }
            />
            <Label className="cursor-pointer">{brand}</Label>
          </div>
        ))}
      </div>

      {/* Categories */}
      <div>
        <h3 className="font-semibold mb-4">Category</h3>
        {categories.map(category => (
          <div key={category} className="flex items-center space-x-2">
            <Checkbox
              checked={selectedCategories.includes(category)}
              onCheckedChange={() =>
                handleToggle(category, setSelectedCategories)
              }
            />
            <Label className="cursor-pointer">{category}</Label>
          </div>
        ))}
      </div>

      {/* Price */}
      <div>
        <h3 className="font-semibold mb-4">Price Range</h3>
        <Slider
          min={0}
          max={100000}
          step={1000}
          value={priceRange}
          onValueChange={setPriceRange}
        />
        <div className="flex justify-between text-sm mt-2">
          <span>₹{priceRange[0].toLocaleString("en-IN")}</span>
          <span>₹{priceRange[1].toLocaleString("en-IN")}</span>
        </div>
      </div>

      <Button variant="outline" onClick={clearFilters} className="w-full">
        <X className="w-4 h-4 mr-2" /> Clear Filters
      </Button>
    </div>
  );

  const ProductCard = ({ product }) => (
    <Card className="group overflow-hidden hover:shadow-xl transition">
      <CardHeader className="p-0 relative">
        {/* <Link href={`/product/${product.id}`}> */}
          <img
            src={product.image}
            alt={product.name}
            className="aspect-square w-full object-cover group-hover:scale-110 transition"
          />
        {/* </Link> */}

        <div className="absolute top-3 left-3 flex gap-2">
          {product.isSale && <Badge variant="destructive">Sale</Badge>}
          {product.isHot && <Badge className="bg-orange-500">Hot</Badge>}
        </div>

        <Button
          variant="ghost"
          size="icon"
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
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading products...
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">

        <h1 className="text-4xl font-bold mb-2">
          Shop Refurbished Laptops
        </h1>
        <p className="text-gray-600 mb-8">
          Showing {filteredProducts.length} products
        </p>

        <div className="flex flex-col lg:flex-row gap-8">

          {/* Desktop Filters */}
          <aside className="hidden lg:block w-64">
            <Card className="sticky top-4">
              <CardContent>
                <FilterSection />
              </CardContent>
            </Card>
          </aside>

          {/* Mobile Filters */}
          <div className="lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="w-full">
                  <Filter className="w-4 h-4 mr-2" /> Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <FilterSection />
              </SheetContent>
            </Sheet>
          </div>

          {/* Products */}
          <div className="flex-1">
            <div className="mb-6 flex justify-end">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="featured">Featured</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                  <SelectItem value="name">Name: A to Z</SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <p className="text-xl text-gray-600 mb-4">
                  No products found
                </p>
                <Button onClick={clearFilters}>Clear Filters</Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
