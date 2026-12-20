"""Build an offline reader. Python 3.10+, standard library."""
import base64, json, math, shutil, sys
from pathlib import Path

ENGINE = Path(__file__).resolve().parents[1] / "engine"
BUILTIN = {"bowl","pot","leaf","cup","drop","snail","bush"}

def check(ok, message):
    if not ok:
        raise ValueError(message)

def build(src, output):
    src = src.resolve()
    data = json.loads(src.read_text(encoding="utf-8-sig"))
    check(data.get("title") and data.get("pages"), "缺少书名或页面")
    check(not output.exists() or not any(output.iterdir()), "输出目录已有内容，请改用新目录")
    def local(name, types):
        path = (src.parent / name).resolve()
        check(path.is_relative_to(src.parent) and path.is_file() and path.suffix.lower() in types, f"素材缺失、越界或格式错误 {name}")
        return path
    media = {}
    def audio(name):
        path = local(name, {".mp3",".wav"})
        if path not in media:
            media[path] = f"clip{len(media)}{path.suffix.lower()}"
        return media[path]
    for key, name in data["images"].items():
        check(key not in BUILTIN and key not in {"__proto__","constructor","prototype"}, "素材名冲突 "+key)
        path = local(name, {".png",".webp",".jpg",".jpeg"})
        fmt = path.suffix.lower()[1:].replace("jpg","jpeg")
        data["images"][key] = "data:image/"+fmt+";base64,"+base64.b64encode(path.read_bytes()).decode()
    for key,name in data.get("sounds",{}).items():
        data["sounds"][key] = audio(name)
    bg, fg = set(),set()
    for n,p in enumerate(data["pages"],1):
        check(p.get("name") and p.get("lines") and all(isinstance(l,str) and l.strip() for l in p["lines"]), f"检查第{n}页正文")
        check(p.get("layers"), f"第{n}页没有图层")
        ids = set()
        for j, layer in enumerate(p["layers"]):
            key,*coords = layer
            check(key in data["images"] or key in BUILTIN, f"第{n}页找不到 {key}")
            check(key not in ids and len(coords) in (3,4) and all(isinstance(v,(int,float)) and math.isfinite(v) for v in coords) and coords[2]>0, f"第{n}页图层重复或坐标错误")
            ids.add(key)
            (fg if j else bg).add(key)
        check(set(p.get("sequence",[])) <= ids-bg, f"第{n}页互动目标必须是前景")
        if p.get("audio"):
            p["audio"]=audio(p["audio"])
            times=p.get("times",[])
            check(len(times)==len(p["lines"]) and all(isinstance(v,(float,int)) and math.isfinite(v) and v>=0 for v in times) and times==sorted(set(times)),f"第{n}页时间轴与句子不匹配")
    check(not bg & fg, "背景和前景需使用不同 ID")
    output.mkdir(parents=True,exist_ok=True)
    for f in ENGINE.iterdir():
        if f.is_file():
            shutil.copyfile(f,output/f.name)
    for path,name in media.items():
        shutil.copyfile(path,output/name)
    (output/"data.js").write_text("const story="+json.dumps(data,ensure_ascii=False),encoding="utf8")
    print(output/"index.html")

if __name__=="__main__":
    if len(sys.argv)!=3:
        sys.exit("python scripts/build.py example/story.json my-book")
    build(Path(sys.argv[1]),Path(sys.argv[2]))
