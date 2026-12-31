// Only consume server-to-server Whop responses. The storefront has no authority to grant access.
import { createHash } from 'node:crypto';
import { db, getSetting, deleteSetting } from './db.js';
import { listSales, readProduct, whopAccount } from './whop.js';
import { SITE, STORE_PRODUCTS } from './products.js';
import { sendAlert, telegramConfigured } from './notify.js';

const names = { brimful:'Brimful Plus', quoterevive:'QuoteRevive Founding Access',
  'zero-to-three':'Zero to Three', 'scope-shield':'Scope Shield', degmo:'Degmo' };
const known = new Map();
const marker = id => 'sale_' + createHash('sha256').update(id).digest('hex').slice(0,48);
async function identify(id) {
  if (id && id === STORE_PRODUCTS.brimful.whopProduct()) return 'brimful';
  if (id === 'prod_AOn93RN2TsMSs') return 'quoterevive';
  if (!/^prod_\w+$/.test(id || '')) return 'other';
  if (known.has(id)) return known.get(id);
  const result = await readProduct(id);
  if (!result.ok) return 'other';
  const title = String(result.data?.title || result.data?.name || '').toLowerCase().replace(/[^a-z0-9]/g,'');
  const key = Object.keys(names).find(k => title.includes(k.replaceAll('-',''))) ||
    (title.includes('0to3') ? 'zero-to-three' : 'other');
  known.set(id,key);
  return key;
}
export async function sale(p,labels = new Map()) {
  if (!p || p.account_id !== whopAccount() || !/^pay_\w+$/.test(p.id) ||
      !['paid','refunded'].includes(p.status)) return null;
  const created = Date.parse(p.paid_at || p.created_at);
  const total = p.total ?? p.amount_charged;
  const amount = Number(total?.amount ?? total);
  const currency = String(total?.currency || p.currency || '').toUpperCase();
  if (!Number.isFinite(created) || !Number.isFinite(amount) || amount <= 0 || !/^[A-Z]{3}$/.test(currency)) return null;
  if (!labels.has(p.product_id)) labels.set(p.product_id, await identify(p.product_id));
  const key = labels.get(p.product_id);
  const refunded = Number(p.refunded_amount?.amount ?? p.refunded_amount ?? 0);
  const status = refunded > 0 && refunded < amount ? 'partial refund' :
    p.refunded_at || p.status === 'refunded' || refunded >= amount ? 'refunded' : 'approved';
  return { id:p.id, reference:p.id, product:key, product_name:names[key] || 'Other Whop sale',
    method:'whop', status, created_at:new Date(created).toISOString(), currency, amount,
    amount_usd: currency==='USD' ? amount : null, amount_etb:currency==='ETB' ? amount : null };
}

// One private marker per payment across webhook retries, app confirmation and reconciliation.
export async function alertSale(row, chat) {
  if (!row || row.status !== 'approved' || !telegramConfigured() ||
      Date.parse(row.created_at) < Date.now()-3*86400000) return 'skip';
  chat ??= await getSetting('telegram');
  if (!/^\d+$/.test(String(chat?.chat_id))) return 'unlinked';
  const key = marker(row.id);
  const claim = await db('ops_settings?on_conflict=key', {method:'POST',body:{key,value:{sent_at:new Date().toISOString()}},prefer:'resolution=ignore-duplicates,return=representation'});
  if (claim.code === '23505') return 'duplicate';
  if (!claim.ok || !Array.isArray(claim.data)) return 'failed';
  if (!claim.data.length) return 'duplicate';
  const ok = await sendAlert('✅ Payment received · ' + row.product_name + '\n' +
    row.currency + ' ' + row.amount + ' · Whop\n' + SITE + '/admin',chat);
  if (!ok) { await deleteSetting(key); return 'failed'; }
  return 'sent';
}

export async function syncSales() {
  if (!process.env.WHOP_API_KEY) return {sales:[],sync:'unavailable'};
  const payments = new Map();
  let cursor, sync='ok';
  for (let i=0;i<5;i++) {
    const r = await listSales(cursor);
    if (!r.ok || !Array.isArray(r.data?.data)) { sync='unavailable'; break; }
    for (const p of r.data.data) if(p?.id) payments.set(p.id,p);
    if (!r.data.page_info?.has_next_page) break;
    cursor=r.data.page_info.end_cursor;
    if (!cursor || i===4) {sync='limited';break;}
  }
  const sales=[];
  const labels = new Map();
  for (const p of payments.values()) {
    const row=await sale(p,labels);
    if (row) sales.push(row);
  }
  const recent=sales.filter(x=>x.status==='approved' && Date.parse(x.created_at)>=Date.now()-3*86400000);
  let alerts='ok';
  if (recent.length && telegramConfigured()) {
    const chat=await getSetting('telegram');
    if (!chat?.chat_id) alerts='unlinked';
    else {
      // Skip previously sent Brimful in-app orders from before the shared ledger.
      const old=await db('store_orders?select=reference&method=eq.whop&notified_at=not.is.null&reviewed_by=eq.whop&reviewed_at=gte.'+new Date(Date.now()-4*86400000).toISOString());
      const previous=new Set((old.ok?old.data:[]).map(x=>x.reference));
      const markers = await db('ops_settings?select=key&key=like.sale_*&updated_at=gte.'+new Date(Date.now()-4*86400000).toISOString());
      const sent = new Set((markers.ok ? markers.data : []).map(x=>x.key));
      for (const row of recent) {
        if (sent.has(marker(row.id))) continue;
        if (previous.has(row.id)) continue;
        const outcome=await alertSale(row,chat).catch(()=>'failed');
        if (outcome==='failed') {alerts='failed';break;}
      }
    }
  }
  return {sales,sync,alerts};
}
