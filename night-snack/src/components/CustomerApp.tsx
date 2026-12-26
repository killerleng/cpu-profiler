"use client";

import { useEffect, useMemo, useState } from "react";
import { CATEGORIES, DISHES, QUICK_NOTES, SPICY_LEVELS, dishesInCategory, getDish, type Dish } from "@/lib/menu";
import { ACTIVE_STATUSES, RATING_TAGS, STATUS_COPY, type Order, type OrderStatus } from "@/lib/types";

type CartLine = {
  key: string;
  id: string;
  qty: number;
  spicy: string;
  note: string;
};

const STEPS: { status: OrderStatus; label: string }[] = [
  { status: "placed", label: "已下单，等 QCC 接单" },
  { status: "accepted", label: "QCC 正在采购" },
  { status: "delivering", label: "回西安，派送中" },
  { status: "delivered", label: "已送到，等你确认" },
  { status: "confirmed", label: "已确认收到" },
  { status: "rated", label: "评价完成" },
];

function greeting() {
  const hour = new Date().getHours();
  if (hour < 5 || hour >= 22) return "夜深了，吃点热乎的";
  if (hour < 11) return "早呀，先垫一口";
  if (hour < 17) return "下午饿了，先垫一口";
  return "晚上想吃什么";
}

function money(order: Order) {
  return order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

async function readJson(response: Response) {
  const data = (await response.json()) as { error?: string; order?: Order; orders?: Order[] };
  if (!response.ok) throw new Error(data.error || "请求失败");
  return data;
}

export function CustomerApp() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [view, setView] = useState<"menu" | "track" | "history">("menu");
  const [category, setCategory] = useState<string>("人气必点");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [picked, setPicked] = useState<Dish | null>(null);
  const [spicy, setSpicy] = useState("微辣");
  const [note, setNote] = useState("");
  const [sheet, setSheet] = useState<"cart" | "checkout" | null>(null);
  const [customerName, setCustomerName] = useState("亲爱的");
  const [remark, setRemark] = useState("");
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState(false);
  const [rating, setRating] = useState(5);
  const [tags, setTags] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [watchingId, setWatchingId] = useState<string | null>(null);

  const active = orders.find((order) => ACTIVE_STATUSES.includes(order.status)) ?? null;
  const current = orders.find((order) => order.id === watchingId) ?? active;

  const showToast = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(""), 1800);
  };

  const refresh = async () => {
    const data = await readJson(await fetch("/api/orders", { cache: "no-store" }));
    setOrders(data.orders ?? []);
    return data.orders ?? [];
  };

  useEffect(() => {
    refresh()
      .then((list) => {
        const live = list.find((order) => ACTIVE_STATUSES.includes(order.status) || order.status === "rated");
        if (live && live.status !== "rated") {
          setWatchingId(live.id);
          setView("track");
        } else if (live?.status === "rated" && Date.now() - new Date(live.ratedAt ?? live.updatedAt).getTime() < 30 * 60 * 1000) {
          setWatchingId(live.id);
          setView("track");
        }
      })
      .catch((error: unknown) => showToast(error instanceof Error ? error.message : "加载失败"));
  }, []);

  useEffect(() => {
    if (view !== "track") return;
    const timer = window.setInterval(() => {
      refresh().catch(() => undefined);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [view]);

  const visibleDishes = useMemo(() => {
    const keyword = query.trim();
    if (keyword) {
      return DISHES.filter((dish) => dish.name.includes(keyword) || dish.desc.includes(keyword));
    }
    return dishesInCategory(category);
  }, [category, query]);

  const cartCount = cart.reduce((sum, line) => sum + line.qty, 0);
  const cartTotal = cart.reduce((sum, line) => {
    const dish = getDish(line.id);
    return sum + (dish?.price ?? 0) * line.qty;
  }, 0);

  const openDish = (dish: Dish) => {
    setPicked(dish);
    setSpicy(dish.spicy ? "微辣" : "不辣");
    setNote("");
  };

  const addPicked = () => {
    if (!picked) return;
    const cleanNote = note.trim();
    const key = `${picked.id}|${spicy}|${cleanNote}`;
    setCart((prev) => {
      const found = prev.find((line) => line.key === key);
      if (found) return prev.map((line) => (line.key === key ? { ...line, qty: Math.min(20, line.qty + 1) } : line));
      return [...prev, { key, id: picked.id, qty: 1, spicy, note: cleanNote }];
    });
    setPicked(null);
    showToast(`已加入 ${picked.name}`);
  };

  const changeQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((line) => (line.key === key ? { ...line, qty: line.qty + delta } : line))
        .filter((line) => line.qty > 0),
    );
  };

  const placeOrder = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const data = await readJson(
        await fetch("/api/orders", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            customerName,
            remark,
            riderName: "QCC",
            items: cart.map((line) => ({ id: line.id, qty: line.qty, spicy: line.spicy, note: line.note })),
          }),
        }),
      );
      setCart([]);
      setSheet(null);
      setRemark("");
      if (data.order) {
        setWatchingId(data.order.id);
        setOrders((prev) => [data.order!, ...prev.filter((order) => order.id !== data.order!.id)]);
        setView("track");
      }
      showToast("下单成功，已通知 QCC");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "下单失败");
    } finally {
      setBusy(false);
    }
  };

  const act = async (path: string, body?: unknown) => {
    if (!current || busy) return;
    setBusy(true);
    try {
      const data = await readJson(
        await fetch(path, {
          method: "POST",
          headers: body ? { "content-type": "application/json" } : undefined,
          body: body ? JSON.stringify(body) : undefined,
        }),
      );
      if (data.order) {
        setOrders((prev) => prev.map((order) => (order.id === data.order!.id ? data.order! : order)));
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : "操作失败");
    } finally {
      setBusy(false);
    }
  };

  const stepIndex = current ? STEPS.findIndex((step) => step.status === current.status) : -1;

  return (
    <main className={`app ${view === "menu" && cartCount > 0 ? "has-cart" : ""}`}>
      {toast ? <div className="toast">{toast}</div> : null}

      {view === "menu" ? (
        <>
          <header className="hero">
            <div className="hero-row">
              <div className="eyebrow">家庭夜宵专送 · 骑手 QCC</div>
              <a className="rider-link" href="/rider">骑手</a>
            </div>
            <h1>{greeting()}</h1>
            <p>路边摊和小吃都在这儿。点好后选骑手，QCC 去买，回西安就是派送中。</p>
          </header>
          {active ? (
            <button className="card full" onClick={() => { setWatchingId(active.id); setView("track"); }}>
              有一单正在进行：{STATUS_COPY[active.status].title}，点这里查看
            </button>
          ) : null}
          <input
            className="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜烤串、小面、奶茶…"
          />
          <div className="chips-wrap">
            <div className="chips">
              {CATEGORIES.map((item) => (
                <button
                  key={item}
                  className={`chip ${category === item && !query ? "on" : ""}`}
                  onClick={() => { setCategory(item); setQuery(""); }}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <button className="text-btn" style={{ marginBottom: 12 }} onClick={() => setView("history")}>查看历史订单</button>
          {visibleDishes.length === 0 ? <div className="empty">没有找到这道菜，换个词试试</div> : null}
          {visibleDishes.map((dish) => (
            <article className="dish" key={dish.id}>
              <div className="emoji">{dish.emoji}</div>
              <div>
                <h3>{dish.name}</h3>
                <p>{dish.desc}</p>
                <div className="price">参考 ¥{dish.price} · 不用付款</div>
              </div>
              <button className="add" onClick={() => openDish(dish)} aria-label={`加入 ${dish.name}`}>+</button>
            </article>
          ))}
          {cartCount > 0 ? (
            <div className="cartbar">
              <div>
                <strong>{cartCount} 份 · 参考 ¥{cartTotal}</strong>
                <small>家庭专送，不用付款</small>
              </div>
              <button className="primary" onClick={() => setSheet("cart")}>去下单</button>
            </div>
          ) : null}
        </>
      ) : null}

      {view === "history" ? (
        <>
          <div className="topbar">
            <button className="text-btn" onClick={() => setView(active ? "track" : "menu")}>返回</button>
            <strong>历史订单</strong>
            <span />
          </div>
          <div className="history">
            {orders.length === 0 ? <div className="empty">还没有点过夜宵</div> : null}
            {orders.map((order) => (
              <button
                key={order.id}
                onClick={() => { setWatchingId(order.id); setView("track"); }}
              >
                <div>{STATUS_COPY[order.status].title} · {order.items.map((item) => item.name).join("、")}</div>
                <small className="muted">{new Date(order.createdAt).toLocaleString("zh-CN")}</small>
              </button>
            ))}
          </div>
        </>
      ) : null}

      {view === "track" && current ? (
        <>
          <div className="topbar">
            <button className="text-btn" onClick={() => setView("menu")}>再看看菜单</button>
            <strong>订单进度</strong>
            <button className="text-btn" onClick={() => setView("history")}>历史</button>
          </div>
          <section className="card">
            <div className="badge">{STATUS_COPY[current.status].title}</div>
            <h2 style={{ margin: "10px 0 6px" }}>{STATUS_COPY[current.status].customer}</h2>
            <p className="muted">送到家。本单不用付款。</p>
            {current.nudgeCount > 0 ? <div className="nudge">已催过 {current.nudgeCount} 次</div> : null}
          </section>
          <section className="card rider-card">
            <div className="avatar">QCC</div>
            <div>
              <strong>骑手 QCC</strong>
              <p className="muted">专属家庭骑手 · 买好就往回赶</p>
            </div>
          </section>
          <section className="card timeline">
            {STEPS.map((step, index) => {
              const cancelled = current.status === "cancelled";
              const cls = cancelled ? "" : index < stepIndex ? "done" : index === stepIndex ? "now" : "";
              return (
                <div className={`step ${cls}`} key={step.status}>
                  <span className="dot" />
                  <span>{step.label}</span>
                </div>
              );
            })}
          </section>
          <section className="card">
            <strong>这单想吃</strong>
            {current.items.map((item, index) => (
              <div className="item-line" key={`${item.id}-${index}`}>
                <div>
                  <div>{item.emoji} {item.name} × {item.qty}</div>
                  <small className="muted">{item.spicy}{item.note ? ` · ${item.note}` : ""}</small>
                </div>
                <span>¥{item.price * item.qty}</span>
              </div>
            ))}
            {current.remark ? <p className="muted">整单备注：{current.remark}</p> : null}
            {current.riderNote ? <p className="nudge">骑手说明：{current.riderNote}</p> : null}
            <p className="muted">参考合计 ¥{money(current)}</p>
          </section>

          {current.status === "confirmed" || current.status === "rated" ? (
            <section className="card">
              <strong>{current.status === "rated" ? "已评价" : "给 QCC 这一单打分"}</strong>
              {current.status === "rated" ? (
                <p className="muted" style={{ marginTop: 8 }}>
                  {current.rating} 星
                  {current.ratingTags.length ? ` · ${current.ratingTags.join("、")}` : ""}
                  {current.ratingComment ? ` · ${current.ratingComment}` : ""}
                </p>
              ) : (
                <>
                  <div className="stars" style={{ margin: "12px 0" }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button key={star} className={rating >= star ? "on" : ""} onClick={() => setRating(star)} aria-label={`${star} 星`}>
                        ★
                      </button>
                    ))}
                  </div>
                  <div className="pills">
                    {RATING_TAGS.map((tag) => (
                      <button
                        key={tag}
                        className={`pill ${tags.includes(tag) ? "on" : ""}`}
                        onClick={() => setTags((prev) => (prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]))}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                  <div className="field">
                    <label>想对骑手说</label>
                    <textarea value={comment} onChange={(event) => setComment(event.target.value)} maxLength={80} placeholder="比如：烤茄子很好吃" />
                  </div>
                  <button
                    className="primary full"
                    disabled={busy}
                    onClick={() => act(`/api/orders/${current.id}/rate`, { rating, tags, comment })}
                  >
                    提交评价
                  </button>
                </>
              )}
            </section>
          ) : null}

          <div className="actions">
            {current.status === "delivered" ? (
              <button className="primary full" disabled={busy} onClick={() => act(`/api/orders/${current.id}/confirm`)}>
                确认送到
              </button>
            ) : null}
            {["placed", "accepted", "delivering"].includes(current.status) ? (
              <button className="ghost full" disabled={busy} onClick={() => act(`/api/orders/${current.id}/nudge`)}>
                催一下骑手
              </button>
            ) : null}
            {current.status === "placed" ? (
              <button className="danger full" disabled={busy} onClick={() => act(`/api/orders/${current.id}/cancel`)}>
                取消这单
              </button>
            ) : null}
            {current.status === "rated" || current.status === "cancelled" ? (
              <button className="primary full" onClick={() => { setView("menu"); setWatchingId(null); }}>
                再点一单
              </button>
            ) : null}
          </div>
        </>
      ) : null}

      {view === "track" && !current ? (
        <div className="empty">
          还没有进行中的订单
          <div className="actions"><button className="primary" onClick={() => setView("menu")}>去点餐</button></div>
        </div>
      ) : null}

      {picked ? (
        <div className="sheet-mask" onClick={() => setPicked(null)}>
          <div className="sheet" onClick={(event) => event.stopPropagation()}>
            <h2>{picked.emoji} {picked.name}</h2>
            <p className="muted">{picked.desc}</p>
            {picked.spicy ? (
              <div className="field">
                <label>辣度</label>
                <div className="pills">
                  {SPICY_LEVELS.map((level) => (
                    <button key={level} className={`pill ${spicy === level ? "on" : ""}`} onClick={() => setSpicy(level)}>{level}</button>
                  ))}
                </div>
              </div>
            ) : null}
            <div className="field">
              <label>口味备注</label>
              <div className="pills">
                {QUICK_NOTES.map((item) => (
                  <button
                    key={item}
                    className={`pill ${note.includes(item) ? "on" : ""}`}
                    onClick={() => setNote((prev) => (prev.includes(item) ? prev.replace(item, "").replace(/，+/g, "，").replace(/^，|，$/g, "") : [prev, item].filter(Boolean).join("，")))}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <input style={{ marginTop: 8 }} value={note} onChange={(event) => setNote(event.target.value)} maxLength={40} placeholder="也可以自己写，比如少冰" />
            </div>
            <button className="primary full" onClick={addPicked}>加入购物车</button>
          </div>
        </div>
      ) : null}

      {sheet ? (
        <div className="sheet-mask" onClick={() => setSheet(null)}>
          <div className="sheet" onClick={(event) => event.stopPropagation()}>
            {sheet === "cart" ? (
              <>
                <h2>已选夜宵</h2>
                {cart.map((line) => {
                  const dish = getDish(line.id);
                  if (!dish) return null;
                  return (
                    <div className="item-line" key={line.key}>
                      <div>
                        <div>{dish.emoji} {dish.name}</div>
                        <small className="muted">{line.spicy}{line.note ? ` · ${line.note}` : ""}</small>
                      </div>
                      <div className="stepper">
                        <button onClick={() => changeQty(line.key, -1)}>-</button>
                        <span>{line.qty}</span>
                        <button onClick={() => changeQty(line.key, 1)}>+</button>
                      </div>
                    </div>
                  );
                })}
                <div className="actions">
                  <button className="primary full" disabled={cart.length === 0} onClick={() => setSheet("checkout")}>选好了，去选骑手</button>
                  <button className="ghost full" onClick={() => setSheet(null)}>继续加菜</button>
                </div>
              </>
            ) : (
              <>
                <h2>确认下单</h2>
                <p className="muted">送到家门口。今晚只有一位骑手。</p>
                <div className="card rider-card" style={{ marginTop: 12 }}>
                  <div className="avatar">QCC</div>
                  <div>
                    <strong>骑手 QCC</strong>
                    <p className="muted">已选中，买好后回西安派送</p>
                  </div>
                  <span className="badge">已选</span>
                </div>
                <div className="field">
                  <label>怎么称呼你</label>
                  <input value={customerName} onChange={(event) => setCustomerName(event.target.value)} maxLength={12} />
                </div>
                <div className="field">
                  <label>给骑手的整单备注</label>
                  <textarea value={remark} onChange={(event) => setRemark(event.target.value)} maxLength={120} placeholder="比如：多拿双筷子，到了敲门轻一点" />
                </div>
                <p className="muted">共 {cartCount} 份，参考 ¥{cartTotal}，不用付款。</p>
                <div className="actions">
                  <button className="primary full" disabled={busy || cart.length === 0} onClick={placeOrder}>
                    {busy ? "正在下单…" : "确认下单，交给 QCC"}
                  </button>
                  <button className="ghost full" onClick={() => setSheet("cart")}>返回改菜</button>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </main>
  );
}
