"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const settingsLinks = [
  {
    label: "Account Info",
    href: "/settings",
  },
  {
    label: "Change Email",
    href: "/settings/email",
  },
  {
    label: "Password",
    href: "/settings/password",
  },
  {
    label: "Payments",
    href: "/settings/payments",
  },
];

export default function SettingsSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-[202px] shrink-0 bg-slate-100">
      <div className="px-5 py-6">
        <h1 className="text-lg font-semibold text-slate-900">
          Account Settings
        </h1>
      </div>

      <nav>
        {settingsLinks.map((link) => {
          const isActive =
            link.href === "/settings"
              ? pathname === "/settings"
              : pathname.startsWith(link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`block px-5 py-3 text-xs transition ${
                isActive
                  ? "bg-white text-slate-900"
                  : "text-slate-700 hover:bg-white"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}