'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

type Row = { id: string; po_number: string; status: string; expected_at: string | null; warehouse_code: string; supplier_code: string; supplier_name: string; line_count: number; ordered_units: string; received_units: string };
type Option = { id: string; name?: string; code?: string; sku?: string; supplierCode?: string; baseUom?: string };
type OrderLine = { purchaseOrderLineId: string; productId: string; sku: string; productName: string; baseUom: string; orderedQuantity: string; receivedQuantity: string; outstandingQuantity: string };
type OrderDetail = { id: string; poNumber: string; status: string; warehouseId: string; warehouseCode: string; supplierName: string; lines: OrderLine[] };

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...init, headers: { 'content-type': 'application/json', ...init?.headers } });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || `Request failed (${response.status})`);
  return payload as T;
}

export function InboundWorkspace() {
  const [orders, setOrders] = useState<Row[]>([]);
  const [warehouses, setWarehouses] = useState<Option[]>([]);
  const [products, setProducts] = useState<Option[]>([]);
  const [suppliers, setSuppliers] = useState<Option[]>([]);
  const [detail, setDetail] = useState<OrderDetail | null>(null);
  const [locations, setLocations] = useState<Option[]>([]);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [poNumber, setPoNumber] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [productId, setProductId] = useState('');
  const [orderedQty, setOrderedQty] = useState('1');
  const [unitCost, setUnitCost] = useState('');
  const [selectedLineId, setSelectedLineId] = useState('');
  const [receiveQty, setReceiveQty] = useState('');
  const [locationId, setLocationId] = useState('');
  const [lotCode, setLotCode] = useState('');
  const [expiryDate, setExpiryDate] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [po, wh, pr, su] = await Promise.all([
        request<{ data: Row[] }>('/api/v1/inbound/purchase-orders'),
        request<{ data: Option[] }>('/api/v1/warehouses'),
        request<{ data: Option[] }>('/api/v1/products'),
        request<{ data: Option[] }>('/api/v1/suppliers'),
      ]);
      setOrders(po.data); setWarehouses(wh.data); setProducts(pr.data.filter((p) => p.id)); setSuppliers(su.data);
      if (!warehouseId && wh.data[0]) setWarehouseId(wh.data[0].id);
      if (!supplierId && su.data[0]) setSupplierId(su.data[0].id);
      if (!productId && pr.data[0]) setProductId(pr.data[0].id);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Unable to load inbound data.';
      if (message.toLowerCase().includes('api is disabled') || message.toLowerCase().includes('database_url is not configured') || message.toLowerCase().includes('wareflow_demo_tenant_id is not configured')) {
        setDemoMode(true); setError('');
        setOrders([{ id:'demo-1',po_number:'PO-DEMO-20481',status:'OPEN',expected_at:'2026-12-14',warehouse_code:'SYD-01',supplier_code:'PAC-01',supplier_name:'Pacific Imports',line_count:18,ordered_units:'1240',received_units:'0' },{ id:'demo-2',po_number:'PO-DEMO-20482',status:'PARTIALLY_RECEIVED',expected_at:'2026-12-14',warehouse_code:'MEL-01',supplier_code:'URB-01',supplier_name:'Urban Living Co',line_count:9,ordered_units:'680',received_units:'320' }]);
      } else { setError(message); }
    }
    finally { setLoading(false); }
  }, [warehouseId, supplierId, productId]);

  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    if (!detail?.warehouseId) { setLocations([]); return; }
    let active = true;
    void request<{ data: Option[] }>(`/api/v1/warehouses/${detail.warehouseId}/locations`)
      .then((result) => { if (active) { setLocations(result.data); if (result.data[0]) setLocationId(result.data[0].id); } })
      .catch((e) => { if (active) setError(e instanceof Error ? e.message : 'Unable to load locations.'); });
    return () => { active = false; };
  }, [detail?.warehouseId]);

  const metrics = useMemo(() => ({ total: orders.length, open: orders.filter((o) => ['OPEN','PARTIALLY_RECEIVED'].includes(o.status)).length, received: orders.filter((o) => o.status === 'RECEIVED').length }), [orders]);

  async function createOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const payload = { warehouseId, supplierId, poNumber: poNumber.trim(), lines: [{ productId, quantity: Number(orderedQty), ...(unitCost ? { unitCost: Number(unitCost) } : {}) }] };
      await request('/api/v1/inbound/purchase-orders', { method: 'POST', body: JSON.stringify(payload) });
      setPoNumber(''); setMessage('Purchase order created.'); await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to create purchase order.'); }
    finally { setBusy(false); }
  }

  async function openOrder(id: string) {
    setError(''); setMessage(''); setDetail(null);
    try { const result = await request<{ data: OrderDetail }>(`/api/v1/inbound/purchase-orders/${id}`); setDetail(result.data); const firstOutstanding = result.data.lines.find((line) => Number(line.outstandingQuantity) > 0); setSelectedLineId(firstOutstanding?.purchaseOrderLineId ?? ''); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to open purchase order.'); }
  }

  async function receive(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!detail) return;
    const line = detail.lines.find((item) => item.purchaseOrderLineId === selectedLineId && Number(item.outstandingQuantity) > 0);
    if (!line) { setError('There are no outstanding quantities on this purchase order.'); return; }
    setBusy(true); setError(''); setMessage('');
    try {
      const body = { idempotencyKey: `wf-recv-${crypto.randomUUID()}`, lines: [{ purchaseOrderLineId: line.purchaseOrderLineId, quantity: Number(receiveQty), locationId, ...(lotCode.trim() ? { lotCode: lotCode.trim() } : {}), ...(expiryDate ? { expiryDate } : {}) }] };
      const result = await request<{ receipt?: { receipt_number?: string }; duplicate?: boolean }>(`/api/v1/inbound/purchase-orders/${detail.id}/receive`, { method: 'POST', body: JSON.stringify(body) });
      setMessage(result.duplicate ? 'Receipt was already processed.' : `Receipt posted${result.receipt?.receipt_number ? `: ${result.receipt.receipt_number}` : '.'}`);
      setReceiveQty(''); setLotCode(''); setExpiryDate(''); await openOrder(detail.id); await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Receiving failed.'); }
    finally { setBusy(false); }
  }

  return <main className="content">
    <div className="page-head"><div><div className="eyebrow">WAREFLOW MODULE</div><h1 className="heading">Inbound operations</h1><p className="sub">Create purchase orders, receive stock and post inventory movements.</p></div><span className="demo-pill">DATABASE WORKFLOW</span></div>
    <section className="grid metric-grid">
      {[['Purchase orders',metrics.total,'Orders in this tenant'],['Open orders',metrics.open,'Awaiting receipt'],['Received',metrics.received,'Fully received']].map(([label,value,note]) => <article className="card metric-card" key={String(label)}><div className="muted">{label}</div><div className="metric">{value}</div><div className="muted">{note}</div></article>)}
    </section>
    {error && <div className="notice" role="alert"><strong>Problem:</strong> {error}</div>}
    {message && <div className="notice" role="status"><strong>Success:</strong> {message}</div>}
    {!demoMode && <section className="section card" style={{ padding: 20 }}>
      <div className="table-toolbar"><div><h2>Create purchase order</h2><p className="muted">One product line per quick-create. Additional lines can be added in a later iteration.</p></div></div>
      <form onSubmit={createOrder} className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 12 }}>
        <label>PO number<input required value={poNumber} onChange={(e) => setPoNumber(e.target.value)} placeholder="PO-10001" /></label>
        <label>Warehouse<select required value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)}>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.code} — {w.name}</option>)}</select></label>
        <label>Supplier<select required value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        <label>Product<select required value={productId} onChange={(e) => setProductId(e.target.value)}>{products.map((p) => <option key={p.id} value={p.id}>{p.sku} — {p.name}</option>)}</select></label>
        <label>Quantity<input required type="number" min="0.0001" step="0.0001" value={orderedQty} onChange={(e) => setOrderedQty(e.target.value)} /></label>
        <label>Unit cost (optional)<input type="number" min="0" step="0.0001" value={unitCost} onChange={(e) => setUnitCost(e.target.value)} /></label>
        <div style={{ alignSelf: 'end' }}><button className="primary-button" type="submit" disabled={busy || !warehouses.length || !suppliers.length || !products.length}>{busy ? 'Saving…' : 'Create purchase order'}</button></div>
      </form>
      {(!warehouses.length || !suppliers.length || !products.length) && !loading && <p className="muted">Create active warehouse, supplier and product master records before creating a purchase order.</p>}
    </section>}
    <section className="section card table-card">
      <div className="table-toolbar"><div><h2>Purchase order register</h2><p className="muted">{demoMode ? 'Illustrative sample records · read-only preview.' : 'Live records returned by the configured tenant database.'}</p></div><button type="button" onClick={() => void load()} disabled={loading}>Refresh</button></div>
      <div className="table-wrap"><table><thead><tr>{['PO number','Supplier','Warehouse','Expected','Lines','Ordered','Received','Status','Action'].map((x) => <th key={x}>{x}</th>)}</tr></thead><tbody>
        {loading ? <tr><td colSpan={9}>Loading purchase orders…</td></tr> : orders.length ? orders.map((o) => <tr key={o.id}><td>{o.po_number}</td><td>{o.supplier_name}</td><td>{o.warehouse_code}</td><td>{o.expected_at ? new Date(o.expected_at).toLocaleDateString() : '—'}</td><td>{o.line_count}</td><td>{o.ordered_units}</td><td>{o.received_units}</td><td>{o.status.replaceAll('_',' ')}</td><td>{demoMode ? 'Preview only' : <button type="button" onClick={() => void openOrder(o.id)}>Open / receive</button>}</td></tr>) : <tr><td colSpan={9}>No purchase orders found.</td></tr>}
      </tbody></table></div>
    </section>
    {detail && !demoMode && <section className="section card" style={{ padding: 20 }}>
      <div className="table-toolbar"><div><h2>{detail.poNumber} · {detail.supplierName}</h2><p className="muted">{detail.warehouseCode} · {detail.status.replaceAll('_',' ')}</p></div><button type="button" onClick={() => setDetail(null)}>Close</button></div>
      <div className="table-wrap"><table><thead><tr><th>SKU</th><th>Product</th><th>Ordered</th><th>Received</th><th>Outstanding</th></tr></thead><tbody>{detail.lines.map((line) => <tr key={line.purchaseOrderLineId}><td>{line.sku}</td><td>{line.productName}</td><td>{line.orderedQuantity} {line.baseUom}</td><td>{line.receivedQuantity}</td><td>{line.outstandingQuantity}</td></tr>)}</tbody></table></div>
      <form onSubmit={receive} className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 12, marginTop: 18 }}>
        <label>Purchase order line<select required value={selectedLineId} onChange={(e) => setSelectedLineId(e.target.value)}>{detail.lines.filter((line) => Number(line.outstandingQuantity) > 0).map((line) => <option key={line.purchaseOrderLineId} value={line.purchaseOrderLineId}>{line.sku} · {line.productName} · outstanding {line.outstandingQuantity}</option>)}</select></label>
        <label>Receive quantity<input required type="number" min="0.0001" step="0.0001" value={receiveQty} onChange={(e) => setReceiveQty(e.target.value)} placeholder="Quantity" /></label>
        <label>Destination location<select required value={locationId} onChange={(e) => setLocationId(e.target.value)}>{locations.map((l) => <option key={l.id} value={l.id}>{l.code}</option>)}</select></label>
        <label>Lot code (optional)<input value={lotCode} onChange={(e) => setLotCode(e.target.value)} /></label>
        <label>Expiry date (optional)<input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} /></label>
        <div style={{ alignSelf: 'end' }}><button className="primary-button" type="submit" disabled={busy || !locations.length || !selectedLineId || detail.status === 'RECEIVED' || detail.status === 'CANCELLED'}>{busy ? 'Posting…' : 'Post receipt'}</button></div>
      </form>
      {!locations.length && <p className="muted">No active locations found for this warehouse. Configure locations before receiving stock.</p>}
    </section>}
    <div className="notice"><strong>{demoMode ? 'Read-only public demo:' : 'Demo safety:'}</strong> {demoMode ? 'The database API is disabled or not configured. These sample purchase orders are illustrative and cannot be changed.' : 'This page reads and writes only when the server API is deliberately enabled and a dedicated demo database is configured. Keep API writes disabled on the public Vercel deployment until database and access protections are reviewed.'}</div>
    <div className="footer">WAREFLOW · Inbound workflow · Database-backed when configured</div>
  </main>;
}
