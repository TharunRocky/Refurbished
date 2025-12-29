"use client";

import { useRef } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function OrderInvoice({ order }) {
  const invoiceRef = useRef(null);

  // ✅ Ensure all images are fully loaded
  const waitForImagesToLoad = async (container) => {
    const images = container.querySelectorAll("img");

    await Promise.all(
      Array.from(images).map(
        (img) =>
          new Promise((resolve) => {
            if (img.complete) {
              resolve();
            } else {
              img.onload = resolve;
              img.onerror = resolve;
            }
          })
      )
    );
  };

  const downloadInvoice = async () => {
    const element = invoiceRef.current;

    // ✅ WAIT for images
    await waitForImagesToLoad(element);

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      imageTimeout: 0,
      backgroundColor: "#ffffff",
    });

    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Invoice-${order.trackingId}.pdf`);
  };

  return (
    <>
      <Card ref={invoiceRef} className="p-6 max-w-3xl mx-auto bg-white">
        <CardContent className="space-y-6">

          {/* Header */}
          <div className="flex justify-between items-center border-b pb-4">
            <div>
              <h1 className="text-2xl font-bold">INVOICE</h1>
              <p className="text-sm text-gray-500">
                Order ID: {order.trackingId}
              </p>
              <p className="text-sm text-gray-500">
                Date: {new Date(order.createdAt).toLocaleDateString()}
              </p>
            </div>

            <div className="text-right">
              <h2 className="font-semibold">ReTechie</h2>
              <p className="text-sm text-gray-500">
                support@retechie.com
              </p>
            </div>
          </div>

          {/* Customer Info */}
          <div>
            <h3 className="font-semibold mb-2">Bill To:</h3>
            <p>{order.shipping.fullName}</p>
            <p>{order.shipping.email}</p>
            <p>{order.shipping.phone}</p>
            <p>{order.shipping.address}</p>
          </div>

          {/* Items Table */}
          <div className="border rounded-md overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 text-left">Item</th>
                  <th className="p-2 text-center">Qty</th>
                  <th className="p-2 text-right">Price</th>
                  <th className="p-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, index) => (
                  <tr key={index} className="border-t">
                    <td className="p-2">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 object-cover rounded border"
                          crossOrigin="anonymous"
                        />
                        <span className="font-medium">
                          {item.name}
                        </span>
                      </div>
                    </td>
                    <td className="p-2 text-center">{item.quantity}</td>
                    <td className="p-2 text-right">₹{item.price}</td>
                    <td className="p-2 text-right">
                      ₹{item.price * item.quantity}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-64 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{order.subtotal}</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>Total</span>
                <span>₹{order.total}</span>
              </div>
            </div>
          </div>

        </CardContent>
      </Card>

      {/* Download Button */}
      <div className="flex justify-center mt-6">
        <Button onClick={downloadInvoice}>
          Download Invoice (PDF)
        </Button>
      </div>
    </>
  );
}
