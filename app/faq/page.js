"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, Phone, MessageCircle } from "lucide-react";

export default function FAQ() {
  const faqs = [
    {
      category: "General",
      questions: [
        {
          q: "What is a refurbished laptop?",
          a: "A refurbished laptop is a pre-owned device that has been professionally restored to full working condition. It undergoes thorough testing, cleaning, repairs if needed, and quality checks before being sold with a warranty.",
        },
        {
          q: "Are refurbished laptops reliable?",
          a: "Yes! All our refurbished laptops undergo a rigorous 50-point inspection and testing process. They are certified for quality and come with warranty coverage for your peace of mind.",
        },
        {
          q: "What brands do you offer?",
          a: "We offer refurbished laptops from top brands including Dell, HP, Lenovo, Apple MacBooks, ASUS, Acer, and more.",
        },
      ],
    },
    {
      category: "Ordering & Shipping",
      questions: [
        {
          q: "Do you offer free shipping?",
          a: "Yes! We provide free Pan India delivery on all orders.",
        },
        {
          q: "How long does delivery take?",
          a: "Delivery typically takes 3–7 business days depending on your location.",
        },
        {
          q: "Can I track my order?",
          a: "Absolutely! You can track your order anytime using our Track Order page.",
        },
      ],
    },
    {
      category: "Warranty & Returns",
      questions: [
        {
          q: "What warranty do you provide?",
          a: "All our laptops come with warranty coverage ranging from 1 to 3 years depending on the model.",
        },
        {
          q: "What is your return policy?",
          a: "We offer a 7-day return policy for a full refund or exchange.",
        },
        {
          q: "What does the warranty cover?",
          a: "Warranty covers hardware defects, battery issues, display problems, and keyboard malfunctions.",
        },
      ],
    },
    {
      category: "Product Condition",
      questions: [
        {
          q: "What condition grades do you offer?",
          a: "Like New, Excellent, and Good — all fully functional and tested.",
        },
        {
          q: "Do refurbished laptops come with accessories?",
          a: "Yes, each laptop comes with a compatible charger.",
        },
        {
          q: "Can I see photos of the actual laptop?",
          a: "Images are representative; cosmetic condition may vary slightly.",
        },
      ],
    },
    {
      category: "Payment & Pricing",
      questions: [
        {
          q: "What payment methods do you accept?",
          a: "COD, Credit/Debit Cards, UPI, Net Banking, and Wallets.",
        },
        {
          q: "Why are refurbished laptops cheaper?",
          a: "They are pre-owned and refurbished efficiently, saving 50–70%.",
        },
        {
          q: "Do you offer EMI options?",
          a: "Yes, EMI is available on select payment methods.",
        },
      ],
    },
    {
      category: "Technical Support",
      questions: [
        {
          q: "Do you provide technical support?",
          a: "Yes! We offer 24/7 technical support via phone, email, and chat.",
        },
        {
          q: "What if I face issues with my laptop?",
          a: "Contact support for diagnosis, repair, or replacement under warranty.",
        },
        {
          q: "Can I upgrade my laptop?",
          a: "Most laptops are upgradeable; consult us to avoid warranty issues.",
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen py-16">
      <div className="container mx-auto px-4">

        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-xl text-gray-600">
            Find answers to common questions about refurbished laptops and orders.
          </p>
        </div>

        {/* FAQ Sections */}
        <div className="max-w-4xl mx-auto space-y-8">
          {faqs.map((section, idx) => (
            <div key={idx}>
              <h2 className="text-2xl font-bold mb-4">
                {section.category}
              </h2>
              <Card>
                <CardContent className="p-6">
                  <Accordion type="single" collapsible>
                    {section.questions.map((faq, qIdx) => (
                      <AccordionItem
                        key={qIdx}
                        value={`${idx}-${qIdx}`}
                      >
                        <AccordionTrigger className="text-left">
                          {faq.q}
                        </AccordionTrigger>
                        <AccordionContent className="text-gray-600">
                          {faq.a}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>

        {/* Contact */}
        <div className="max-w-4xl mx-auto mt-16">
          <Card className="bg-gradient-to-br from-blue-50 to-indigo-100">
            <CardContent className="p-8 text-center">
              <h2 className="text-2xl font-bold mb-4">
                Still have questions?
              </h2>
              <p className="text-gray-600 mb-6">
                Our support team is here to help!
              </p>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                    <Phone className="w-6 h-6 text-white" />
                  </div>
                  <p className="font-semibold">Call Us</p>
                  <p className="text-sm text-gray-600">
                    +91 98765 43210
                  </p>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                    <Mail className="w-6 h-6 text-white" />
                  </div>
                  <p className="font-semibold">Email Us</p>
                  <p className="text-sm text-gray-600">
                    support@retechie.com
                  </p>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                    <MessageCircle className="w-6 h-6 text-white" />
                  </div>
                  <p className="font-semibold">Live Chat</p>
                  <p className="text-sm text-gray-600">
                    24/7 Support
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
