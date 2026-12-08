"use client";

import { equipmentList, equipmentTypes } from "@/data/equipment";
import EquipmentImage from "./EquipmentImage";

type Props = {
  // 내 헬스장에 없는 기구 id
  missing: string[];
  onChange: (missing: string[]) => void;
  // dark: 온보딩(검정 배경) / light: 내 헬스장 화면(흰 배경)
  tone?: "dark" | "light";
};

// 내 헬스장에 있는 기구 고르기. 처음엔 모두 켜져 있고, 없는 기구만 끈다.
// 종류(머신·프리웨이트·맨몸)별로 묶고, 묶음마다 모두 켜기/끄기를 둔다.
export default function GymEquipmentPicker({ missing, onChange, tone = "light" }: Props) {
  const dark = tone === "dark";
  const off = new Set(missing);

  function toggle(id: string) {
    onChange(off.has(id) ? missing.filter((m) => m !== id) : [...missing, id]);
  }

  function setGroup(ids: string[], on: boolean) {
    const rest = missing.filter((m) => !ids.includes(m));
    onChange(on ? rest : [...rest, ...ids]);
  }

  return (
    <div className="grid gap-5">
      {equipmentTypes.map((t) => {
        const items = equipmentList.filter((e) => e.type === t.id);
        if (items.length === 0) return null;
        const ids = items.map((e) => e.id);
        const onCount = ids.filter((id) => !off.has(id)).length;
        const allOn = onCount === ids.length;
        return (
          <section key={t.id} aria-labelledby={`gym-group-${t.id}`}>
            <div className="flex items-center justify-between gap-2">
              <h3 id={`gym-group-${t.id}`} className="text-sm font-bold">
                {t.name}{" "}
                <span className={dark ? "font-normal text-night-sub" : "font-normal text-sub"}>
                  {onCount}/{ids.length}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setGroup(ids, !allOn)}
                className={`h-11 px-2 text-sm underline underline-offset-4 ${dark ? "text-night-sub hover:text-white" : "text-sub hover:text-ink"}`}
              >
                {allOn ? "모두 끄기" : "모두 켜기"}
              </button>
            </div>
            <ul className={`mt-1 overflow-hidden rounded-2xl border ${dark ? "border-night-line bg-night-2" : "border-line bg-white"}`}>
              {items.map((e, i) => {
                const on = !off.has(e.id);
                return (
                  <li key={e.id} className={i > 0 ? (dark ? "border-t border-night-line" : "border-t border-line") : ""}>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      onClick={() => toggle(e.id)}
                      className="flex min-h-14 w-full items-center gap-3 px-3 py-1.5 text-left"
                    >
                      <EquipmentImage
                        equipment={e}
                        className={`h-11 w-11 shrink-0 rounded-xl transition-opacity ${on ? "" : "opacity-40"}`}
                        sizes="44px"
                      />
                      <span
                        className={`min-w-0 flex-1 text-sm font-medium ${
                          on ? "" : dark ? "text-night-sub line-through" : "text-sub line-through"
                        }`}
                      >
                        {e.nameKo}
                      </span>
                      <span
                        aria-hidden
                        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                          on ? "bg-accent" : dark ? "bg-night-line" : "bg-line"
                        }`}
                      >
                        <span
                          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-[left] ${on ? "left-6" : "left-1"}`}
                        />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
