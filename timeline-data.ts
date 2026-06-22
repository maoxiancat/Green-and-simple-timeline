export type ProductionTimelineEntry = {
  id: string;
  /** ISO 8601 date string — 渲染前会按倒序排序 */
  dateISO: string;
  /** 展示用日期文案 */
  title: string;
  /** 配图；省略则本条目不展示图片 */
  imageSrc?: string;
  /** 配图替代文本；有图时建议填写 */
  imageAlt?: string;
  summary: string;
  /** 详情页或外链；填写后摘要下方显示可点击的 More Info */
  href?: string;
};

/** 可按时间从新到旧书写；也会在页面层再次按日期倒序保证顺序 */
export const productionTimelineEntries: ProductionTimelineEntry[] = [
  {
    id: "1",
    dateISO: "xxxx-xx-xx",
    title: "xxxx 年 x 月",
    imageSrc: "/xxx/xxx.png",
    imageAlt: "",
    summary: "xxx",
    href: "xxxxxxx",
  },
];
