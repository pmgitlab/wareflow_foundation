import { AppShell } from '@/components/app-shell';
import { ModuleView } from '@/components/module-view';
const rows=[
 {code:'CLI-001',client:'Northstar Apparel',model:'3PL',warehouses:'Sydney, Melbourne',skus:'1,240',orders:'4,820',service:'Standard',status:'Active'},
 {code:'CLI-002',client:'Harbour Home',model:'3PL',warehouses:'Melbourne, Perth',skus:'860',orders:'2,140',service:'Premium',status:'Active'},
 {code:'CLI-003',client:'Apex Sports',model:'3PL',warehouses:'Brisbane, Sydney',skus:'540',orders:'3,760',service:'Standard',status:'Active'},
 {code:'CLI-004',client:'Internal Retail',model:'Internal',warehouses:'All sites',skus:'2,480',orders:'6,920',service:'Internal',status:'Active'},
 {code:'CLI-005',client:'Urban Living Co',model:'3PL',warehouses:'Perth',skus:'320',orders:'680',service:'Standard',status:'Onboarding'},
];
export default function Page(){return <AppShell active="/clients"><ModuleView title="Clients & 3PL" description="View client accounts, inventory ownership, service models and warehouse coverage." metrics={[{label:'Client accounts',value:'24',note:'Internal and external owners'},{label:'3PL clients',value:'18',note:'Active fulfilment accounts'},{label:'Client-owned SKUs',value:'8,640',note:'Across demo network'},{label:'Onboarding',value:'3',note:'Setup in progress'}]} columns={[{key:'code',label:'Client ID'},{key:'client',label:'Client'},{key:'model',label:'Model'},{key:'warehouses',label:'Warehouse coverage'},{key:'skus',label:'SKUs'},{key:'orders',label:'Orders / month'},{key:'service',label:'Service tier'},{key:'status',label:'Status'}]} rows={rows} filters={['All','3PL','Internal','Active','Onboarding']} note="Client profiles and commercial arrangements are sample records and are not connected to a client portal." /></AppShell>}
