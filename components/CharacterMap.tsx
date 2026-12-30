import { preload } from "react-dom";
import { getMuscle, type BodyView, type MuscleId } from "@/data/muscles";

// 주인공 앞·뒷모습. 부위를 고르면 온몸을 주황색으로 칠한 그림(-glow)이 그 근육 모양만큼만 비친다.
// 그림 원본은 docs/character/muscle-map-front.webp, muscle-map-back.webp
const VIEW = { x: 216, y: 60, width: 430, height: 1032 };

type Point = [number, number];
type Shape = { muscle: MuscleId; parts: Point[][] };

// 화면 왼쪽 절반만 적고 오른쪽은 몸 가운데(axis)를 기준으로 뒤집는다. 좌표는 원본 그림(864x1152) 기준이다.
const maps: Record<BodyView, { axis: number; shapes: Shape[] }> = {
  front: {
    axis: 431,
    shapes: [
      {
        muscle: "chest",
        parts: [[[360, 270], [410, 269], [426, 281], [429, 314], [428, 348], [416, 362], [390, 369], [366, 371], [344, 360], [331, 346], [324, 330], [329, 310], [343, 290]]],
      },
      {
        muscle: "side-delt",
        parts: [[[308, 266], [290, 287], [287, 310], [289, 337], [280, 351], [272, 349], [268, 328], [268, 306], [276, 286], [288, 270]]],
      },
      {
        muscle: "front-delt",
        parts: [[[356, 272], [341, 291], [329, 305], [319, 326], [303, 331], [293, 327], [291, 308], [293, 288], [309, 271], [332, 263]]],
      },
      {
        muscle: "biceps",
        parts: [[[314, 338], [325, 349], [324, 374], [318, 402], [304, 426], [288, 437], [276, 427], [271, 407], [279, 378], [281, 358], [294, 342]]],
      },
      {
        muscle: "abs",
        parts: [
          [[382, 376], [422, 371], [429, 382], [428, 394], [402, 398], [385, 406], [373, 397], [376, 384]],
          [[386, 409], [428, 396], [430, 429], [398, 439], [386, 437], [378, 420]],
          [[385, 444], [430, 436], [430, 471], [407, 476], [391, 474], [381, 456]],
          [[391, 480], [430, 481], [430, 517], [401, 515], [389, 497]],
        ],
      },
      {
        muscle: "quads",
        parts: [[[332, 580], [372, 596], [392, 642], [394, 680], [392, 740], [386, 762], [370, 776], [350, 756], [340, 740], [332, 750], [320, 750], [313, 720], [311, 680], [314, 630]]],
      },
      {
        muscle: "adductors",
        parts: [[[380, 626], [426, 634], [419, 686], [410, 696], [400, 730], [394, 722], [396, 680], [390, 650]]],
      },
    ],
  },
  back: {
    axis: 429.5,
    shapes: [
      {
        muscle: "lats",
        parts: [[[380, 350], [396, 368], [418, 400], [410, 416], [396, 442], [382, 456], [368, 452], [350, 430], [334, 402], [322, 378], [318, 358], [338, 368], [360, 362]]],
      },
      {
        muscle: "traps",
        parts: [[[429, 218], [414, 220], [386, 231], [350, 244], [332, 256], [350, 267], [380, 280], [383, 298], [381, 326], [392, 352], [406, 378], [422, 402], [429, 404]]],
      },
      {
        muscle: "rear-delt",
        parts: [[[330, 260], [348, 276], [342, 292], [326, 310], [306, 316], [284, 328], [270, 334], [269, 308], [280, 280], [300, 266]]],
      },
      {
        muscle: "erectors",
        parts: [[[429, 406], [429, 502], [410, 502], [402, 488], [400, 466], [406, 436], [420, 410]]],
      },
      {
        muscle: "triceps",
        parts: [[[304, 328], [318, 354], [320, 382], [310, 398], [290, 406], [284, 390], [280, 378], [262, 384], [254, 386], [254, 370], [262, 350], [278, 334]]],
      },
      {
        muscle: "hamstrings",
        parts: [[[316, 634], [360, 634], [412, 638], [416, 680], [414, 718], [394, 740], [382, 780], [366, 796], [358, 786], [332, 786], [320, 790], [314, 750], [308, 700]]],
      },
      {
        muscle: "glutes",
        parts: [[[428, 542], [429, 610], [412, 618], [380, 620], [350, 614], [332, 596], [328, 570], [338, 548], [370, 538]]],
      },
      {
        muscle: "calves",
        parts: [[[340, 790], [362, 800], [372, 830], [374, 865], [364, 890], [348, 902], [332, 895], [318, 905], [304, 890], [298, 860], [302, 830], [318, 800]]],
      },
    ],
  },
};

// 점들을 부드러운 곡선으로 잇는다(Catmull-Rom → 베지어).
function toPath(points: Point[]): string {
  const at = (i: number) => points[(i + points.length) % points.length];
  const round = (n: number) => Math.round(n * 10) / 10;
  const curves = points.map((p, i) => {
    const [before, next, after] = [at(i - 1), at(i + 1), at(i + 2)];
    const c1 = [p[0] + (next[0] - before[0]) / 6, p[1] + (next[1] - before[1]) / 6];
    const c2 = [next[0] - (after[0] - p[0]) / 6, next[1] - (after[1] - p[1]) / 6];
    return `C${[...c1, ...c2, ...next].map(round).join(" ")}`;
  });
  return `M${points[0].join(" ")}${curves.join("")}Z`;
}

function buildPaths(view: BodyView) {
  const { axis, shapes } = maps[view];
  return shapes.map(({ muscle, parts }) => ({
    muscle,
    d: parts
      .flatMap((part) => [part, part.map(([x, y]): Point => [2 * axis - x, y])])
      .map(toPath)
      .join(""),
  }));
}

const paths = { front: buildPaths("front"), back: buildPaths("back") };

const imageOf = (view: BodyView) => `/images/muscle-map/${view}`;

type Props = {
  view: BodyView;
  selected: MuscleId | null;
  onSelect: (muscle: MuscleId) => void;
  className?: string;
};

export default function CharacterMap({ view, selected, onSelect, className }: Props) {
  const lit = paths[view].find((p) => p.muscle === selected);
  const image = imageOf(view);
  // 앞·뒤를 바꾸거나 부위를 처음 누를 때 그림이 늦게 뜨지 않게 미리 받아 둔다.
  for (const v of ["front", "back"] as const) {
    preload(`${imageOf(v)}.webp`, { as: "image" });
    preload(`${imageOf(v)}-glow.webp`, { as: "image" });
  }

  return (
    <svg
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
      className={className}
      role="group"
      aria-label={view === "front" ? "주인공 앞모습" : "주인공 뒷모습"}
    >
      <image href={`${image}.webp`} {...VIEW} />
      {lit && (
        <g key={lit.muscle} className="motion-safe:animate-[muscle-glow_0.35s_ease-out]">
          <filter id="muscle-soft" filterUnits="userSpaceOnUse" {...VIEW}>
            <feGaussianBlur stdDeviation="3" />
          </filter>
          <mask id="muscle-mask" maskUnits="userSpaceOnUse" {...VIEW}>
            <path d={lit.d} fill="white" filter="url(#muscle-soft)" />
          </mask>
          <image href={`${image}-glow.webp`} {...VIEW} mask="url(#muscle-mask)" />
        </g>
      )}
      {/* 누르는 자리. 작은 근육도 누르기 쉽게 투명한 테두리만큼 넓힌다 */}
      {paths[view].map(({ muscle, d }) => (
        <path
          key={muscle}
          d={d}
          role="button"
          tabIndex={0}
          aria-label={getMuscle(muscle).name}
          aria-pressed={selected === muscle}
          onClick={() => onSelect(muscle)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSelect(muscle);
            }
          }}
          pointerEvents="all"
          strokeWidth="16"
          className="cursor-pointer fill-transparent stroke-transparent outline-none transition-colors hover:fill-white/10 focus-visible:fill-white/25"
        />
      ))}
    </svg>
  );
}
