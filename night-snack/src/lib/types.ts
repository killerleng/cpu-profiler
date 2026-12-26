export const ORDER_STATUSES = [
  "placed",
  "accepted",
  "delivering",
  "delivered",
  "confirmed",
  "rated",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type OrderItem = {
  id: string;
  name: string;
  emoji: string;
  price: number;
  qty: number;
  spicy: string;
  note: string;
};

export type Order = {
  id: string;
  customerName: string;
  status: OrderStatus;
  items: OrderItem[];
  remark: string;
  riderName: string;
  riderNote: string;
  nudgeCount: number;
  lastNudgedAt: string | null;
  rating: number | null;
  ratingTags: string[];
  ratingComment: string;
  createdAt: string;
  updatedAt: string;
  acceptedAt: string | null;
  deliveringAt: string | null;
  deliveredAt: string | null;
  confirmedAt: string | null;
  ratedAt: string | null;
  cancelledAt: string | null;
};

export const ACTIVE_STATUSES: OrderStatus[] = [
  "placed",
  "accepted",
  "delivering",
  "delivered",
  "confirmed",
];

export const STATUS_COPY: Record<
  OrderStatus,
  { title: string; customer: string; rider: string }
> = {
  placed: {
    title: "已下单",
    customer: "单子已经飞出去了，等 QCC 接单去买。",
    rider: "有新单，先看清楚她想吃什么。",
  },
  accepted: {
    title: "采购中",
    customer: "QCC 已接单，正在按你的口味去买。",
    rider: "按清单采购，买齐后再点回西安。",
  },
  delivering: {
    title: "派送中",
    customer: "QCC 正在回西安，热乎的马上到家。",
    rider: "正在回西安派送，到家后点送餐已完成。",
  },
  delivered: {
    title: "已送达",
    customer: "餐已经送到了，确认一下再给个评价吧。",
    rider: "已点送达，等她确认收到。",
  },
  confirmed: {
    title: "已确认",
    customer: "收到啦。给这一单的骑手打个分吧。",
    rider: "她已确认收到，等评价。",
  },
  rated: {
    title: "已完成",
    customer: "这一单结束了，吃饱了好好休息。",
    rider: "这一单完成，可以接下一次夜宵。",
  },
  cancelled: {
    title: "已取消",
    customer: "这单已经取消。想吃了可以重新点。",
    rider: "顾客取消了这一单。",
  },
};

export const RATING_TAGS = [
  "又快又稳",
  "还热乎",
  "菜没洒",
  "备注都买对了",
  "辛苦了",
  "下次还找你",
] as const;
