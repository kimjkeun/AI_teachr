"""04 도입 영상의 배경음악과 효과음을 ElevenLabs로 만듭니다.

필요: pip install requests   (임시 가상환경에서 설치하세요)
키:   저장소 맨 위 .env 의 ELEVENLABS_API_KEY (저장소에 올리지 않습니다)
사용:
  python make_audio.py            # audio/ 폴더에 없는 소리만 새로 만듦 (이미 있으면 건너뜀)
  python make_audio.py music      # 배경음악만 다시
만든 소리는 audio/*.mp3 로 저장하고, 영상에 섞는 일은 render_video.py 가 합니다.
"""
import os, sys
from pathlib import Path
import requests

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = HERE / "audio"
API = "https://api.elevenlabs.io/v1"

# 효과음: (파일 이름, 설명, 길이 초)
SFX = [
    ("whoosh", "quick soft airy whoosh transition, clean modern UI motion graphics", 1.0),
    ("pop", "soft short bubbly UI pop, clean, no reverb", 0.5),
    ("connect", "short bright digital connection blip, plug-in chime, friendly UI sound", 0.7),
    ("typing", "fast light laptop keyboard typing burst, close mic", 1.6),
    ("click", "single crisp mouse click", 0.5),
    ("success", "positive success notification chime, two rising notes, bright friendly UI", 1.2),
    ("drop", "light paper document sliding and dropping into a folder, soft thud, UI", 0.9),
    ("tidy", "playful swoosh of many items collapsing and neatly organizing, light sparkle, UI", 1.5),
    ("sting", "warm uplifting short logo sting, soft synth and bell, clean ending", 2.5),
]
MUSIC = ("music", "Light, bright and friendly tech explainer background music for teachers, gentle plucked synths, "
         "soft marimba, warm pads, light claps, steady 105 bpm, optimistic and calm, no vocals, clean ending", 42000)


def key():
    for line in (ROOT / ".env").read_text(encoding="utf-8").splitlines():
        if line.startswith("ELEVENLABS_API_KEY="):
            return line.split("=", 1)[1].strip().strip('"')
    raise SystemExit(".env 에 ELEVENLABS_API_KEY 가 없습니다")


def save(name, r):
    if r.status_code != 200:
        print(f"  {name}: 실패 {r.status_code} {r.text[:300]}")
        return False
    (OUT / f"{name}.mp3").write_bytes(r.content)
    print(f"  {name}: {len(r.content)} bytes")
    return True


def sfx(h, name, text, sec, loop=False):
    body = {"text": text, "duration_seconds": sec, "prompt_influence": 0.5}
    if loop:
        body["loop"] = True
    return save(name, requests.post(f"{API}/sound-generation", headers=h, json=body, timeout=120))


def music(h):
    name, prompt, ms = MUSIC
    r = requests.post(f"{API}/music", headers=h, json={"prompt": prompt, "music_length_ms": ms, "force_instrumental": True}, timeout=300)
    if save(name, r):
        return
    print("  음악 생성이 안 되어 효과음 생성(22초, 반복용)으로 대신합니다")
    sfx(h, name, "gentle bright tech background music loop, plucked synth and marimba, 105 bpm, no vocals", 22, loop=True)


def main():
    OUT.mkdir(exist_ok=True)
    h = {"xi-api-key": key(), "Content-Type": "application/json"}
    only = sys.argv[1] if len(sys.argv) > 1 else None
    if only in (None, "music") and (only == "music" or not (OUT / "music.mp3").exists()):
        music(h)
    if only is None:
        for name, text, sec in SFX:
            if not (OUT / f"{name}.mp3").exists():
                sfx(h, name, text, sec)


if __name__ == "__main__":
    main()
