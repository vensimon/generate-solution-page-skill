# 解决方案专题页规划 Skill

将业务需求文档转化为可追溯、可校验的专题页规划文件（`page-plan.json`）。它面向已经具备组件库与专题页生成器的项目：先理解业务资料，再从已登记的组件中匹配合适的页面结构，最后交由业务人员在生成器中确认、编辑和导出。

## 它解决什么问题

业务文档通常是 Word、Markdown、TXT 或直接粘贴的内容，结构和素材完整度并不一致。这个 Skill 会把文档中的标题、段落、列表、表格、链接和素材线索规范化，并按组件库规则组织成页面计划，避免：

- 凭空补写产品型号、参数、链接、联系人或业务承诺；
- 为了凑版式而合并原本独立的业务板块；
- 没有合适组件时强行套用，或偷偷丢失来源内容；
- 把组件库演示图片误带入正式生成页面。

## 适用场景

- 需要将产品、解决方案或平台介绍文档整理为英文专题页；
- 希望在已有专题页组件库中自动匹配 Banner、Overview、Benefits、Products、Resources、Contact、FAQs 等组件；
- 需要保留“文档内容为什么匹配这个组件”的依据，方便业务和设计共同确认；
- 遇到组件库暂不支持的内容，需要明确标记并移交组件负责人处理。

## 工作方式

1. 读取 Markdown、TXT、DOCX 或当前对话中直接提供的业务文档。
2. 使用统一解析器生成规范化内容；页面输出为英文，中文来源文本不会被自动翻译或填回页面文案。
3. 读取项目中的完整组件注册表，按 `exact`、`adapted`、`unmatched` 的顺序完成匹配。
4. 写入并静态校验 `page-plan.json`，保存来源信息、匹配理由、置信度、缺失字段和警告。
5. 在主流程结束时交由 `solution-page-generator.html` 导入计划，由人工确认版式、内容与素材后再生成页面。

## 主要输出

| 文件 | 作用 |
| --- | --- |
| `normalized-content.json` | 统一格式的来源内容与元数据 |
| `page-plan.json` | 可导入专题页生成器的组件匹配与页面规划 |
| 规划摘要 | 按原始顺序展示组件选择、匹配类型、缺失内容及未匹配项 |

只有在用户明确要求跳过人工确认并继续生成时，Skill 才会进一步输出 `page-spec.json`、校验报告和可运行页面文件。

## 使用前提

在要处理的项目目录中应能找到：

- `data/component-registry.json`
- `solution-page-renderer.js`

这两个文件用于定位项目根目录并提供正式组件规则。Skill 不会在规划阶段新增组件，也不会手工修改已生成的 HTML。

## 安装到 Codex 项目

仓库采用开放的 Agent Skills 目录结构。安装 GitHub CLI 后，可在目标项目中执行：

```bash
gh skill install vensimon/generate-solution-page-skill --agent codex --allow-hidden-dirs
```

也可以直接克隆仓库，并将 `.agents/skills/generate-solution-page` 放入需要使用的项目中。

## 包含内容

- `SKILL.md`：核心工作流、内容约束和交接规则；
- `references/`：组件匹配、页面规范与操作流程说明；
- `scripts/`：文档标准化、页面计划与页面规格的静态校验工具；
- `assets/page-editor-template/`：页面规格结构模板；
- `agents/openai.yaml`：Agent Skills 元数据。
