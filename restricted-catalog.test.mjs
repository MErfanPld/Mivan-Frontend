import {test} from 'node:test';
import assert from 'node:assert/strict';
import {restrictedRows} from './app/dashboard/restrictedCatalog.js';
const id='c49f6f89-b236-437c-9e03-dd677f1a4a89', sku='a7e8f644-6c58-41d3-8989-5165d610fa1f',url=`/api/v1/media/${id}/`;
test('partner docs retain only opaque same-origin media URLs and valid identifiers',()=>{
 const row={id,sku,url,en:'Approved',secret:'must drop',skuCode:'AB-4'};
 const rows=restrictedRows({results:[row,{...row,url:'https://example.com'+url},{...row,url:url+'?secret=1'},{...row,url:'/media/other.pdf'},{...row,sku:'invalid'},null]});
 assert.equal(rows.length,1);assert.equal(rows[0].skuCode,'AB-4');assert.equal(rows[0].secret,undefined);assert.equal(rows[0].url,url);
 assert.throws(()=>restrictedRows({results:{}}));
});
