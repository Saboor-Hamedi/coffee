"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "./Navbar";

export function NavbarWrapper() {
  const pathname = usePathname();

  // Do not render the global Navbar on admin routes
  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  return <Navbar />;
}
