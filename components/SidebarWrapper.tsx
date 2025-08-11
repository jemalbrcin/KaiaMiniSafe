"use client";
import Sidebar from "./Sidebar";
import { usePathname } from "next/navigation";

const hideSidebarRoutes = ["/login", "/getStarted", "/"]; // Hide sidebar on login, getStarted, and root page

export default function SidebarWrapper() {
  const pathname = usePathname();
  if (hideSidebarRoutes.includes(pathname)) return null;
  return (
    <div>
      <Sidebar />
    </div>
  );
}
