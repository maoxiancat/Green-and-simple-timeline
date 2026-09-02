# Green and simple timeline

一套深色背景、荧光绿点缀的作品时间轴组件。桌面端条目左右交错，移动端收成左侧轴线；按日期自动倒序，年份节点会嵌在时间轴上。

<img width="1007" height="602" alt="预览截图" src="https://github.com/user-attachments/assets/bd1959a5-b90e-4b29-bc9f-b4aa8a38fb64" />

## 特性

- **按年分组**：同一年份的条目归在一起，年份以圆形节点标在轴上
- **响应式布局**：桌面居中轴线、左右交替；窄屏改为左侧轴线
- **数据驱动**：在 `timeline-data.ts` 里填条目即可，页面按 `dateISO` 倒序渲染
- **可选配图**：有图才展示；进入视口附近才加载，带占位过渡
- **可选外链**：填写 `href` 后出现 More Info；`http(s)` 外链新标签打开，站内路径走 Next.js `Link`

## 依赖

需要放进已有的 **Next.js（App Router）+ Tailwind CSS v4** 项目里使用：

| 依赖 | 用途 |
| --- | --- |
| `next/image`、`next/link` | 图片与站内跳转 |
| React 18+ | Client Component |
| Tailwind CSS v4 | 样式（含 `bg-linear-to-*` 等 v4 写法） |

配图请放在项目的 `public/` 下，或改成 Next.js 允许的远程图片域名。

## 文件

```
ProductionsTimeline.tsx   # 时间轴 UI
timeline-data.ts          # 类型定义与条目数据
```

把这两个文件拷进你的项目（例如 `app/productions/` 或 `components/`），路径保持相对引用即可。

## 使用

在页面中传入条目列表：

```tsx
import ProductionsTimeline from "./ProductionsTimeline";
import { productionTimelineEntries } from "./timeline-data";

export default function ProductionsPage() {
  return <ProductionsTimeline entries={productionTimelineEntries} />;
}
```

页面背景建议用深色，才能和荧光绿描边、光晕对上，例如：

```tsx
<body className="bg-[#050a06] text-[#dfffdf]">
```

## 数据格式

在 `timeline-data.ts` 中编辑 `productionTimelineEntries`：

```ts
{
  id: "1",                      // 唯一 id
  dateISO: "2026-03-01",        // ISO 日期，用于排序和分组
  title: "2026 年 3 月",        // 条目上方展示的日期文案
  imageSrc: "/productions/a.png", // 可选，配图路径
  imageAlt: "作品封面",          // 可选，建议有图时填写
  summary: "这一期做了什么……",  // 摘要
  href: "/productions/a",       // 可选，详情页或 https 外链
}
```

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `id` | 是 | 列表 key |
| `dateISO` | 是 | `YYYY-MM-DD`，渲染前按此倒序 |
| `title` | 是 | 展示用日期，不必和 `dateISO` 同一格式 |
| `summary` | 是 | 正文摘要 |
| `imageSrc` | 否 | 省略则不渲染图片 |
| `imageAlt` | 否 | 无则回退为 `title` |
| `href` | 否 | 省略则不显示 More Info |

数组可以按任意顺序书写，组件会再按日期从新到旧排一次。

## 自定义

- **标题文案**：改 `ProductionsTimeline.tsx` 里的 `- Productions -`
- **配色**：全文以 `#6fe367`、`#dfffdf`、`#0a140c` 为主，全局替换即可换肤
- **More Info**：文案写在 `TimelineEntryContinue` 中
