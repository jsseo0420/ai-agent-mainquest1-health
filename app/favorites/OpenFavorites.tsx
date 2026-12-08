"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { openFavorites } from "@/components/FavoritesPopup";

export default function OpenFavorites() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/");
    openFavorites();
  }, [router]);
  return <p>즐겨찾기를 여는 중이에요…</p>;
}
