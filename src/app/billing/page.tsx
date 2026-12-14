import { AppShell } from '@/components/app-shell';
import { ModuleView } from '@/components/module-view';
const rows=[
 {reference:'INV-2026-1184',client:'Northstar Apparel',period:'Nov 2026',charges:'$8,420.00',credits:'$120.00',total:'$8,300.00',status:'Ready for review'},
 {reference:'INV-2026-1183',client:'Harbour Home',period:'Nov 2026',charges:'$5,180.00',credits:'$0.00',total:'$5,180.00',status:'Issued'},
 {reference:'INV-2026-1182',client:'Apex Sports',period:'Nov 2026',charges:'$6,940.00',credits:'$240.00',total:'$6,700.00',status:'Paid'},
 {reference:'INV-2026-1179',client:'Urban Living Co',period:'Oct 2026',charges:'$1,820.00',credits:'$0.00',total:'$1,820.00',status:'Overdue'},
];
export default function Page(){return <AppShell active="/billing"><ModuleView title="3PL billing" description="Review storage, receiving, pick-pack, freight and value-added service charges." metrics={[{label:'Unbilled activity',value:'$18,420',note:'Illustrative current period'},{label:'Draft invoices',value:'12',note:'Awaiting review'},{label:'Issued this month',value:'$42,680',note:'AUD, sample totals'},{label:'Credits pending',value:'$360',note:'Requires approval'}]} columns={[{key:'reference',label:'Invoice'},{key:'client',label:'Client'},{key:'period',label:'Period'},{key:'charges',label:'Charges'},{key:'credits',label:'Credits'},{key:'total',label:'Total (AUD)'},{key:'status',label:'Status'}]} rows={rows} filters={['All','Ready for review','Issued','Paid','Overdue']} note="All amounts are illustrative AUD figures. No invoices, GST calculations or payments are generated." /></AppShell>}
