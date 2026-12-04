"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "홈", icon: HomeIcon, match: (p: string) => p === "/" || p.startsWith("/equipment") || p.startsWith("/muscles") || p.startsWith("/routine") || p.startsWith("/today") || p.startsWith("/gym") },
  { href: "/favorites", label: "즐겨찾기", icon: StarIcon, match: (p: string) => p.startsWith("/favorites") },
  { href: "/logs", label: "운동 기록", icon: NoteIcon, match: (p: string) => p.startsWith("/logs") },
  { href: "/account", label: "내 정보", icon: UserIcon, match: (p: string) => p.startsWith("/account") },
];

export default function BottomNav() {
  const pathname = usePathname();
  // 온보딩은 전체 화면이라 메뉴를 숨기고, 검정 배경인 홈에서는 메뉴도 어둡게 맞춘다.
  if (pathname === "/welcome") return null;
  const dark = pathname === "/";
  return (
    <nav
      aria-label="주요 메뉴"
      className={`fixed inset-x-0 bottom-0 z-20 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur ${
        dark ? "border-night-line bg-night/95" : "border-line bg-white/95"
      }`}
    >
      <ul className="mx-auto flex max-w-xl">
        {tabs.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-14 flex-col items-center justify-center gap-0.5 text-xs ${
                  active
                    ? dark
                      ? "font-bold text-accent"
                      : "font-bold text-accent-strong"
                    : dark
                      ? "text-night-sub"
                      : "text-sub"
                }`}
              >
                <Icon />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" strokeLinejoin="round" />
    </svg>
  );
}

export function StarIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z" strokeLinejoin="round" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" strokeLinecap="round" />
    </svg>
  );
}

function NoteIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M8 8h8M8 12h8M8 16h5" strokeLinecap="round" />
    </svg>
  );
}
