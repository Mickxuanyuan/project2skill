# Project2Skill · AI 项目复现计划

**发现好项目，复现它，把它变成人人可用的 Skill。**

Discover. Rebuild. Turn it into a Skill.

## 我想做一本自己的立体绘本

**[下载 popup-storybook 2.0.0](dist/popup-storybook-v2.0.0.zip?raw=1)** · [先在线玩完整 12 页](https://mickxuanyuan.github.io/project2skill/storybook/) · [配置说明](skills/popup-storybook/references/build.md)

![点铁盆、花盆和叶子，按顺序奏出雨声](skills/popup-storybook/assets/previews/play.png)

下载包自带通用 Three.js 阅读器和《把雨带回家》的两页有声样例。在线版展示完整故事。**照片和 PDF 交给能识图的 AI 助手，网页本身没有上传转换功能。** 换故事时，原文识别、绘画和配音由助手调用相应工具完成，也可使用你提供的素材。

### 想直接交给 AI 做

解压 ZIP，把包含 SKILL.md 的 popup-storybook 文件夹放到项目的 .agents/skills/ 下。也可以直接指定解压后的 SKILL.md 路径。使用能读写文件、运行 Python 的助手。任选一条，替换题材或附上文件。

**只有一句想法**

> 用 $popup-storybook 给 4 岁孩子做一本 6 页的原创绘本《小恐龙第一天上幼儿园》。点一下书包能听到小恐龙打招呼，先做两页让我看效果。

**已有故事**

> 用 $popup-storybook 把我下面的故事做成可翻页的立体有声书。保留每句原文和结局，把旁白与角色分开配音，每一页放一个孩子能点的物件。正文附在后面。

**已有绘本照片或 PDF**

> 用 $popup-storybook 把附件做成立体书。先按页码检查顺序、缺页和看不清的文字。保留原文，把角色与背景分层，先给我两页带互动的离线网页。只在本地使用。

### 想先试一下，不用 AI

在解压后的 popup-storybook 目录打开终端，确认能看到 scripts 和 example。需要 Python 3.10 或以上，无需安装 Python 第三方库。

```sh
python scripts/build.py example/story.json my-book
```

双击 my-book/index.html，点「听故事」。第二页按铁盆、花盆、叶子的顺序点击，会下一场雨。Windows 找不到 python 时可以用 py，macOS 可尝试 python3。若 my-book 已经有内容，换个输出目录，例如 my-book-2。

**换成自己的书**。复制 example 目录，修改 story.json 的书名、图片、台词和图层。每页可选配音，没配音时可以亲子共读。具体看[一页最小配置](skills/popup-storybook/references/build.md)。assemble.py 只合并已有分句 WAV；生成网页用 build.py。阅读器不会自动生成素材或把书上传到公网。

[两张实机图与制作拆解](skills/popup-storybook/references/preview.md) · [复现记录](cases/popup-storybook/记录.md) · [待复现项目](inbox/待复现.md)

## 给维护者

在本目录打开 Codex，贴一个项目地址即可开始。建议指定最喜欢的效果和希望谁来用。

> 收录这个项目【链接】。我喜欢【效果】，希望【目标用户】能换成自己的【主题】。先核对来源，再跑最小样例，做成通用 Skill，换题验证，给我本地分享包和实测记录。

也可以用 Python 3.10 或更新版运行下面的命令。Windows 如果只有 py 命令，可把 python 换成 py。

```powershell
python tools/library.py list
python tools/library.py check popup-storybook
python tools/library.py pack popup-storybook
```

新案例只需建一次。下例创建草稿、记录与测试文件，不下载代码，不会覆盖同名案例。

```powershell
python tools/library.py new orbit-explorer --title "可交互的天体观察" --source "https://github.com/DomicZhong/3DUniverse"
```

1. 在 cases/编号/记录.md 写来源、原作者、参考版本、许可、最小样例与失败原因。先记录真实运行结果。
2. 在 skills/编号/ 写给助手的指令、模板、资源和脚本。在 tests/编号.py 写换题测试。测试第一个参数是解压后的 Skill 路径，当前目录为独立构建目录。
3. 将实机图放到该 Skill 的 assets/previews/。在 references/preview.md 说明图中操作、预期反馈和限制，并用相对路径嵌入图片。README 添加可见预览。在 cases/编号/case.json 的 files 逐个列出可分享文件。先审查本地测试脚本再运行 check。它实际执行本地 Python 代码，独立目录不提供安全隔离。
4. 记录 verified 和 limits，检查权利与隐私，status 改成 ready，设置版本号，执行 pack。分享 dist 下的 ZIP 即可，旁边的 sha256 文件可校验完整性。版本内容改变时增加版本号。
5. 更新上表和[更新日志](CHANGELOG.md)。保留旧包。若要在其他工作区使用新版，手动更新对应安装副本。

本地工具不会发布内容或上传文件。