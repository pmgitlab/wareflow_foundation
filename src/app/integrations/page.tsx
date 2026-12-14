import { AppShell } from '@/components/app-shell';
import { ModuleView } from '@/components/module-view';
const rows=[
 {name:'Shopify',category:'Commerce',direction:'Orders / inventory',lastSync:'14 Dec 2026 14:32',records:'1,248',status:'Connected'},
 {name:'Cin7 Core',category:'ERP',direction:'Products / purchase orders',lastSync:'14 Dec 2026 14:10',records:'486',status:'Connected'},
 {name:'Australia Post',category:'Carrier',direction:'Labels / tracking',lastSync:'14 Dec 2026 13:58',records:'92',status:'Connected'},
 {name:'Starshipit',category:'Shipping',direction:'Consignments / tracking',lastSync:'14 Dec 2026 13:40',records:'214',status:'Attention'},
 {name:'EDI Gateway',category:'EDI',direction:'850 / 856 / 940',lastSync:'13 Dec 2026 22:15',records:'38',status:'Paused'},
];
export default function Page(){return <AppShell active="/integrations"><ModuleView title="Integrations" description="Monitor commerce, ERP, carrier, EDI and API connections." metrics={[{label:'Configured connections',value:'12',note:'Across demo tenants'},{label:'Healthy',value:'9',note:'Last sync successful'},{label:'Needs attention',value:'2',note:'Review connection status'},{label:'Records today',value:'2,078',note:'Illustrative sync volume'}]} columns={[{key:'name',label:'Connection'},{key:'category',label:'Type'},{key:'direction',label:'Data flow'},{key:'lastSync',label:'Last sync'},{key:'records',label:'Records'},{key:'status',label:'Status'}]} rows={rows} filters={['All','Connected','Attention','Paused']} note="No external credentials or live integrations are configured. Connection health and sync counts are sample data." /></AppShell>}
