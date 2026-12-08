"""운동 영상에서 반복 재생할 때 이음매가 가장 덜 튀는 구간을 찾는다.

쓰는 법:
  python -E -P find_loop.py <영상.mp4> [--min 2.5] [--max 6] [--from 0] [--to 10] [--skip 0-1.5,3-4.9]

- 구간은 [시작, 끝) 이다. 끝 장면이 시작 장면과 거의 같으면 반복할 때 튀지 않는다.
- 점수 = 시작·끝 장면 차이 + 그 앞뒤 장면 차이(움직이는 방향까지 같은지). 작을수록 좋다.
  0.5 아래: 이음매가 안 보인다 / 0.5~1.0: 거의 안 보인다 / 1.5 넘음: 튄다 → 크로스페이드(SKILL.md 4단계)
- --skip: 반쯤만 하는 반복처럼 쓰면 안 되는 구간(초). 이 구간과 겹치는 후보는 뺀다.
- 움직임 표(motion)도 함께 찍는다. 0.1 아래는 멈춘 장면, 큰 값은 빠르게 움직이는 장면이다.

ffmpeg 경로는 환경변수 FFMPEG, 없으면 PATH의 ffmpeg를 쓴다. numpy가 필요하다
(python -m pip install --user numpy). -I 대신 -E -P로 실행해야 사용자 폴더의 numpy를 찾는다.
"""
import argparse
import os
import shutil
import subprocess
import sys

import numpy as np

W, H = 160, 90


def ffmpeg_bin():
    env = os.environ.get("FFMPEG")
    if env:
        return env
    found = shutil.which("ffmpeg")
    if found:
        return found
    sys.exit("ffmpeg를 찾지 못했어요. FFMPEG 환경변수에 ffmpeg.exe 경로를 넣어 주세요.")


def probe_fps(ff, path):
    probe = os.path.join(os.path.dirname(ff), "ffprobe" + (".exe" if ff.endswith(".exe") else ""))
    if not os.path.exists(probe):
        probe = shutil.which("ffprobe") or probe
    out = subprocess.run(
        [probe, "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate",
         "-of", "csv=p=0", path], capture_output=True, text=True).stdout.strip()
    num, _, den = out.partition("/")
    return float(num) / float(den or 1)


def parse_skip(text):
    spans = []
    for part in filter(None, (text or "").split(",")):
        a, _, b = part.partition("-")
        spans.append((float(a), float(b)))
    return spans


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--min", type=float, default=2.5, help="가장 짧은 구간(초)")
    ap.add_argument("--max", type=float, default=6.0, help="가장 긴 구간(초)")
    ap.add_argument("--from", dest="start", type=float, default=0.0, help="이 시각부터 찾기")
    ap.add_argument("--to", type=float, default=1e9, help="이 시각까지 찾기")
    ap.add_argument("--skip", default="", help="빼야 할 구간, 예: 0-1.5,3-4.9")
    ap.add_argument("--top", type=int, default=8)
    args = ap.parse_args()

    ff = ffmpeg_bin()
    fps = probe_fps(ff, args.video)
    raw = subprocess.run(
        [ff, "-v", "error", "-i", args.video, "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"],
        capture_output=True, check=True).stdout
    frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)
    n = len(frames)

    def diff(i, j):
        return float(np.abs(frames[i] - frames[j]).mean())

    motion = [0.0] + [diff(i, i - 1) for i in range(1, n)]
    step = max(1, round(fps / 8))
    print(f"frames={n} fps={fps:g}")
    print("motion (time:value):")
    print(" ".join(f"{i / fps:.2f}:{motion[i]:.1f}" for i in range(0, n, step)))

    skip = parse_skip(args.skip)
    lo, hi = round(args.min * fps), round(args.max * fps)
    cands = []
    for s in range(1, n - 1):
        if s / fps < args.start:
            continue
        for e in range(s + lo, min(s + hi, n - 1) + 1):
            if e / fps > args.to:
                break
            t0, t1 = s / fps, e / fps
            if any(t0 < b and t1 > a for a, b in skip):
                continue
            score = diff(s, e) + 0.5 * diff(s - 1, e - 1) + 0.5 * diff(s + 1, min(e + 1, n - 1))
            cands.append((score, t0, t1))
    cands.sort()

    picked = []
    for score, t0, t1 in cands:
        # 거의 같은 구간은 하나만 보여 준다
        if any(abs(t0 - p0) < 0.3 and abs(t1 - p1) < 0.3 for _, p0, p1 in picked):
            continue
        picked.append((score, t0, t1))
        if len(picked) >= args.top:
            break
    print("best loops (score, start, end, length):")
    for score, t0, t1 in picked:
        print(f"  {score:.2f}  {t0:.3f}  {t1:.3f}  {t1 - t0:.2f}s")


if __name__ == "__main__":
    main()
