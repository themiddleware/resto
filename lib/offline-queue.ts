"use client";

import { createCustomerOrder } from "@/app/actions/orders";

export type QueuedOrder = {
  id: string;
  code: string;
  customerName?: string;
  notes?: string;
  items: { menuItemId: string; quantity: number }[];
  createdAt: string;
};

const STORAGE_KEY = "resto_offline_orders";
export const QUEUE_EVENT = "resto:queue";

export function readQueue(): QueuedOrder[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as QueuedOrder[]) : [];
  } catch {
    return [];
  }
}

function writeQueue(queue: QueuedOrder[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
  } catch {
    /* stockage indisponible (mode privé) : on ignore silencieusement */
  }
  window.dispatchEvent(
    new CustomEvent(QUEUE_EVENT, { detail: { pending: queue.length } })
  );
}

export function queueOrder(
  order: Omit<QueuedOrder, "id" | "createdAt">
): QueuedOrder {
  const queued: QueuedOrder = {
    ...order,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };
  writeQueue([...readQueue(), queued]);
  return queued;
}

/** Renvoie les commandes en attente dès que le réseau est de retour. */
export async function flushQueue(): Promise<number> {
  if (typeof navigator === "undefined" || !navigator.onLine) return 0;

  const queue = readQueue();
  if (queue.length === 0) return 0;

  const remaining: QueuedOrder[] = [];
  let sent = 0;

  for (const order of queue) {
    try {
      const result = await createCustomerOrder({
        code: order.code,
        customerName: order.customerName,
        notes: order.notes,
        items: order.items,
      });
      if (result.ok) sent += 1;
      else remaining.push(order);
    } catch {
      remaining.push(order);
    }
  }

  writeQueue(remaining);
  return sent;
}
