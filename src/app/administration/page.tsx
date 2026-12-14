import { AppShell } from '@/components/app-shell';
import { ModuleView } from '@/components/module-view';
const rows=[
 {event:'AUD-009184',time:'14 Dec 2026 14:42',actor:'Demo Operator',action:'Viewed inventory register',module:'Inventory',result:'Success'},
 {event:'AUD-009183',time:'14 Dec 2026 14:30',actor:'Demo Operator',action:'Opened inbound operations',module:'Inbound',result:'Success'},
 {event:'AUD-009182',time:'14 Dec 2026 13:58',actor:'System Demo',action:'Sample carrier sync',module:'Integrations',result:'Success'},
 {event:'AUD-009181',time:'14 Dec 2026 13:22',actor:'Demo Operator',action:'Viewed warehouse network',module:'Warehouses',result:'Success'},
];
export default function Page(){return <AppShell active="/administration"><ModuleView title="Administration" description="Review workspace configuration, operational preferences and sample audit activity." metrics={[{label:'Companies',value:'3',note:'Sample workspace entities'},{label:'Warehouses',value:'6',note:'Across the demo network'},{label:'Roles defined',value:'5',note:'Design reference only'},{label:'Audit events',value:'1,284',note:'Illustrative activity'}]} columns={[{key:'event',label:'Event ID'},{key:'time',label:'Timestamp'},{key:'actor',label:'Actor'},{key:'action',label:'Activity'},{key:'module',label:'Module'},{key:'result',label:'Result'}]} rows={rows} filters={['All','Success']} note="This public demo has no login, user management, permissions enforcement or persistent audit trail. Administration settings are illustrative only." /></AppShell>}
