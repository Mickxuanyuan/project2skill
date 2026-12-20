"""管理项目复现库。仅用 Python 标准库。"""
import argparse, hashlib, json, re, subprocess, sys, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CASES = ROOT / "cases"

def require(ok, why):
    if not ok:
        raise SystemExit(why)

def save(file, content):
    file.write_text(content.rstrip() + "\n", encoding="utf-8")

def start(key, title, url):
    require(title and url, "请提供 --title 和 --source")
    folder = ROOT / "skills" / key
    record = CASES / key
    test = ROOT / "tests" / (key + ".py")
    require(not any(p.exists() for p in [folder, record, test]), "已经存在，请直接迭代，不覆盖")
    folder.mkdir(parents=True)
    record.mkdir(parents=True)
    (folder/"assets/previews").mkdir(parents=True)
    (folder/"references").mkdir()
    save(folder/"references/preview.md", "# 效果预览\n\n![实际运行效果](../assets/previews/demo.png)\n\n待填写操作、结果与限制")
    test.parent.mkdir(parents=True, exist_ok=True)
    meta = dict(title=title, source=url, version="0.1.0", status="draft",
                preview="assets/previews/demo.png", files=["SKILL.md","assets/previews/demo.png","references/preview.md"], verified="", limits="")
    save(record/"case.json", json.dumps(meta, ensure_ascii=False, indent=2))
    save(record/"记录.md", "# "+title+"\n\n来源 "+url+"\n\n" +
         "\n\n".join("## "+h+"\n\n待填写" for h in [
         "发现了什么，谁会用", "参考项目与作者、版本、许可", "最小可复现实验", "输入、操作与预期结果",
         "换题测试和失败样例", "素材与依赖来源", "变更记录和读者反馈"]))
    save(folder/"SKILL.md", "---\nname: "+key+"\ndescription: 待填写适用场景、目标及边界\n---\n\n# "+title+
         "\n\n## 输入与默认值\n待填写\n\n## 执行过程\n待填写\n\n## 验收与交付\n待填写")
    save(test, '"""接收解压后的 Skill 目录作为第一个参数，在临时目录中测试。"""\n'
         'import sys\nfrom pathlib import Path\nskill = Path(sys.argv[1])\nraise SystemExit("请先实现换题测试")')
    print(record)

def package(key, release):
    import uuid, shutil
    record = CASES/key
    meta = json.loads((record/"case.json").read_text(encoding="utf-8-sig"))
    version = meta["version"]
    require(re.fullmatch(r"\d+\.\d+\.\d+", version), "版本格式应为 1.0.0")
    root = ROOT/"skills"/key
    files = meta["files"]
    cover = meta.get("preview","")
    require(cover in files and re.fullmatch(r"assets/previews/[a-zA-Z0-9_-]+[.]png",cover), "需要 PNG 项目预览图")
    require("references/preview.md" in files, "缺少预览说明")
    require((root/cover).is_file() and (root/cover).read_bytes().startswith(bytes.fromhex("89504e470d0a1a0a")), "预览图不存在或不是 PNG")
    require("(../"+cover+")" in (root/"references/preview.md").read_text(encoding="utf8"), "图解未引用主图")
    require("SKILL.md" in files and len(set(files)) == len(files), "文件清单缺入口或有重复")
    skill = (root/"SKILL.md").read_text(encoding="utf-8-sig")
    require(skill.startswith("---\nname: "+key+"\ndescription: ") and "\n---\n" in skill[4:], "检查 Skill 元数据")
    work = ROOT / '.build' / uuid.uuid4().hex
    work.mkdir(parents=True)
    try:
        archive = work/(key+"-v"+version+".zip")
        with zipfile.ZipFile(archive,"w") as z:
            for name in sorted(files):
                src = root / name
                require(src.is_file() and src.resolve().is_relative_to(root.resolve())
                        and src.relative_to(root).as_posix()==name and ".." not in Path(name).parts
                        and not any(t.startswith(".") for t in Path(name).parts)
                        and src.suffix.lower() in {".md",".yaml",".json",".py",".js",".css",".html",".svg",".png",".wav",".txt"},
                        "检查分享清单 "+name)
                data = src.read_bytes()
                if src.suffix.lower() not in {".png",".wav"}:
                    text = data.decode("utf-8-sig").replace("\r\n", "\n")
                    data = text.encode("utf-8")
                    require(not re.search(r"待填写|TODO|(?<![A-Za-z])[A-Za-z]:[\\/]|/Users/|/home/|sk-[A-Za-z0-9_-]{24,}", text), "发现占位符或疑似私有信息 "+name)
                info = zipfile.ZipInfo(key+"/"+name)
                info.create_system = 3
                z.writestr(info,data,compress_type=zipfile.ZIP_DEFLATED)
        with zipfile.ZipFile(archive) as z:
            z.extractall(work/"unpacked")
        subprocess.run([sys.executable,str(ROOT/"tests"/(key+".py")),str(work/"unpacked"/key)],check=True,cwd=work)
        print(key, version, "PASS")
        if release:
            require(meta["status"]=="ready" and meta["verified"] and meta["limits"] and meta["source"], "仅打包已记录验证结果、来源和限制的 ready 案例")
            require("待填写" not in (record/"记录.md").read_text(encoding="utf-8-sig"),"复现记录未完成")
            dest=ROOT/"dist"/archive.name
            dest.parent.mkdir(exist_ok=True)
            payload=archive.read_bytes()
            require(not dest.exists() or dest.read_bytes()==payload, "该版本已有不同内容，请递增版本号")
            dest.write_bytes(payload)
            save(dest.with_suffix(".sha256"),hashlib.sha256(payload).hexdigest()+"  "+dest.name)
            print(dest.name)

    finally:
        shutil.rmtree(work)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("action",choices=["new","list","check","pack"])
    p.add_argument("id",nargs="?")
    p.add_argument("--title")
    p.add_argument("--source")
    a=p.parse_args()
    if a.action=="list":
        for f in sorted(CASES.glob("*/case.json")):
            m=json.loads(f.read_text(encoding="utf-8-sig"))
            print(f.parent.name,m["title"],m["version"],m["status"])
        return
    require(re.fullmatch("[a-z][a-z0-9]*(-[a-z0-9]+)*",a.id or "") and len(a.id)<=64,"用英文小写短横线命名")
    if a.action=="new":
        start(a.id,a.title,a.source)
    else:
        package(a.id,a.action=="pack")

if __name__=="__main__":
    main()