// 즐겨찾기 별 아이콘. filled면 currentColor로 채운다.
export default function StarIcon({ filled = false, className = "h-6 w-6" }: { filled?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z" strokeLinejoin="round" />
    </svg>
  );
}
