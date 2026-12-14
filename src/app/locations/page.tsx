import { AppShell } from '@/components/app-shell';
import { ModuleView } from '@/components/module-view';
const rows=[
 {code:'SYD-A-01-02',warehouse:'Sydney Distribution Centre',zone:'A - Small goods',type:'Pick face',capacity:'120 units',used:'84 units',utilisation:'70%',status:'Active'},
 {code:'SYD-A-01-03',warehouse:'Sydney Distribution Centre',zone:'A - Small goods',type:'Reserve',capacity:'240 units',used:'216 units',utilisation:'90%',status:'Active'},
 {code:'MEL-B-03-01',warehouse:'Melbourne Fulfilment Hub',zone:'B - Homewares',type:'Pick face',capacity:'80 cartons',used:'52 cartons',utilisation:'65%',status:'Active'},
 {code:'BNE-C-02-04',warehouse:'Brisbane DC',zone:'C - Secure',type:'Restricted',capacity:'48 units',used:'44 units',utilisation:'92%',status:'Near capacity'},
 {code:'PER-D-01-01',warehouse:'Perth Storage Facility',zone:'D - Bulk',type:'Pallet',capacity:'24 pallets',used:'12 pallets',utilisation:'50%',status:'Active'},
 {code:'ADL-STAGE-01',warehouse:'Adelaide Cross-dock',zone:'Inbound staging',type:'Staging',capacity:'30 pallets',used:'0 pallets',utilisation:'0%',status:'Setup'},
];
export default function Page(){return <AppShell active="/locations"><ModuleView title="Warehouse locations" description="Review zones, pick faces, reserve storage, staging areas and location capacity across the warehouse network." metrics={[{label:'Location records',value:'6',note:'Illustrative locations'},{label:'Location types',value:'5',note:'Pick, reserve, pallet, restricted, staging'},{label:'Near capacity',value:'1',note:'Requires replenishment review'},{label:'Setup locations',value:'1',note:'Not yet operational'}]} columns={[{key:'code',label:'Location code'},{key:'warehouse',label:'Warehouse'},{key:'zone',label:'Zone'},{key:'type',label:'Location type'},{key:'capacity',label:'Capacity'},{key:'used',label:'Used'},{key:'utilisation',label:'Utilisation'},{key:'status',label:'Status'}]} rows={rows} filters={['All','Active','Near capacity','Setup','Pick face','Reserve','Pallet','Restricted','Staging']} note="Location configuration and capacity figures are illustrative. Putaway rules and location changes are not persisted in this demo." /></AppShell>}
