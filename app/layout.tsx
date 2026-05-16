import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import { ToastContainer } from "@/components/Toast";

export const metadata: Metadata = {
  title: "POS System — Point of Sale Modern",
  description: "Aplikasi Point of Sale modern untuk manajemen toko, kasir, pembelian, dan inventori.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="bg-[#0a0f1e] text-gray-100 font-sans antialiased">
        <div className="flex min-h-screen">
          {/* Sidebar */}
          <Sidebar />

          {/* Main content */}
          <main className="flex-1 ml-64 min-h-screen">
            <div className="p-6 lg:p-8 min-h-screen">
              {children}
            </div>
          </main>
        </div>

        {/* Toast notifications */}
        <ToastContainer />
      </body>
    </html>
  );
}
