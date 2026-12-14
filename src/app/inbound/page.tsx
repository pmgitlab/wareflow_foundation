import { AppShell } from '@/components/app-shell';
import { ModuleView } from '@/components/module-view';
const rows=[
 {reference:'ASN-20481',supplier:'Pacific Imports',warehouse:'Sydney DC',expected:'14 Dec 2026',lines:'18',units:'1,240',progress:'Receiving',status:'In progress'},
 {reference:'ASN-20482',supplier:'Urban Living Co',warehouse:'Melbourne DC',expected:'14 Dec 2026',lines:'9',units:'680',progress:'Booked',status:'Expected'},
 {reference:'PO-88312',supplier:'Apex Sports Supply',warehouse:'Brisbane DC',expected:'15 Dec 2026',lines:'24',units:'2,150',progress:'Awaiting ASN',status:'Expected'},
 {reference:'ASN-20477',supplier:'Northstar Apparel',warehouse:'Sydney DC',expected:'13 Dec 2026',lines:'12',units:'940',progress:'Putaway',status:'In progress'},
 {reference:'ASN-20470',supplier:'Harbour Home Imports',warehouse:'Perth DC',expected:'12 Dec 2026',lines:'6',units:'320',progress:'Completed',status:'Completed'},
];
export default function Page(){return <AppShell active="/inbound"><ModuleView title="Inbound operations" description="Track purchase orders, advance shipping notices, receiving, inspection and putaway." metrics={[{label:'Expected today',value:'42',note:'12 awaiting dock check-in'},{label:'Currently receiving',value:'8',note:'Across active warehouses'},{label:'Units received today',value:'6,840',note:'Illustrative throughput'},{label:'Putaway pending',value:'1,280',note:'Awaiting storage assignment'}]} columns={[{key:'reference',label:'Reference'},{key:'supplier',label:'Supplier'},{key:'warehouse',label:'Warehouse'},{key:'expected',label:'Expected date'},{key:'lines',label:'Lines'},{key:'units',label:'Expected units'},{key:'progress',label:'Current step'},{key:'status',label:'Status'}]} rows={rows} filters={['All','Expected','In progress','Completed']} note="Receiving and putaway workflows are not connected to a database yet. Use this screen to review the proposed operational layout." /></AppShell>}
