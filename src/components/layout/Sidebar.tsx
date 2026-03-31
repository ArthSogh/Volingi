"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authService } from "@/services/auth.service";
import type { UserType } from "@/types";

const VOLUNTEER_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "⊞" },
  { href: "/projects", label: "Find Projects", icon: "🔍" },
  { href: "/assignments", label: "My Assignments", icon: "📋" },
  { href: "/progress", label: "Progress", icon: "📈" },
  { href: "/profile", label: "Profile", icon: "👤" },
];

const NONPROFIT_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "⊞" },
  { href: "/projects", label: "My Projects", icon: "📁" },
  { href: "/projects/new", label: "Post Project", icon: "➕" },
  { href: "/profile", label: "Organisation", icon: "🏢" },
];

export function Sidebar({ userType }: { userType: UserType }) {
  const pathname = usePathname();
  const router = useRouter();
  const nav = userType === "volunteer" ? VOLUNTEER_NAV : NONPROFIT_NAV;

  async function handleLogout() {
    await authService.logout();
    router.push("/auth/login");
    router.refresh();
  }

  return (
    <aside className="w-56 shrink-0 bg-white border-r border-gray-200 flex flex-col h-full">
      <div className="p-5 border-b border-gray-100">
        <span className="text-xl font-bold text-blue-600">Volingi</span>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {nav.map(({ href, label, icon }) => {
          const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                active
                  ? "bg-blue-50 text-blue-700 font-medium"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <span>{icon}</span>
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-gray-100">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900 w-full transition-colors"
        >
          <span>↩</span>
          Sign out
        </button>
      </div>
    </aside>
  );
}
