// Whop webhook for account-free products (Brimful). We never trust the body: we take only the payment id from it
// and re-read that payment from the Whop API before changing anything, so a forged call can't unlock anything.
import { body, handler, ipOf, rateLimit, send } from "../_lib/http.js";
import { alertSale, sale } from "../_lib/sales.js";
import { getPayment, whopAccount } from "../_lib/whop.js";
import { applyWhopPayment } from "../_lib/orders.js";

const payIdOf = (data) => {
  for (const v of [data?.id, data?.payment_id, data?.payment?.id]) if (typeof v === "string" && /^pay_\w+$/.test(v)) return v;
  return null;
};

export default handler(["POST"], async (req, res) => {
  if (!rateLimit(`whophook:${ipOf(req)}`, 600, 3600_000)) return send(res, 429, { error: "slow down" });
  const event = await body(req);
  const type = String(event?.type ?? "");
  if (!/^(payment|refund)\./.test(type)) return send(res, 200, { ok: true, outcome: "ignored" });
  const id = payIdOf(event?.data);
  if (!id) return send(res, 200, { ok: true, outcome: "ignored" });
  const verified = await getPayment(id);
  if (!verified.ok || verified.data?.id !== id) return send(res, 502, { error: "verification failed" });
  if (verified.data.account_id && verified.data.account_id !== whopAccount())
    return send(res, 200, { ok: true, outcome: "ignored" });
  const outcome = await applyWhopPayment(id, verified);
  console.log(`[whop-hook] ${type} -> ${outcome}`);
  if (outcome === "retry") return send(res, 502, { error: "verification failed" });
  if (type === "payment.succeeded") {
    const row = await sale(verified.data);
    if (row && await alertSale(row) === "failed") return send(res, 502, { error: "alert retry" });
  }
  return send(res, 200, { ok: true, outcome });
});
