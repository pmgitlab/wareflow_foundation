import { AppShell } from '@/components/app-shell';
import { ModuleView } from '@/components/module-view';
const rows=[
 {code:'SYD-01',warehouse:'Sydney Distribution Centre',type:'3PL',city:'Sydney, NSW',zones:'12',locations:'2,480',utilisation:'82%',status:'Operational'},
 {code:'MEL-01',warehouse:'Melbourne Fulfilment Hub',type:'3PL',city:'Melbourne, VIC',zones:'10',locations:'1,960',utilisation:'76%',status:'Operational'},
 {code:'BNE-01',warehouse:'Brisbane DC',type:'Internal',city:'Brisbane, QLD',zones:'8',locations:'1,420',utilisation:'69%',status:'Operational'},
 {code:'PER-01',warehouse:'Perth Storage Facility',type:'Internal',city:'Perth, WA',zones:'6',locations:'980',utilisation:'61%',status:'Operational'},
 {code:'ADL-01',warehouse:'Adelaide Cross-dock',type:'3PL',city:'Adelaide, SA',zones:'4',locations:'540',utilisation:'48%',status:'Setup'},
 {code:'GC-01',warehouse:'Gold Coast Returns Centre',type:'Internal',city:'Gold Coast, QLD',zones:'5',locations:'1,040',utilisation:'84%',status:'Operational'},
];
export default function Page(){return <AppShell active="/warehouses"><ModuleView title="Warehouse network" description="Manage warehouse sites, operating models, zones and storage capacity." metrics={[{label:'Warehouse sites',value:'6',note:'Across Australia'},{label:'Storage locations',value:'8,420',note:'Bins, shelves and staging'},{label:'Average utilisation',value:'78.4%',note:'Across active sites'},{label:'Operational sites',value:'5',note:'1 site in setup'}]} columns={[{key:'code',label:'Site code'},{key:'warehouse',label:'Warehouse'},{key:'type',label:'Operating model'},{key:'city',label:'Location'},{key:'zones',label:'Zones'},{key:'locations',label:'Locations'},{key:'utilisation',label:'Utilisation'},{key:'status',label:'Status'}]} rows={rows} filters={['All','3PL','Internal','Operational','Setup']} note="Warehouse and location configuration is currently sample data; configuration changes are not saved." /></AppShell>}
