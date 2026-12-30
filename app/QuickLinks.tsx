import Link from "next/link";

// 홈 포스터 아래 바로가기 4개. 첫 화면에서 바로 보이도록 작은 아이콘 한 줄로 둔다.
const links = [
  { href: "/equipment", title: "기구로 찾기", icon: <DumbbellIcon /> },
  { href: "/muscles", title: "부위로 찾기", icon: <BodyIcon /> },
  { href: "/routine", title: "결과지 루틴", icon: <SheetIcon /> },
  { href: "/gym", title: "내 헬스장", icon: <PinIcon /> },
];

export default function QuickLinks() {
  return (
    <nav aria-label="찾기 방식" className="grid grid-cols-4">
      {links.map((l) => (
        <Link key={l.href} href={l.href} className="group flex min-w-0 flex-col items-center gap-1.5 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-night-2 transition-colors group-hover:bg-night-line group-active:bg-night-line">
            {l.icon}
          </span>
          <span className="text-xs font-bold">{l.title}</span>
        </Link>
      ))}
    </nav>
  );
}

const iconClass = "h-7 w-7 text-accent";

function DumbbellIcon() {
  return (
    <svg viewBox="0 0 24 24" className={iconClass} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M6 8v8M3.5 10v4M18 8v8M20.5 10v4M6 12h12" strokeLinecap="round" />
    </svg>
  );
}

function BodyIcon() {
  return (
    <svg viewBox="0 0 24 24" className={iconClass} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <circle cx="12" cy="4.5" r="2" />
      <path d="M6 9h12M12 9v6m0 0-3 6m3-6 3 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SheetIcon() {
  return (
    <svg viewBox="0 0 24 24" className={iconClass} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M9 8h6M9 12h6M9 16h3" strokeLinecap="round" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" className={iconClass} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" strokeLinejoin="round" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}
