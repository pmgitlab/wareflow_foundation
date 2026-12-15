'use client';

import { useEffect, useMemo, useState } from 'react';

type Stage = 'planned' | 'received' | 'putaway' | 'allocated' | 'picked' | 'packed' | 'dispatched';
type LedgerEntry = { id: string; at: string; ref: string; event: string; qty: number; detail: string };
type FlowState = { stage: Stage; poQty: number; orderQty: number; staged: number; onHand: number; reserved: number; ledger: LedgerEntry[]; orderRef: string };
const STORAGE_KEY = 'wareflow-e2e-order-flow-v1';
const initial: FlowState = { stage: 'planned', poQty: 50, orderQty: 12, staged: 0, onHand: 80, reserved: 0, ledger: [{ id: 'seed', at: 'Demo opening balance', ref: 'OPENING', event: 'Opening stock', qty: 80, detail: 'SKU-TSHIRT-BLK-M · Sydney DC · A-01-01' }], orderRef: 'SO-78145' };
const steps: { key: Stage; title: string; detail: string }[] = [
  { key: 'planned', title: 'Purchase order', detail: 'PO-20483 · Supplier delivery scheduled' },
  { key: 'received', title: 'Receive goods', detail: 'Confirm delivered quantity into inbound staging' },
  { key: 'putaway', title: 'Putaway', detail: 'Move received stock into storage location A-01-01' },
  { key: 'allocated', title: 'Allocate sales order', detail: 'Reserve stock for customer order SO-78145' },
  { key: 'picked', title: 'Picking', detail: 'Confirm picked quantity against the order' },
  { key: 'packed', title: 'Packing', detail: 'Verify packed quantity and close the carton' },
  { key: 'dispatched', title: 'Dispatch', detail: 'Confirm shipment and issue stock from inventory' },
];
const order: Stage[] = ['planned', 'received', 'putaway', 'allocated', 'picked', 'packed', 'dispatched'];
function stamp() { return new Date().toLocaleString('en-AU', { dateStyle: 'medium', timeStyle: 'short' }); }
export function EndToEndFlow() {
  const [state, setState] = useState<FlowState>(initial);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => { try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) setState({ ...initial, ...JSON.parse(raw) as FlowState }); } catch { /* use seed data */ } setReady(true); }, []);
  useEffect(() => { if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }, [ready, state]);
  const available = state.onHand - state.reserved;
  const currentIndex = order.indexOf(state.stage);
  const next = steps[Math.min(currentIndex + 1, steps.length - 1)];
  const canAdvance = useMemo(() => {
    if (state.stage === 'planned') return state.poQty > 0;
    if (state.stage === 'received') return state.staged > 0;
    if (state.stage === 'putaway') return available >= state.orderQty;
    if (state.stage === 'allocated') return state.reserved >= state.orderQty;
    if (state.stage === 'picked') return true;
    if (state.stage === 'packed') return true;
    return false;
  }, [state, available]);
  function advance() {
    const now = stamp();
    const add = (event: string, qty: number, detail: string) => ({ id: `${Date.now()}-${Math.random()}`, at: now, ref: state.stage === 'planned' || state.stage === 'received' ? 'PO-20483' : state.orderRef, event, qty, detail });
    setState(prev => {
      const updated = { ...prev, ledger: [...prev.ledger] };
      switch (prev.stage) {
        case 'planned': updated.staged += prev.poQty; updated.stage = 'received'; updated.ledger.unshift(add('Goods received to staging', prev.poQty, 'Supplier: Southern Cross Apparel · Dock IN-02')); break;
        case 'received': updated.onHand += prev.staged; updated.ledger.unshift(add('Putaway to storage', prev.staged, 'STAGING → Sydney DC / A-01-01')); updated.staged = 0; updated.stage = 'putaway'; break;
        case 'putaway': if (available < prev.orderQty) return prev; updated.reserved += prev.orderQty; updated.stage = 'allocated'; updated.ledger.unshift(add('Stock reserved', prev.orderQty, 'Allocated from Sydney DC / A-01-01')); break;
        case 'allocated': updated.stage = 'picked'; updated.ledger.unshift(add('Pick confirmed', prev.orderQty, 'Picker: Demo operator · Pick face A-01-01')); break;
        case 'picked': updated.stage = 'packed'; updated.ledger.unshift(add('Carton packed and verified', prev.orderQty, 'Carton CTN-00091 · 2.4 kg')); break;
        case 'packed': updated.onHand -= prev.orderQty; updated.reserved -= prev.orderQty; updated.stage = 'dispatched'; updated.ledger.unshift(add('Shipment dispatched / stock issued', prev.orderQty, 'Carrier: Demo Express · Tracking DEMO78145')); break;
        default: return prev;
      }
      return updated;
    });
    setNotice(`${next.title} completed. Inventory and workflow ledger updated.`);
  }
  function reset() { setState(initial); localStorage.removeItem(STORAGE_KEY); setNotice('End-to-end scenario reset to its opening stock and purchase order.'); }
  const action = ['Receive 50 units', 'Confirm putaway', 'Allocate 12 units', 'Confirm pick', 'Verify packing', 'Confirm dispatch'][currentIndex];
  return <main className="content">
    <div className="page-head"><div><div className="eyebrow">WAREFLOW · PHASE 8 OPERATIONAL FLOW</div><h1 className="heading">End-to-end order lifecycle</h1><p className="sub">One connected scenario from supplier receipt through customer dispatch. Actions update stock, reservations and the movement ledger.</p></div><span className="demo-pill">LOGIN-FREE DEMO</span></div>
    <section className="grid metric-grid">
      <article className="card metric-card"><div className="muted">On-hand stock</div><div className="metric">{state.onHand}</div><div className="muted">SKU-TSHIRT-BLK-M</div></article>
      <article className="card metric-card"><div className="muted">Reserved</div><div className="metric">{state.reserved}</div><div className="muted">Committed to sales orders</div></article>
      <article className="card metric-card"><div className="muted">Available</div><div className="metric">{available}</div><div className="muted">On-hand less reserved</div></article>
      <article className="card metric-card"><div className="muted">Inbound staging</div><div className="metric">{state.staged}</div><div className="muted">Awaiting putaway</div></article>
    </section>
    <section className="section card"><div className="section-heading"><h2>Warehouse workflow</h2><span className="muted">Sydney DC · Northstar Apparel</span></div>
      <div className="module-grid">{steps.map((step, index) => { const done = index <= currentIndex; const active = index === currentIndex + 1; return <article className="card" key={step.key} style={{ padding: 16, border: active ? '2px solid var(--accent, #667eea)' : undefined, opacity: done ? 1 : active ? 1 : .65 }}><div className="muted">STEP {index + 1} · {done ? 'COMPLETED' : active ? 'NEXT ACTION' : 'PENDING'}</div><h3 style={{ margin: '8px 0' }}>{step.title}</h3><p className="muted">{step.detail}</p></article>; })}</div>
      <div className="form-actions" style={{ marginTop: 20, justifyContent: 'space-between' }}><span className="muted">{state.stage === 'dispatched' ? 'Scenario completed. Reset to run it again.' : `Next: ${next.title}`}</span><div style={{ display: 'flex', gap: 8 }}><button className="secondary-btn" type="button" onClick={reset}>Reset scenario</button><button className="primary-button" type="button" onClick={advance} disabled={!canAdvance || state.stage === 'dispatched'}>{state.stage === 'dispatched' ? 'Dispatched' : action}</button></div></div>
      {notice && <div className="feedback" role="status">{notice}</div>}
    </section>
    <section className="section card"><div className="section-heading"><h2>Scenario documents</h2><span className="muted">Linked references</span></div><div className="table-wrap"><table><thead><tr><th>Document</th><th>Reference</th><th>Details</th><th>Status</th></tr></thead><tbody><tr><td>Purchase order</td><td>PO-20483</td><td>Southern Cross Apparel · 50 units</td><td><span className="status">{currentIndex >= 1 ? 'Received' : 'Open'}</span></td></tr><tr><td>Putaway task</td><td>PA-00423</td><td>Inbound staging → A-01-01</td><td><span className="status">{currentIndex >= 2 ? 'Completed' : 'Pending'}</span></td></tr><tr><td>Sales order</td><td>{state.orderRef}</td><td>Northstar Apparel · 12 units</td><td><span className="status">{currentIndex >= 6 ? 'Dispatched' : steps[Math.max(0, currentIndex)].title}</span></td></tr><tr><td>Shipment</td><td>SHP-78145</td><td>Demo Express · DEMO78145</td><td><span className="status">{currentIndex >= 6 ? 'Dispatched' : 'Not dispatched'}</span></td></tr></tbody></table></div></section>
    <section className="section card"><div className="section-heading"><h2>Inventory movement ledger</h2><span className="muted">Newest first · {state.ledger.length} entries</span></div><div className="table-wrap"><table><thead><tr><th>Time</th><th>Reference</th><th>Event</th><th>Qty</th><th>Details</th></tr></thead><tbody>{state.ledger.map(entry => <tr key={entry.id}><td>{entry.at}</td><td><strong>{entry.ref}</strong></td><td>{entry.event}</td><td>{entry.qty}</td><td>{entry.detail}</td></tr>)}</tbody></table></div></section>
    <div className="notice"><strong>Demo scope:</strong> This complete scenario is persisted in this browser only. It demonstrates workflow state, stock availability, reservations and movement history. It is not connected to the shared PostgreSQL ledger, carrier APIs, barcode hardware or multi-user sync.</div>
    <div className="footer">WAREFLOW · End-to-end operational demo · Sample warehouse data</div>
  </main>;
}
