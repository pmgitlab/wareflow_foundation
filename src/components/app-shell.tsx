import Link from 'next/link';
const groups = [
  { label: 'Workspace', links: [['Overview','/'],['Inbound','/inbound'],['Inventory','/inventory'],['Outbound','/outbound']] },
  { label: 'Warehouse', links: [['Warehouses','/warehouses'],['Clients & 3PL','/clients'],['Billing','/billing']] },
  { label: 'Platform', links: [['Integrations','/integrations'],['Administration','/administration']] },
];
export function AppShell({ children, active = '/' }: { children: React.ReactNode; active?: string }) {
 return <div className="shell"><aside className="sidebar"><div className="brand">WARE<span>FLOW</span></div>{groups.map(g=><div key={g.label}><div className="nav-label">{g.label}</div>{g.links.map(([label,href])=><Link className={`nav-item ${active===href?'active':''}`} href={href} key={href}>{label}</Link>)}</div>)}</aside><div className="main"><header className="topbar"><strong>Operations workspace</strong><small>Demo environment · Australia / AEST</small></header>{children}</div></div>;
}
