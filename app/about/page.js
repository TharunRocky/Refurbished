"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import {
  CheckCircle,
  Award,
  Users,
  Truck,
  Shield,
  Heart,
} from "lucide-react";

export default function About() {
  const features = [
    {
      icon: Award,
      title: "Certified Quality",
      description:
        "Every laptop undergoes rigorous testing and certification process",
    },
    {
      icon: Shield,
      title: "Warranty Included",
      description: "Up to 3 years warranty on all refurbished laptops",
    },
    {
      icon: Truck,
      title: "Free Shipping",
      description: "Free Pan India delivery with secure packaging",
    },
    {
      icon: Users,
      title: "10,000+ Happy Customers",
      description: "Trusted by thousands of customers across India",
    },
  ];

  const values = [
    {
      title: "Quality First",
      description:
        "We never compromise on quality. Every device is thoroughly tested and certified.",
    },
    {
      title: "Customer Satisfaction",
      description:
        "Your satisfaction is our priority. We provide excellent support and service.",
    },
    {
      title: "Sustainability",
      description:
        "We believe in reducing e-waste and promoting sustainable technology consumption.",
    },
    {
      title: "Transparency",
      description:
        "Complete transparency in product condition, pricing, and warranty terms.",
    },
  ];

  return (
    <div className="min-h-screen">

      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-20">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h1 className="text-5xl font-bold mb-6">About ReTechie</h1>
          <p className="text-xl text-gray-600">
            India&apos;s #1 destination for high-quality refurbished laptops.
            We make premium technology accessible and affordable for everyone.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-3xl font-bold mb-6 text-center">Our Story</h2>
          <p className="text-gray-600 mb-4">
            ReTechie was founded with a simple mission: to make quality technology
            accessible to everyone while promoting sustainability.
          </p>
          <p className="text-gray-600 mb-4">
            Our experts refurbish laptops from top brands like Dell, HP, and
            Lenovo using a comprehensive 50-point inspection process.
          </p>
          <p className="text-gray-600">
            Today, we proudly serve thousands of customers across India with
            quality, affordability, and environmental responsibility.
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-12 text-center">
            Why Choose ReTechie?
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <Card key={i}>
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Icon className="w-8 h-8 text-blue-600" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">
                      {f.title}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      {f.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-3xl font-bold mb-12 text-center">
            Our Values
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            {values.map((v, i) => (
              <Card key={i}>
                <CardContent className="p-6 flex gap-3">
                  <CheckCircle className="w-6 h-6 text-green-600 mt-1" />
                  <div>
                    <h3 className="font-semibold text-lg mb-1">
                      {v.title}
                    </h3>
                    <p className="text-gray-600">{v.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="container mx-auto px-4 grid md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-4xl font-bold">10,000+</div>
            <div className="text-blue-100">Happy Customers</div>
          </div>
          <div>
            <div className="text-4xl font-bold">5,000+</div>
            <div className="text-blue-100">Laptops Sold</div>
          </div>
          <div>
            <div className="text-4xl font-bold">98%</div>
            <div className="text-blue-100">Satisfaction Rate</div>
          </div>
          <div>
            <div className="text-4xl font-bold">3 Years</div>
            <div className="text-blue-100">Max Warranty</div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <Heart className="w-16 h-16 text-blue-600 mx-auto mb-6" />
          <h2 className="text-3xl font-bold mb-4">
            Join Thousands of Happy Customers
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Experience the ReTechie difference today.
          </p>

          <Link href="/shop">
            <button className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700">
              Shop Now
            </button>
          </Link>
        </div>
      </section>

    </div>
  );
}
