import Image from "next/image";
import Link from "next/link";

// 홈 맨 위 포스터. 애니 한 편을 고르듯 운동을 고르게 한다. 지금은 장면 보기가 있는 바벨 스쿼트 하나만 보여 준다.
export default function SceneHero() {
  return (
    <Link
      href="/equipment/barbell-squat"
      className="relative mt-4 block aspect-[4/5] max-h-[26rem] w-full overflow-hidden rounded-2xl border border-night-line active:opacity-90"
    >
      <Image
        src="/images/scenes/home-hero.jpg"
        alt=""
        fill
        priority
        sizes="(max-width: 576px) 100vw, 544px"
        className="object-cover object-top"
      />
      <span aria-hidden className="absolute inset-0 bg-linear-to-t from-night via-night/30 via-40% to-transparent" />
      <span className="absolute inset-x-5 bottom-5 block">
        <span className="block text-3xl font-extrabold">바벨 스쿼트</span>
        <span className="mt-1 block text-[15px] text-white/85">다섯 장면이면 자세가 눈에 들어와요</span>
        <span className="mt-4 inline-flex h-12 items-center rounded-full bg-accent px-6 font-extrabold text-on-accent">
          보러 가기
        </span>
      </span>
    </Link>
  );
}
