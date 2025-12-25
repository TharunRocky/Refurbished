import './globals.css'
import { Toaster } from '@/components/ui/toaster'
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import { SessionProviderWrapper } from './providers';

export const metadata = {
  title: 'ReTech Store - Refurbished Laptops',
  description: 'Premium refurbished laptops with warranty & quality assurance',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SessionProviderWrapper>
        <Navbar />
        {children}
        <Footer />
        <Toaster />
        </SessionProviderWrapper>
      </body>
    </html>
  )
}