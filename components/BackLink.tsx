"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { closeDetailIntoTile } from "@/lib/detail-morph";

// 화면 왼쪽 위 뒤로 버튼. 앱 안에서 이동해 왔으면 브라우저 뒤로 가기처럼 바로 전 화면으로 돌아간다.
// 예: 홈 → 기구로 찾기 팝업 → 기구 상세 → 뒤로 = 팝업이 다시 열린 홈.
// 주소로 바로 들어와 돌아갈 곳이 없으면 href로 간다.

let navigated = false;
let firstPath: string | null = null;

// 레이아웃에서 한 번 그린다. 첫 화면 이후 주소가 한 번이라도 바뀌면 앱 안에 돌아갈 화면이 있다고 본다.
export function NavTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (firstPath === null) firstPath = pathname;
    else if (pathname !== firstPath) navigated = true;
  }, [pathname]);
  return null;
}

// morph: 기구 slug. 주면 돌아갈 때 화면이 그 기구 카드로 줄어들며 닫힌다.
export default function BackLink({
  href,
  morph,
  className,
  children,
  ...rest
}: React.ComponentProps<typeof Link> & { href: string; morph?: string }) {
  const router = useRouter();
  return (
    <Link
      href={href}
      className={className}
      onClick={(e) => {
        if (!navigated) return;
        e.preventDefault();
        if (morph) closeDetailIntoTile(morph, () => router.back());
        else router.back();
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}
