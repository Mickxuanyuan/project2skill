"""python assemble.py story.json render"""
import json, sys, wave
from pathlib import Path

def build(src, out):
    story = json.loads(src.read_text(encoding="utf-8-sig"))
    pages = story["pages"]
    if not pages:
        raise ValueError("缺少页面")
    jobs = []
    for page in pages:
        rows = page["lines"]
        if not rows:
            raise ValueError("每页至少有一句")
        clips, times, frames = [], [], 0
        for line in rows:
            f = src.parent / line["file"]
            gap = line.get("gap_ms", 400)
            if not isinstance(gap, int) or not 0 <= gap <= 60000:
                raise ValueError("检查 gap_ms")
            with wave.open(str(f)) as a:
                if a.getparams()[:3] != (1, 2, 24000) or not a.getnframes():
                    raise ValueError(f"需要单声道 24 kHz 16-bit PCM: {f}")
                times.append(frames / 24000)
                clips.append((f, gap * 24))
                frames += a.getnframes() + gap * 24
        jobs.append(clips)
        page.update(lines=[r["text"] for r in rows], speakers=[r["speaker"] for r in rows], times=times)
    audio = out / "audio"
    audio.mkdir(exist_ok=True, parents=True)
    for i, clips in enumerate(jobs, 1):
        with wave.open(str(audio / f"p{i}.wav"), "wb") as dest:
            dest.setparams((1, 2, 24000, 0, "NONE", "NONE"))
            for f, silence in clips:
                with wave.open(str(f)) as a:
                    raw = a.readframes(a.getnframes())
                    if len(raw) != 2 * a.getnframes():
                        raise ValueError(f"音频不完整: {f}")
                    dest.writeframes(raw + bytes(silence * 2))
    (out / "book.js").write_text("const pages=" + json.dumps(pages, ensure_ascii=False, indent=2), encoding="utf8")

if __name__ == "__main__":
    build(Path(sys.argv[1]), Path(sys.argv[2]))
