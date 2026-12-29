import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import BodyMap from "@/components/BodyMap";
import EquipmentGallery from "@/components/EquipmentGallery";
import FavoriteButton from "@/components/FavoriteButton";
import PageHeader from "@/components/PageHeader";
import PhotoCredit from "@/components/PhotoCredit";
import ScenePlayer from "@/components/ScenePlayer";
import DetailTabs from "./DetailTabs";
import {
  equipmentList,
  equipmentTypeName,
  getEquipment,
  getEquipmentByLegacySlug,
} from "@/data/equipment";
import { getMuscle, type MuscleId } from "@/data/muscles";
import { getSceneGuide } from "@/data/scenes";

export function generateStaticParams() {
  return equipmentList.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/equipment/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const equipment = getEquipment(slug);
  return { title: equipment?.nameKo ?? "기구를 찾을 수 없어요" };
}

export default function EquipmentDetailPage({ params }: PageProps<"/equipment/[slug]">) {
  // 주소 값(params)을 읽는 부분은 Suspense 안에 두어 화면 이동이 즉시 시작되게 한다.
  return (
    <Suspense
      fallback={
        <main>
          <PageHeader title="" backHref="/equipment" backLabel="기구 목록으로" backIcon="down" tone="dark" />
          <p className="py-8 text-center text-sub">불러오는 중…</p>
        </main>
      }
    >
      <EquipmentDetail params={params} />
    </Suspense>
  );
}

async function EquipmentDetail({
  params,
}: {
  params: PageProps<"/equipment/[slug]">["params"];
}) {
  const { slug } = await params;
  const equipment = getEquipment(slug);
  if (!equipment) {
    const moved = getEquipmentByLegacySlug(slug);
    if (moved) permanentRedirect(`/equipment/${moved.slug}`);
    notFound();
  }

  // 애니풍 장면이 있는 운동은 맨 위에서 장면 보기가 나온다(data/scenes.ts).
  const guide = getSceneGuide(slug);

  const steps = (
    <section aria-label="운동 자세">
      <ol className="space-y-3">
        {equipment.steps.map((step, i) => (
          <li key={i} className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-accent text-sm font-extrabold text-on-accent">
              {i + 1}
            </span>
            <p className="pt-0.5 leading-relaxed">{step}</p>
          </li>
        ))}
      </ol>
      {/* TIP 탭으로 가는 버튼. 덤벨·화살표가 그려진 배경 이미지를 오른쪽에 맞춰 깔고,
          "mapscle TIP!" 글자는 코드로 얹는다. 화면이 이미지보다 넓으면 왼쪽은 accent 색이 채운다 */}
      <button
        type="button"
        data-go-tab="tips"
        aria-label={`TIP ${equipment.tips.length}개 보기`}
        className="mt-6 flex h-12 w-full items-center rounded-2xl bg-accent bg-[url(/images/ui/tip-button.webp)] bg-[length:auto_100%] bg-right bg-no-repeat px-4 text-left text-on-accent active:opacity-90"
      >
        <span className="flex items-center gap-1.5">
          <span className="text-sm font-bold">mapscle</span>
          <span className="rounded bg-night px-2 py-0.5 text-lg font-extrabold leading-tight text-accent">TIP!</span>
        </span>
      </button>
      {/* 탭에 가려 주의사항을 놓치지 않게 자세 탭 끝에서 한 번 더 알려 준다 */}
      <button
        type="button"
        data-go-tab="cautions"
        className="mt-2 flex h-12 w-full items-center justify-between rounded-2xl bg-night-2 px-4 text-left text-sm text-white"
      >
        <span>
          <span className="font-bold text-accent">주의사항 {equipment.cautions.length}개</span>를 꼭 확인하세요
        </span>
        <span aria-hidden>→</span>
      </button>
      {/* 자세를 보다 막히면 바로 물어볼 수 있게 챗봇으로 보낸다 */}
      <Link
        href={`/chat?about=${equipment.slug}`}
        className="mt-2 flex h-12 w-full items-center justify-between rounded-2xl border border-line px-4 text-sm hover:bg-surface"
      >
        <span>
          <span className="font-bold">이 운동 물어보기</span>
          <span className="text-sub"> · 헷갈리는 건 바로 물어봐요</span>
        </span>
        <span aria-hidden>→</span>
      </Link>
    </section>
  );

  const musclesPanel = (
    <section aria-label="자극 부위">
      <div className="flex justify-center gap-2 rounded-2xl bg-surface p-4">
        <BodyMap
          view="front"
          primary={equipment.primaryMuscles}
          secondary={equipment.secondaryMuscles}
          className="h-48 w-auto"
        />
        <BodyMap
          view="back"
          primary={equipment.primaryMuscles}
          secondary={equipment.secondaryMuscles}
          className="h-48 w-auto"
        />
      </div>
      <div className="mt-4 space-y-4">
        <MuscleTags label="주동근" muscles={equipment.primaryMuscles} strong />
        {equipment.secondaryMuscles.length > 0 && (
          <MuscleTags label="보조근" muscles={equipment.secondaryMuscles} />
        )}
        <p className="text-xs text-sub">부위를 누르면 같은 부위의 다른 기구를 볼 수 있어요.</p>
      </div>
    </section>
  );

  const cautionsPanel = (
    <section aria-label="주의사항">
      <ul className="space-y-2">
        {equipment.cautions.map((c, i) => (
          <li key={i} className="flex gap-3 rounded-2xl bg-night-2 p-4 text-white">
            <span aria-hidden className="font-extrabold text-accent">
              !
            </span>
            <p className="leading-relaxed">{c}</p>
          </li>
        ))}
      </ul>
    </section>
  );

  const tipsPanel = (
    <section aria-label="TIP">
      <ul className="space-y-2">
        {equipment.tips.map((t, i) => (
          <li key={i} className="flex gap-3 rounded-2xl bg-surface p-4">
            <span aria-hidden className="shrink-0 pt-0.5 text-xs font-extrabold text-accent-strong">
              TIP
            </span>
            <p className="leading-relaxed">{t}</p>
          </li>
        ))}
      </ul>
    </section>
  );

  return (
    // data-morph-detail: 기구로 찾기·부위로 찾기에서 누른 카드에서 커지며 열리고, V를 누르면 그 카드로 줄어든다
    // (lib/detail-morph.ts). 다른 곳(즐겨찾기·오늘의 루틴 등)에서 오면 짝이 없어서 바로 바뀐다.
    <main
      className="bg-paper pb-20"
      data-morph-detail={equipment.slug}
    >
      <PageHeader
        title={equipment.nameKo}
        backHref="/equipment"
        backLabel="기구 목록으로"
        backIcon="down"
        backMorph={equipment.slug}
        tone="dark"
      />

      {guide && (
        <div className="-mx-4">
          <ScenePlayer guide={guide} />
          <div className="px-4 pb-4 pt-3">
            <p className="text-[15px]">
              <strong className="font-extrabold text-accent">{guide.feel.muscles}</strong>
              {guide.feel.rest}
            </p>
            <div className="mt-3 flex items-center gap-3">
              <Image
                src="/images/scenes/guide.jpg"
                alt=""
                width={56}
                height={56}
                className="h-14 w-14 shrink-0 rounded-full border border-night-line"
              />
              <p className="break-keep rounded-2xl bg-night-2 px-4 py-3 text-sm leading-relaxed">{guide.say}</p>
            </div>
          </div>
        </div>
      )}

      {!guide && (
        <figure className="-mx-4 bg-night px-4 pb-4 pt-1 text-white">
          <EquipmentGallery equipment={equipment} className="aspect-[4/3] w-full rounded-2xl" />
          <figcaption className="mt-3 flex items-baseline justify-between gap-3">
            <span className="text-sm text-night-sub">
              {equipment.nameEn} · {equipmentTypeName(equipment.type)}
            </span>
            {!equipment.video && !equipment.illustration && !equipment.equipmentPhoto && (
              <span className="shrink-0 text-xs text-night-sub">사진 준비 중</span>
            )}
          </figcaption>
          {equipment.equipmentPhoto?.credit && (
            <div className="[&_a]:text-night-sub [&_figcaption]:text-night-sub">
              <PhotoCredit credit={equipment.equipmentPhoto.credit} />
            </div>
          )}
        </figure>
      )}

      <DetailTabs
        tabs={[
          { id: "steps", label: "자세", content: steps },
          { id: "muscles", label: "자극 부위", content: musclesPanel },
          { id: "cautions", label: "주의사항", badge: equipment.cautions.length, content: cautionsPanel },
          { id: "tips", label: "TIP", badge: equipment.tips.length, content: tipsPanel },
        ]}
      />

      {/* 자세를 보다가 바로 기록할 수 있게 하단 메뉴 위에 고정한다 */}
      <div className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-20 border-t border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-xl gap-2 px-4 py-2">
          <FavoriteButton equipmentId={equipment.id} compact />
          <Link
            href={`/logs?equipment=${equipment.id}`}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-accent font-extrabold text-on-accent hover:bg-accent-hover"
          >
            {guide ? "나도 해 볼래요" : "+ 기록 추가"}
          </Link>
        </div>
      </div>
    </main>
  );
}

function MuscleTags({
  label,
  muscles,
  strong = false,
}: {
  label: string;
  muscles: MuscleId[];
  strong?: boolean;
}) {
  return (
    <div>
      <p className="text-xs font-semibold text-sub">{label}</p>
      <ul className="mt-1 flex flex-wrap gap-1.5">
        {muscles.map((m) => {
          const muscle = getMuscle(m);
          return (
            <li key={m}>
              {/* 같은 부위의 다른 기구 목록으로 이동 (R3-4) */}
              <Link
                href={`/equipment?group=${muscle.group}`}
                className={`inline-flex h-11 items-center rounded-full px-4 text-sm font-bold ${
                  strong
                    ? "bg-accent text-on-accent"
                    : "bg-accent-soft/60 text-accent-strong"
                }`}
              >
                {muscle.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
