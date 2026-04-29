'use client';

import { usePathname } from 'next/navigation';
import Navbar from './Navbar';

export default function NavbarWrapper() {
  const pathname = usePathname();
  
  // Hide navbar on home page and admin routes
  if (pathname === '/' || pathname.startsWith('/admin')) return null;
  
  return <Navbar />;
}
