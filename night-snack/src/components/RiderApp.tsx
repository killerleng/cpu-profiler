"use client";

import { useEffect, useMemo, useState } from "react";
import { STATUS_COPY, type Order } from "@/lib/types";

async function readJson(response: Response) {
  const data = (await response.json()) as { error?: string; order?: Order; orders?: Order[] };
  if (!response.ok) throw new Error(data.error || "请求失败");
  return data;
}

function isFreshNudge(order: Order) {
  if (!order.lastNudgedAt) return false;
  return Date.now() - new Date(order.lastNudgedAt).getTime() < 10 * 60 * 1000;
}

export function RiderApp() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState(false);

  const showToast = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(""), 1800);
  };

  const refresh = async () => {
    const data = await readJson(await fetch("/api/rider/orders", { cache: "no-store" }));
    setOrders(data.orders ?? []);
  };

  useEffect(() => {
    refresh().catch((error: unknown) => showToast(error instanceof Error ? error.message : "加载失败"));
    const timer = window.setInterval(() => {
      refresh().catch(() => undefined);
    }, 2500);
    return () => window.clearInterval(timer);
  }, []);

  const current = orders.find((order) => order.id === openId) ?? null;
  const pending = useMemo(() => orders.filter((order) => order.status === "placed"), [orders]);
  const working = useMemo(
    () => orders.filter((order) => ["accepted", "delivering", "delivered", "confirmed"].includes(order.status)),
    [orders],
  );

  useEffect(() => {
    if (current) setNote(current.riderNote);
  }, [current?.id, current?.riderNote]);

  const act = async (path: string, body?: unknown) => {
    if (busy) return;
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
        setOpenId(data.order.id);
      }
      await refresh();
    } catch (error) {
      showToast(error instanceof Error ? error.message : "操作失败");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="app">
      {toast ? <div className="toast">{toast}</div> : null}
      <header className="hero">
        <div className="hero-row">
          <div className="eyebrow">骑手工作台</div>
          <a className="rider-link" href="/">点餐页</a>
        </div>
        <h1>QCC，有单就出发</h1>
        <p>先看她想吃什么，买齐后点「回西安」，到家再点送餐已完成。</p>
      </header>

      {!current ? (
        <>
          <section>
            <div className="topbar"><strong>待接单 {pending.length}</strong></div>
            {pending.length === 0 ? <div className="card muted">暂时没有新单，手机开着就行。</div> : null}
            {pending.map((order) => (
              <button key={order.id} className="card full" style={{ textAlign: "left", color: "inherit" }} onClick={() => setOpenId(order.id)}>
                <div className="badge hot">新单</div>
                <h3 style={{ margin: "8px 0 4px" }}>{order.customerName} 想吃夜宵</h3>
                <p className="muted">{order.items.map((item) => `${item.name}×${item.qty}`).join("、")}</p>
                {isFreshNudge(order) ? <div className="nudge">她催了一下，已经等了 {order.nudgeCount} 次</div> : null}
              </button>
            ))}
          </section>
          <section>
            <div className="topbar"><strong>进行中 {working.length}</strong></div>
            {working.map((order) => (
              <button key={order.id} className="card full" style={{ textAlign: "left", color: "inherit" }} onClick={() => setOpenId(order.id)}>
                <div className="badge">{STATUS_COPY[order.status].title}</div>
                <h3 style={{ margin: "8px 0 4px" }}>{order.customerName}</h3>
                <p className="muted">{STATUS_COPY[order.status].rider}</p>
              </button>
            ))}
          </section>
          {orders.filter((order) => order.status === "rated").map((order) => (
            <section className="card" key={order.id}>
              <div className="badge">刚完成</div>
              <p>{order.customerName} 给了 {order.rating} 星{order.ratingComment ? `：${order.ratingComment}` : ""}</p>
            </section>
          ))}
        </>
      ) : (
        <>
          <div className="topbar">
            <button className="text-btn" onClick={() => setOpenId(null)}>返回列表</button>
            <strong>{STATUS_COPY[current.status].title}</strong>
            <span />
          </div>
          <section className="card">
            <h2 style={{ marginTop: 0 }}>{current.customerName} 的采购单</h2>
            <p className="muted">{STATUS_COPY[current.status].rider}</p>
            {isFreshNudge(current) ? <div className="nudge">顾客催单 {current.nudgeCount} 次，尽快回她</div> : null}
          </section>
          <section className="card">
            <strong>照着买</strong>
            {current.items.map((item, index) => (
              <div className="shop-item" key={`${item.id}-${index}`}>
                <div className="emoji" style={{ width: 36, height: 36, fontSize: 18 }}>{item.emoji}</div>
                <div>
                  <div>{item.name}</div>
                  <small className="muted">{item.spicy}{item.note ? ` · ${item.note}` : ""}</small>
                </div>
                <strong>× {item.qty}</strong>
              </div>
            ))}
            {current.remark ? <p className="nudge">整单备注：{current.remark}</p> : null}
          </section>
          {current.status === "accepted" || current.status === "delivering" ? (
            <section className="card">
              <div className="field" style={{ marginTop: 0 }}>
                <label>买的时候要告诉她的话，比如某样卖完了</label>
                <textarea value={note} onChange={(event) => setNote(event.target.value)} maxLength={80} />
              </div>
              <button className="ghost full" disabled={busy} onClick={() => act(`/api/rider/orders/${current.id}/note`, { riderNote: note })}>
                保存说明
              </button>
            </section>
          ) : null}
          <div className="actions">
            {current.status === "placed" ? (
              <button className="primary full" disabled={busy} onClick={() => act(`/api/rider/orders/${current.id}/accept`)}>
                接单，按清单去买
              </button>
            ) : null}
            {current.status === "accepted" ? (
              <button className="primary full" disabled={busy} onClick={() => act(`/api/rider/orders/${current.id}/deliver`, { riderNote: note })}>
                回西安，开始派送
              </button>
            ) : null}
            {current.status === "delivering" ? (
              <button className="primary full" disabled={busy} onClick={() => act(`/api/rider/orders/${current.id}/arrive`)}>
                送餐已完成
              </button>
            ) : null}
            {current.status === "delivered" ? <div className="card muted">已通知她确认送到，等她点确认。</div> : null}
            {current.status === "confirmed" ? <div className="card muted">她已确认收到，等她评价这一单。</div> : null}
          </div>
        </>
      )}
    </main>
  );
}
