# huashu-style-director

一个把 **图片素材目录 → 风格预设 → shot plan / style tokens → Remotion 成片** 固化下来的通用工具骨架。

它不替代主渲染器，而是采用：

- **导演层**：`huashu-style-director`
- **渲染执行层**：内置 `runtime-remotion/`

当前定位是：给定一组图片，快速做出一版可看片的混剪短片，后续可以持续补 profile。

---

## 1. 当前能力

- 接收任意 `--case-dir`
- 读取 case 里的图片与可选文案/BGM素材
- 应用指定 profile
- 生成：
  - `style_tokens.json`
  - `shot_plan.json`
  - `mixcut.input.json`
- 可选直接渲染成 MP4

当前内置预设：
- `family-warm`
- `editorial-clean`

---

## 2. 目录结构

```text
huashu-style-director/
├── README.md
├── SKILL.md
├── profiles/
│   ├── family-warm.json
│   └── editorial-clean.json
├── scripts/
│   └── build_case.py
└── runtime-remotion/
    ├── package.json
    ├── case/
    ├── public/
    │   ├── assets/
    │   └── case/
    ├── scripts/
    │   └── render-mixcut.mjs
    └── src/
        ├── root.jsx
        ├── mixcut.jsx
        └── mixcut-data.js
```

---

## 3. case 目录约定

传给 `--case-dir` 的目录，最少需要：

```text
my-case/
├── images/
│   ├── 01.jpg
│   ├── 02.jpg
│   └── ...
├── title.txt          # 可选
├── cover_note.txt     # 可选
├── outro.txt          # 可选
├── cover_image.txt    # 可选，填如 case/images/03.jpg
├── captions.csv       # 可选，格式：文件名,字幕
└── bgm.mp3            # 可选
```

说明：
- `images/` 必填
- 图片按文件名排序参与混剪
- 文案类文件缺失时，会回退到 profile 里的默认 copy

---

## 4. 安装依赖

第一次使用前：

```bash
cd skills/huashu-style-director/runtime-remotion
npm install
```

---

## 5. 调用方式

### 只生成导演层产物

```bash
python3 skills/huashu-style-director/scripts/build_case.py \
  --case-dir /absolute/or/relative/path/to/my-case \
  --profile family-warm
```

### 直接生成并渲染视频

```bash
python3 skills/huashu-style-director/scripts/build_case.py \
  --case-dir /absolute/or/relative/path/to/my-case \
  --profile editorial-clean \
  --render \
  --output-name my-preview.mp4
```

输出包括：
- `my-case/style_tokens.json`
- `my-case/shot_plan.json`
- `my-case/mixcut.input.json`
- `skills/huashu-style-director/runtime-remotion/out/my-preview.mp4`

---

## 6. profile 怎么加

每个 profile 是一个 JSON，放在：

```text
profiles/<profile-id>.json
```

建议结构：
- `id`
- `label`
- `description`
- `tokens`
  - `palette`
  - `title`
  - `caption`
  - `outro`
  - `motion`
  - `timing`
- `copy`
- `shotPlan`

最简单的方法：
1. 复制一个现有 profile
2. 改 `id`
3. 改色板 / 字幕卡片 / 时长 / 默认文案
4. 用同一组图片做一次 smoke render

---

## 7. 设计原则

- 先稳定复用，不先过度抽象
- 先补 profile，不先重写渲染器
- 导演层只产出稳定 token 与 shot plan
- 渲染层只消费通用字段，不承接过多一次性逻辑

---

## 8. 当前限制

- 当前更适合 8~20 张图
- 以竖版 1080x1920 混剪为主
- 目前还是固定模板系，不是完全自由镜头系统
- 如果要支持更复杂的故事分段，需要继续扩 `shot_plan`
