---
name: huashu-style-director
description: 当用户要把一组图片素材按固定风格预设快速做成家庭纪念短片、并继续复用现有 Remotion 渲染链路时使用。它负责导演层：风格预设、shot plan、style tokens、case 组装；不替代主渲染器。
---

# Huashu Style Director

## 适用场景
- 一组图片素材，想快速做成家庭纪念片 / 成长混剪 / 回忆短片
- 希望一句话指定一个风格预设，然后走固定出片链路
- 现阶段优先复用 `video-remotion-v4`，不要重做主渲染器

## 当前边界
这个 skill 只做导演层：
1. 读取 case 素材
2. 选择风格预设
3. 生成 `style_tokens.json`
4. 生成 `shot_plan.json`
5. 生成 Remotion 可直接消费的 `mixcut.input.json`
6. 可选：直接触发 Remotion 渲染

不负责：
- 通用多模态生成
- 任意复杂镜头设计
- 彻底替代 `huashu-design`
- 彻底替代 `video-remotion-v4`

## 当前 MVP 入口
优先用这一条命令：

```bash
python3 skills/huashu-style-director/scripts/build_case.py \
  --case-dir video-remotion-v4/case \
  --profile family-warm \
  --render \
  --output-name preview-huashu-family-warm.mp4
```

## 当前产物
在 `case/` 下生成：
- `style_tokens.json`
- `shot_plan.json`
- `mixcut.input.json`

在 `video-remotion-v4/out/` 下生成：
- `preview.mp4`
- 或指定的命名版本，例如 `preview-huashu-family-warm.mp4`

## 第一版预设
- `family-warm`：家庭纪念片，暖米金 + 深墨蓝，适合周岁 / 成长 / 家庭回忆

## 调整原则
- 先改预设 JSON，不先大改渲染器
- 渲染器只吸收稳定、通用的 style tokens
- 先保证 8~20 张图稳定出片，再扩导演层自由度
