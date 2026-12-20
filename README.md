# Project2Skill · AI 项目复现计划

**发现好项目，复现它，把它变成人人可用的 Skill。**

Discover. Rebuild. Turn it into a Skill.

如果你想做一本书，从下面的绘本 Skill 开始。如果你想把一个新发现做成 Skill，先看[待复现清单](inbox/待复现.md)和[制作约定](AGENTS.md)。

## 先看效果 · 《把雨带回家》

**[在线阅读互动绘本 →](https://mickxuanyuan.github.io/project2skill/storybook/)**　点「开始听故事」连续播放，或选「自己翻一翻」自由探索。

![三维纸雕书第十页，弯弯和妹妹面前摆着铁盆、花盆和大叶子](skills/popup-storybook/assets/previews/play.png)

点铁盆听见「叮」，点花盆听见「咚」，再摸摸叶子，沙啦啦。孩子按顺序敲完，书里就下一场小雨。

这是用这套方法做出的 12 页互动绘本。图为实际运行截图，下载包提供制作方法和工具，不含完整绘本。

**[下载绘本 Skill 1.1.0](dist/popup-storybook-v1.1.0.zip?raw=1)** · [看两幅实机图和制作拆解](skills/popup-storybook/references/preview.md)

## 可以使用

| Skill | 能帮你完成什么 | 先试哪里 |
| --- | --- | --- |
| [互动立体有声绘本 1.1.0](dist/popup-storybook-v1.1.0.zip?raw=1) | 设计原创角色、分镜和互动，指导 AI 制作立体网页绘本，附 WAV 合并与字幕时间轴工具 | [使用说明](skills/popup-storybook/SKILL.md) · [复现记录](cases/popup-storybook/记录.md) |

下载 ZIP 后解压，把含 SKILL.md 的整个文件夹放到你的项目 .agents/skills/ 中。也可以在编程助手里直接指定 SKILL.md 路径。试试这样说。

> 用 $popup-storybook 帮我做两页《小栗的回声》。第一页面向山谷打招呼，第二页点山石听回声。先给出能打开的网页、分句台词和检查结果。

这份 ZIP 包含制作方法、模板和脚本。制作成品需要能写文件与运行代码的助手，以及可用的画图和配音工具或自备素材。合并音频只需要 Python 标准库。见[声音、场景与验收](skills/popup-storybook/references/build.md)。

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