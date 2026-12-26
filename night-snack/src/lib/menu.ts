export type Dish = {
  id: string;
  name: string;
  desc: string;
  price: number;
  emoji: string;
  category: string;
  spicy: boolean;
  popular?: boolean;
};

export const CATEGORIES = [
  "人气必点",
  "烧烤炸串",
  "粉面主食",
  "米饭盖浇",
  "麻辣烫",
  "炸鸡小吃",
  "甜品饮品",
] as const;

export const SPICY_LEVELS = ["不辣", "微辣", "中辣", "特辣"] as const;

export const QUICK_NOTES = ["不要香菜", "不要葱", "不要蒜", "少油", "多放辣", "分开装"] as const;

export const DISHES: Dish[] = [
  { id: "kao-yangrou", name: "烤羊肉串", desc: "外焦里嫩，夜宵摊灵魂", price: 4, emoji: "🍢", category: "烧烤炸串", spicy: true, popular: true },
  { id: "kao-niurou", name: "烤牛肉串", desc: "孜然香，一口一串", price: 5, emoji: "🥩", category: "烧烤炸串", spicy: true },
  { id: "kao-jichi", name: "烤鸡翅", desc: "表皮微焦，肉汁还在", price: 8, emoji: "🍗", category: "烧烤炸串", spicy: true, popular: true },
  { id: "kao-mianjin", name: "烤面筋", desc: "刷酱烤到起泡", price: 3, emoji: "🥖", category: "烧烤炸串", spicy: true },
  { id: "kao-qiezi", name: "烤茄子", desc: "蒜蓉铺满，软糯入味", price: 12, emoji: "🍆", category: "烧烤炸串", spicy: true, popular: true },
  { id: "kao-jiucai", name: "烤韭菜", desc: "一把烤香，配串刚好", price: 8, emoji: "🌿", category: "烧烤炸串", spicy: true },
  { id: "kao-jinzhengu", name: "烤金针菇", desc: "锡纸一裹，鲜到冒汁", price: 10, emoji: "🍄", category: "烧烤炸串", spicy: true },
  { id: "kao-tudou", name: "狼牙土豆", desc: "酸辣脆口，路边摊常客", price: 8, emoji: "🥔", category: "烧烤炸串", spicy: true },

  { id: "lanzhou-lamian", name: "兰州牛肉面", desc: "一清二白三红四绿", price: 16, emoji: "🍜", category: "粉面主食", spicy: true, popular: true },
  { id: "chongqing-xiaomian", name: "重庆小面", desc: "麻辣鲜香，夜里最解馋", price: 14, emoji: "🌶️", category: "粉面主食", spicy: true, popular: true },
  { id: "zhajiangmian", name: "炸酱面", desc: "酱香浓，黄瓜丝清口", price: 15, emoji: "🍝", category: "粉面主食", spicy: false },
  { id: "chaomian", name: "炒面", desc: "锅气足，加个蛋更香", price: 13, emoji: "🍳", category: "粉面主食", spicy: true },
  { id: "suanlafen", name: "酸辣粉", desc: "酸、辣、麻，一口醒神", price: 12, emoji: "🥣", category: "粉面主食", spicy: true, popular: true },
  { id: "luosifen", name: "螺蛳粉", desc: "闻着冲，吃着停不下来", price: 16, emoji: "🐌", category: "粉面主食", spicy: true },
  { id: "roujiamo", name: "肉夹馍", desc: "腊汁肉剁碎，馍要烤热", price: 10, emoji: "🥙", category: "粉面主食", spicy: false, popular: true },
  { id: "jianbing", name: "煎饼果子", desc: "薄脆加蛋，经典一份", price: 9, emoji: "🥞", category: "粉面主食", spicy: true },
  { id: "shouzhuabing", name: "手抓饼", desc: "层层酥，可加里脊", price: 8, emoji: "🫓", category: "粉面主食", spicy: true },
  { id: "jidan-guanbing", name: "鸡蛋灌饼", desc: "饼里灌蛋，热乎乎", price: 8, emoji: "🥚", category: "粉面主食", spicy: true },
  { id: "shengjian", name: "生煎包", desc: "底脆汁多，小心烫口", price: 12, emoji: "🥟", category: "粉面主食", spicy: false },
  { id: "guotie", name: "锅贴", desc: "一面焦香，蘸醋更好", price: 12, emoji: "🥟", category: "粉面主食", spicy: false },

  { id: "huangmenji", name: "黄焖鸡米饭", desc: "汤汁拌饭，外卖销量王", price: 22, emoji: "🍚", category: "米饭盖浇", spicy: true, popular: true },
  { id: "yuxiang-gaifan", name: "鱼香肉丝盖饭", desc: "酸甜微辣，下饭稳", price: 18, emoji: "🍛", category: "米饭盖浇", spicy: true },
  { id: "fanqie-jidan", name: "番茄鸡蛋盖饭", desc: "家常口味，夜里也舒服", price: 15, emoji: "🍅", category: "米饭盖浇", spicy: false },
  { id: "luroufan", name: "卤肉饭", desc: "卤汁亮，肥瘦刚好", price: 18, emoji: "🥓", category: "米饭盖浇", spicy: false },
  { id: "gongbao-gaifan", name: "宫保鸡丁盖饭", desc: "花生脆，鸡丁嫩", price: 19, emoji: "🥜", category: "米饭盖浇", spicy: true },

  { id: "malatang", name: "麻辣烫套餐", desc: "自选菜，默认一份荤素搭配", price: 22, emoji: "🍲", category: "麻辣烫", spicy: true, popular: true },
  { id: "maocai", name: "冒菜", desc: "一碗热乎，配米饭更香", price: 20, emoji: "🥘", category: "麻辣烫", spicy: true },
  { id: "bobochicken", name: "钵钵鸡", desc: "红油香，冷热都合适", price: 24, emoji: "🐔", category: "麻辣烫", spicy: true },
  { id: "chuanchuan", name: "串串香", desc: "签子一抽，越吃越想吃", price: 28, emoji: "🍡", category: "麻辣烫", spicy: true },

  { id: "zhaji", name: "炸鸡块", desc: "外壳酥，里面多汁", price: 18, emoji: "🍗", category: "炸鸡小吃", spicy: true, popular: true },
  { id: "jimihua", name: "鸡米花", desc: "一口一个，停不下来", price: 12, emoji: "🍿", category: "炸鸡小吃", spicy: true },
  { id: "shutiao", name: "薯条", desc: "热的才香，配番茄酱", price: 10, emoji: "🍟", category: "炸鸡小吃", spicy: false },
  { id: "zhamogu", name: "炸蘑菇", desc: "夜市经典，外酥里嫩", price: 12, emoji: "🍄", category: "炸鸡小吃", spicy: true },
  { id: "guandongzhu", name: "关东煮拼盘", desc: "便利店热柜，萝卜鱼丸", price: 15, emoji: "🍢", category: "炸鸡小吃", spicy: false },
  { id: "paomian-jiadan", name: "泡面加蛋加肠", desc: "深夜救急，简单但管用", price: 10, emoji: "🍜", category: "炸鸡小吃", spicy: false },

  { id: "shuangpinai", name: "双皮奶", desc: "滑嫩奶香，解辣刚好", price: 12, emoji: "🍮", category: "甜品饮品", spicy: false, popular: true },
  { id: "yangzhi-ganlu", name: "杨枝甘露", desc: "芒果西柚，清爽收尾", price: 16, emoji: "🥭", category: "甜品饮品", spicy: false },
  { id: "naicha", name: "珍珠奶茶", desc: "少冰正常糖，可改备注", price: 12, emoji: "🧋", category: "甜品饮品", spicy: false, popular: true },
  { id: "suanmeitang", name: "酸梅汤", desc: "冰镇更好，解腻", price: 6, emoji: "🥤", category: "甜品饮品", spicy: false },
  { id: "bingfen", name: "红糖冰粉", desc: "夏天冬天都能来一碗", price: 8, emoji: "🍧", category: "甜品饮品", spicy: false },
  { id: "kele", name: "冰可乐", desc: "配炸鸡的固定搭档", price: 4, emoji: "🥤", category: "甜品饮品", spicy: false },
];

const dishMap = new Map(DISHES.map((dish) => [dish.id, dish]));

export function getDish(id: string): Dish | undefined {
  return dishMap.get(id);
}

export function dishesInCategory(category: string): Dish[] {
  if (category === "人气必点") return DISHES.filter((dish) => dish.popular);
  return DISHES.filter((dish) => dish.category === category);
}
