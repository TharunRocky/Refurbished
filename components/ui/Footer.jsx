"use client";

import Link from "next/link";
import {
  Package,
  Mail,
  Phone,
  MapPin,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="container mx-auto px-4 py-12">

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">

          {/* About */}
          <div>
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-white">ReTechie</span>
            </Link>
            <p className="text-sm mb-4">
              India's #1 seller of refurbished laptops. Quality assured, warranty included.
            </p>
            <div className="flex gap-3">
              <Facebook />
              <Twitter />
              <Instagram />
              <Linkedin />
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/shop">Shop All</Link></li>
              <li><Link href="/shop?brand=dell">Dell</Link></li>
              <li><Link href="/shop?brand=hp">HP</Link></li>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/faq">FAQs</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-white font-semibold mb-4">Customer Service</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/track-order">Track Order</Link></li>
              <li><Link href="/account">My Account</Link></li>
              <li><a href="#">Shipping Policy</a></li>
              <li><a href="#">Return Policy</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact</h3>
            <div className="space-y-3 text-sm mb-6">
              <p className="flex gap-2"><MapPin className="w-4 h-4" /> Delhi NCR</p>
              <p className="flex gap-2"><Phone className="w-4 h-4" /> +91 98765 43210</p>
              <p className="flex gap-2"><Mail className="w-4 h-4" /> support@retechie.com</p>
            </div>
            <div className="flex gap-2">
              <Input placeholder="Your email" />
              <Button size="sm">Subscribe</Button>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-6 text-sm flex flex-col md:flex-row justify-between">
          <p>© 2025 ReTechie. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Cookies</a>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
