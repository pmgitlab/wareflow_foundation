import { AppShell } from '@/components/app-shell';
import { ModuleView } from '@/components/module-view';
const rows = [
 {sku:'SKU-10001',name:'Organic Cotton T-Shirt / Black / M',owner:'Northstar Apparel',barcode:'0934567800012',uom:'Each',category:'Apparel',tracking:'None',status:'Active'},
 {sku:'SKU-10002',name:'Ceramic Coffee Mug / White',owner:'Harbour Home',barcode:'0934567800029',uom:'Each',category:'Homewares',tracking:'None',status:'Active'},
 {sku:'SKU-10003',name:'Running Shoe / Grey / 9',owner:'Apex Sports',barcode:'0934567800036',uom:'Pair',category:'Footwear',tracking:'Serial',status:'Active'},
 {sku:'SKU-10004',name:'Stainless Water Bottle / 750ml',owner:'Apex Sports',barcode:'0934567800043',uom:'Each',category:'Accessories',tracking:'Lot',status:'Active'},
 {sku:'SKU-10005',name:'Linen Cushion Cover / Sand',owner:'Harbour Home',barcode:'0934567800050',uom:'Each',category:'Homewares',tracking:'None',status:'Active'},
 {sku:'SKU-10006',name:'Kids Rain Jacket / Yellow / 5',owner:'Northstar Apparel',barcode:'0934567800067',uom:'Each',category:'Apparel',tracking:'None',status:'Draft'},
];
export default function Page(){return <AppShell active="/products"><ModuleView title="Product catalogue" description="Product master records across internal and 3PL inventory owners, with SKU, barcode, unit of measure and traceability rules." metrics={[{label:'Product records',value:'6',note:'Illustrative catalogue'},{label:'Inventory owners',value:'3',note:'Internal and 3PL'},{label:'Barcode coverage',value:'100%',note:'All demo SKUs have a barcode'},{label:'Tracked products',value:'2',note:'Lot or serial control'}]} columns={[{key:'sku',label:'SKU'},{key:'name',label:'Product'},{key:'owner',label:'Inventory owner'},{key:'barcode',label:'Barcode / GTIN'},{key:'uom',label:'Base UOM'},{key:'category',label:'Category'},{key:'tracking',label:'Tracking'},{key:'status',label:'Status'}]} rows={rows} filters={['All','Active','Draft','Apparel','Homewares','Footwear','Accessories']} note="Product master data is illustrative. Product creation, barcode validation and changes are not persisted in this demo." /></AppShell>}
