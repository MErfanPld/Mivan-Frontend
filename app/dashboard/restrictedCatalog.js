const idPattern="[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const id=new RegExp(`^${idPattern}$`);
const media=new RegExp(`^/api/v1/media/${idPattern}/$`);
export function restrictedRows(value){
 if(!Array.isArray(value?.results))throw new Error("Invalid document list");
 return value.results.filter(row=>row&&id.test(row.id)&&id.test(row.sku)&&media.test(row.url)).map(row=>({id:row.id,sku:row.sku,skuCode:typeof row.skuCode==='string'?row.skuCode:'',url:row.url,...Object.fromEntries(['en','ar','fr','ru'].map(l=>[l,typeof row[l]==='string'?row[l]:'']))}));
}
