import { AppShell } from '@/components/app-shell';
import { ModuleView } from '@/components/module-view';
const rows=[
 {reference:'SO-78142',client:'Northstar Apparel',warehouse:'Sydney DC',channel:'Shopify',lines:'4',units:'12',priority:'High',status:'Picking'},
 {reference:'SO-78143',client:'Harbour Home',warehouse:'Melbourne DC',channel:'B2B',lines:'8',units:'64',priority:'Normal',status:'Allocated'},
 {reference:'SO-78144',client:'Apex Sports',warehouse:'Brisbane DC',channel:'WooCommerce',lines:'2',units:'2',priority:'High',status:'Packed'},
 {reference:'SO-78145',client:'Northstar Apparel',warehouse:'Sydney DC',channel:'Marketplace',lines:'3',units:'5',priority:'Normal',status:'Ready to ship'},
 {reference:'SO-78139',client:'Urban Living Co',warehouse:'Perth DC',channel:'B2B',lines:'11',units:'90',priority:'Normal',status:'Dispatched'},
];
export default function Page(){return <AppShell active="/outbound"><ModuleView title="Outbound fulfilment" description="Monitor order release, allocation, picking waves, packing and dispatch." metrics={[{label:'Open orders',value:'1,284',note:'Across selected warehouses'},{label:'Awaiting allocation',value:'126',note:'Ready for wave planning'},{label:'Picking in progress',value:'38',note:'Active pick tasks'},{label:'Dispatched today',value:'492',note:'Orders handed to carriers'}]} columns={[{key:'reference',label:'Order'},{key:'client',label:'Client'},{key:'warehouse',label:'Warehouse'},{key:'channel',label:'Source'},{key:'lines',label:'Lines'},{key:'units',label:'Units'},{key:'priority',label:'Priority'},{key:'status',label:'Status'}]} rows={rows} filters={['All','Picking','Allocated','Packed','Ready to ship','Dispatched']} note="Order allocation, picking confirmation and carrier dispatch are display-only in this demo." /></AppShell>}
