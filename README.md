# 专题页智能生成 Skill

把一份业务资料变成**可确认、可追溯的专题页规划**。它是“专题页智能生成系统”中的智能规划能力：理解业务 brief（包括中文需求说明），依据正式组件库推荐页面结构，明确缺失内容和无法承载的信息，并输出可导入生成器的 `page-plan.json`。

它不把“看起来像页面”当成完成。页面方案必须保留内容来源和匹配理由；缺图片、CTA 链接或必要信息时要显性提示；现有组件无法可靠承载的内容会保留为未匹配项，交由团队确认处理。

## 这个 Skill 是做什么的

一张专题页通常来自产品资料、解决方案 brief、活动内容或选型指南，但原始资料并不会直接告诉你应该使用产品卡、优势模块、FAQ 还是资源中心。这个 Skill 会：

- 读取 Markdown、TXT、DOCX 或对话中提供的业务资料，并理解其中的中文说明、表格指令和链接关系；
- 识别页面标题、卖点、分板块正文、产品/资源链接、CTA 和素材线索；
- 在正式组件库中匹配最适合承载内容的模块，并说明“为什么这样匹配”；
- 标示可直接使用、尚缺素材或信息、以及暂时没有合适组件的内容；
- 生成经静态校验的 `page-plan.json` 和规划摘要，供人工确认后导入专题页生成器。

当前版本：`v2.2.4`。完整来源内容会保留给 AI 作语义分析；页面展示数据仍固定为英文，中文不会直接渲染。它不会自动把中文资料翻译成英文页面文案，也不会编造产品型号、参数、链接、联系人或业务承诺。

## 适用场景

适合把复杂业务资料组织成结构完整、三端可用专题页的任务，例如：

- 解决方案页；
- 产品专题页；
- 选型指南；
- 活动落地页；
- 产品或平台能力介绍页。

当前系统可组合 Banner、内容概述、流程、核心优势、产品、能力网格、案例、客户证言、联系/留资、FAQ 和资源中心等 11 类正式组件。Skill 只从这些已登记组件及其布局规则中推荐方案；不为一次内容强行新建组件。

## 工作方式

完整系统将一次专题页建设分成“规划、确认、编辑、校验、导出”几个可协作的阶段。Skill 的默认职责是第 2 步的智能规划，并以第 1 步准备的资料为输入：

1. **准备资料**：提供结构清晰的英文 brief；页面目标、受众、标题、核心卖点、正文、链接、CTA 和图片素材越完整，规划越可直接确认。
2. **生成规划**：Skill 规范化来源资料，读取组件注册表，并按 `exact`、`adapted`、`unmatched` 的顺序匹配每个独立业务板块。
3. **输出可确认初稿**：生成 `page-plan.json` 与规划摘要，保留匹配理由、置信度、缺失字段、警告和未匹配内容。
4. **导入并确认**：业务、运营、设计或前端同事在专题页生成器中调整板块顺序、组件/布局、文案、素材、CTA、资源链接和留资模块。
5. **三端校验与导出**：确认后的页面可在生成器中预览 PC、Pad、移动端效果；处理校验问题后，导出可直接打开的网页包、实际引用素材和三端截图。

默认情况下，Skill 在第 3 步交接给生成器，不会擅自生成或发布网页。只有用户明确要求继续时，才会进入页面规格生成、校验和导出流程。

## 你会得到什么

| 产出 | 用途 |
| --- | --- |
| `normalized-content.json` | 统一后的来源内容和元数据 |
| `page-plan.json` | 可导入专题页生成器的组件匹配与页面规划 |
| 规划摘要 | 每个业务板块的建议组件、匹配理由、缺失信息和未匹配项 |
| `page-spec.json`、校验报告、网页包与截图 | 仅在确认后继续生成时提供 |

因此，交付的不只是一个页面结果，还包括“内容从哪里来、为什么这样组织、哪些事项尚待补充”的可追溯记录。团队可以据此复用已验证结构，也能把反复出现的未匹配内容沉淀为组件库扩展依据。

## 使用前提

该 Skill 面向已接入专题页智能生成系统的项目。目标项目根目录需要包含：

- `data/component-registry.json`：正式组件与匹配规则；
- `solution-page-renderer.js`：专题页运行时实现。

若当前工作区找不到这两个文件，Skill 会停止并提示切换到专题页生成器项目，而不是猜测组件规则。

## 安装

该仓库采用开放的 Agent Skills 包结构，可安装到 Codex、Kiro CLI 及其他支持 Agent Skills 的编码工具。使用 GitHub CLI 安装时，仓库中的 Skill 位于隐藏的 `.agents` 目录，因此需要添加 `--allow-hidden-dirs`。

### Codex

在目标项目目录中执行：

```bash
gh skill install vensimon/generate-solution-page-skill generate-solution-page \
  --agent codex --allow-hidden-dirs
```

### Kiro CLI

在目标项目目录中执行：

```bash
gh skill install vensimon/generate-solution-page-skill generate-solution-page \
  --agent kiro-cli --allow-hidden-dirs
```

### 其他兼容 Agent Skills 的工具

使用该工具对应的 `--agent` 参数，或指定其 Skill 目录：

```bash
gh skill install vensimon/generate-solution-page-skill generate-solution-page \
  --dir TARGET_SKILL_DIR --allow-hidden-dirs
```

也可以直接克隆仓库，再将 `generate-solution-page` 目录放到目标工具识别的 Skill 目录中。Codex 使用 `.agents/skills/generate-solution-page`；Kiro 使用 `.kiro/skills/generate-solution-page`。

## 仓库内容

- `SKILL.md`：规划流程、约束和生成器交接规则；
- `references/`：工作流、组件匹配和页面规格参考；
- `scripts/`：文档规范化及页面计划/规格静态校验脚本；
- `assets/page-editor-template/`：页面规格模板；
- `agents/openai.yaml`：Agent Skills 元数据。
