"""独立于原绘本工程，用标准库在解压目录外构造输入。"""
import json, subprocess, sys, wave
from pathlib import Path

skill = Path(sys.argv[1])
sample = Path.cwd() / "sample"
(sample/"takes").mkdir(parents=True)
story = sample/"story.json"
story.write_bytes((skill/"assets/story.json").read_bytes())

def tone(name, rate, n):
    with wave.open(str(sample/"takes"/name), "wb") as f:
        f.setparams((1,2,rate,0,"NONE","NONE"))
        f.writeframes(b"".join((n if i%100<50 else -n).to_bytes(2,"little",signed=True) for i in range(rate)))

cmd = [sys.executable,str(skill/"scripts/assemble.py"),str(story)]
tone("call.wav",24000,500)
tone("echo.wav",24000,200)
subprocess.run(cmd+["ok"],check=True)
page=json.loads(Path("ok/book.js").read_text(encoding="utf8").split("=",1)[1])[0]
assert page["times"]==[0,1.65] and page["speakers"]==["小栗","回声"]
with wave.open("ok/audio/p1.wav","rb") as f:
    assert f.getnframes()==85200
    assert any(f.readframes(24000)) and not any(f.readframes(15600))
    assert any(f.readframes(24000)) and not any(f.readframes(21600))
tone("echo.wav",16000,200)
bad=subprocess.run(cmd+["bad"],capture_output=True)
assert bad.returncode and b"24 kHz" in bad.stderr and not Path("bad/book.js").exists()
print("Timeline, silence and invalid sample rate: PASS")
reader = skill/"scripts/build.py"
example = skill/"example/story.json"
subprocess.run([sys.executable,str(reader),str(example),"reader"],check=True)
assert Path("reader/index.html").is_file() and Path("reader/clip0.wav").is_file()
doc = json.loads(example.read_text(encoding="utf8"))
doc["pages"]=[dict(name="Morning", lines=["Hello"],layers=[["set0",0,-2,3],["cup",1,1,1]],sequence=["cup","cup"])]
doc["images"]={"set0":"set0.png"}
doc.pop("sounds")
local = Path("small.json")
Path("set0.png").write_bytes((example.parent/"set0.png").read_bytes())
local.write_text(json.dumps(doc))
subprocess.run([sys.executable,str(reader),str(local),"silent"],check=True)
assert "Morning" in Path("silent/data.js").read_text(encoding="utf8")
doc["pages"][0]["sequence"]=["missing"]
local.write_text(json.dumps(doc))
assert subprocess.run([sys.executable,str(reader),str(local),"invalid"],capture_output=True).returncode!=0
