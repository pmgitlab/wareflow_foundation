import Link from 'next/link';
const groups = [
 { label: 'Workspace', links: [['Overview','/'],['Inbound receiving','/inbound'],['Putaway','/putaway'],['Inventory','/inventory'],['Stock operations','/stock-operations'],['Movement ledger','/movements'],['Outbound orders','/outbound'],['Picking','/picking'],['End-to-end order flow','/order-flow']] },
 { label: 'Warehouse control', links: [['Replenishment','/replenishment'],['Cycle counting','/counts'],['Returns & exceptions','/returns'],['Warehouses','/warehouses'],['Locations','/locations'],['Products','/products']] },
 { label: '3PL & platform', links: [['Clients & 3PL','/clients'],['Billing','/billing'],['Integrations','/integrations'],['Administration','/administration']] },
];
export function AppShell({ children, active = '/' }: { children: React.ReactNode; active?: string }) {
 return <div className="shell"><aside className="sidebar"><Link href="/" className="brand">WARE<span>FLOW</span></Link>{groups.map(g=><div key={g.label}><div className="nav-label">{g.label}</div>{g.links.map(([label,href])=><Link className={`nav-item ${active===href?'active':''}`} href={href} key={href}>{label}</Link>)}</div>)}<div className="sidebar-foot">WAREFLOW DEMO<br/><span>Australia · AEST</span></div></aside><div className="main"><header className="topbar"><strong>Operations workspace</strong><small>Interactive demo · Australia / AEST</small></header><nav className="mobile-nav" aria-label="Main navigation">{groups.flatMap((group)=>group.links).map(([label,href])=><Link className={active===href?'active':''} href={href} key={href}>{label}</Link>)}</nav>{children}</div></div>;
}
