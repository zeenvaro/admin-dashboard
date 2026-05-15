'use client';

import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from '@/components/admin/Sidebar';
import AdminNavbar from '@/components/admin/AdminNavbar';
import { Toaster } from 'react-hot-toast';
import { playfair, cormorant, inter, ibmPlexArabic } from "../fonts";
import "../globals.css";

import { AdminProvider } from '@/context/AdminContext';
import ProtectedRoute from '@/components/admin/ProtectedRoute';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login' || pathname === '/admin/signup';

  const content = isLoginPage ? (
    <>{children}</>
  ) : (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <AdminNavbar />
          <main className="flex-1 overflow-y-auto p-4 md:p-8">
            {children}
          </main>
          <Toaster position="top-right" />
        </div>
      </div>
    </ProtectedRoute>
  );

  return (
    <html lang="en" className={`${playfair.variable} ${cormorant.variable} ${inter.variable} ${ibmPlexArabic.variable}`}>
      <body className="min-h-screen flex flex-col bg-background text-dark overflow-x-hidden">
        <AdminProvider>
          {content}
        </AdminProvider>
      </body>
    </html>
  );
}
