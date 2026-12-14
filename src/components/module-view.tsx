'use client';

import { useMemo, useState } from 'react';

type RecordRow = Record<string, string>;
type Metric = { label: string; value: string; note: string };

export function ModuleView({
  eyebrow = 'WAREFLOW MODULE', title, description, metrics, columns, rows, filters = ['All'], note,
}: {
  eyebrow?: string; title: string; description: string; metrics: Metric[];
  columns: { key: string; label: string }[]; rows: RecordRow[]; filters?: string[]; note?: string;
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState(filters[0] ?? 'All');
  const filtered = useMemo(() => rows.filter((row) => {
    const matchesQuery = Object.values(row).join(' ').toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === 'All' || Object.values(row).some((value) => value === filter);
    return matchesQuery && matchesFilter;
  }), [rows, query, filter]);

  return <main className="content">
    <div className="page-head"><div><div className="eyebrow">{eyebrow}</div><h1 className="heading">{title}</h1><p className="sub">{description}</p></div><span className="demo-pill">DEMO DATA</span></div>
    <section className="grid metric-grid">{metrics.map((metric) => <article className="card metric-card" key={metric.label}><div className="muted">{metric.label}</div><div className="metric">{metric.value}</div><div className="muted">{metric.note}</div></article>)}</section>
    <section className="section card table-card">
      <div className="table-toolbar"><div><h2>{title} register</h2><p className="muted">Illustrative records for interface review. Changes are not saved.</p></div><div className="table-controls"><label className="search-box"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search records" aria-label="Search records" /></label><select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter records">{filters.map((item) => <option key={item}>{item}</option>)}</select></div></div>
      <div className="table-wrap"><table><thead><tr>{columns.map((column) => <th key={column.key}>{column.label}</th>)}</tr></thead><tbody>{filtered.length ? filtered.map((row, index) => <tr key={`${row[columns[0].key]}-${index}`}>{columns.map((column) => <td key={column.key}>{row[column.key] ?? '—'}</td>)}</tr>) : <tr><td className="empty-state" colSpan={columns.length}>No matching records. Try another search or filter.</td></tr>}</tbody></table></div>
      <div className="table-foot"><span>{filtered.length} of {rows.length} records</span><span>Sample data · Read-only demo</span></div>
    </section>
    {note && <div className="notice"><strong>Demo note:</strong> {note}</div>}
    <div className="footer">WAREFLOW · Interface preview · Sample data only · Not for live warehouse operations</div>
  </main>;
}
