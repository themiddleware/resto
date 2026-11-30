export type ActionState = {
  ok?: boolean;
  error?: string;
  message?: string;
};

export const initialState: ActionState = {};

/** Résultat standard des server actions CRUD. */
export type ActionResult = { ok: boolean; error?: string };
export type OrderResult = ActionResult & { orderId?: string };
export type PublishResult = ActionResult & { published?: boolean };
export type CodeResult = ActionResult & { code?: string };
