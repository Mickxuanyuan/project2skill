# 从输入到阅读器

## 先确认运行环境

在 Skill 根目录运行以下命令，需要 Python 3.10+ 标准库。输出请用空目录。整个输出目录可复制到别处，双击 index.html。含 Three.js r160 及 MIT 许可，图像以 data URL 嵌入，音频作为本地文件。首次点「听故事」后才会连播。无 WebGL 时尝试平面显示。

```sh
python scripts/build.py example/story.json my-book
```

## 换成自己的内容

复制 example 为新目录，保留样例不动。story.json 是 UTF-8。图片、声音均使用相对 JSON 的路径，放在同一目录或其子目录。不要在路径中写本机盘符。最小例子只需要一张背景和一个前景 PNG。以下可直接在 example 内另存为 mini.json 测试。

```json
{
  "title": "窗边的小客人",
  "images": {"room":"set0.png","visitor":"a0.png"},
  "labels": {"visitor":"小客人"},
  "pages": [{
    "name":"敲敲门",
    "lines":["咚咚，谁来啦？"],
    "layers":[["room",0,-2.55,3.42],["visitor",0,0.3,3]],
    "sequence":["visitor","visitor"],
    "hint":"点两下小客人",
    "success":"门开啦！"
  }]
}
```

- 第一层是横向背景，建议约 3:1。后续放透明 PNG 或 WebP。每项依次为 ID、左右 x、前后 z、高度和可选离地高度。书脊 x=0，z 正向靠读者。避免同页重复 ID。需要两个相同道具可用两个 ID 指向同一个文件。
- 内置 bowl、pot、leaf、cup、drop、snail、bush 七种道具，可直接放入图层。自备图用其他 ID。顶层 sounds 可按 ID 指定点按 MP3 或 WAV，labels 设置可见按钮名称。
- sequence 可省略，写一个 ID 即点按，重复 ID 即连点，多个 ID 即按序点击。错序会重置或从第一项重新开始。splash 为 true 时点按有水花，rain 为 true 时持续下雨，celebrate 为 "rain" 时完成任务落雨。移除这些选项适配其他主题。新的交互类型需要扩展 engine/player.js 的 trigger。
- 每页 audio 可指向 WAV 或 MP3，times 为每句起点（秒），从 0 或正数开始递增，与 lines 等长。无音频页直接显示所有正文并停在本页。用台词原文保留文字，画面说明不要写进 lines。

## 分句配音工具与成书工具分开使用

assets/story.json 是分句工具的输入示例，不是阅读器配置。将其复制到工作目录，按 speaker、emotion、text、gap_ms 准备录音。用 ffmpeg -i raw.mp3 -ar 24000 -ac 1 -c:a pcm_s16le takes/call.wav 统一格式。根据示例还需 takes/echo.wav。

```sh
python scripts/assemble.py work/lines.json work/render
```

把 render/book.js 中各页的 lines 和 times 数组复制到对应的 work/story.json 页面，audio 依次填 render/audio/p1.wav、render/audio/p2.wav 等。再执行 python scripts/build.py work/story.json output 。每次重建请另用空目录。

## 验收

检查音画是否同页，自动连播时是否跳页。换视角后点物体中心和透明边，测试错序与成功。关闭连播、快速翻页、窄屏、断网与最后一页回到开头都要检查。区分模拟事件和真实播放。不要用截图代替操作测试。