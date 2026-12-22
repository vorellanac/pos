// Run with JavaScriptCore: jsc tests/smoke-jsc.js (from project root).
// Uses a minimal DOM stub: logic tests only, not browser or accessibility tests.
const nodes={};
function node(){return {innerHTML:'',hidden:true,textContent:'',classList:{toggle(){}},setAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return []},focus(){},showModal(){},close(){}}}
globalThis.document={querySelector:s=>nodes[s]||(nodes[s]=node()),body:Object.assign(node(),{dataset:{}}),addEventListener(){},querySelectorAll(){return []}};
globalThis.window={addEventListener(){},scrollTo(){}};
globalThis.navigator={onLine:true};
globalThis.location={protocol:'file:'};
globalThis.localStorage={getItem(){return null},setItem(){}};
globalThis.structuredClone=x=>JSON.parse(JSON.stringify(x));
globalThis.alert=print;
const check=(v,msg)=>{if(!v)throw new Error(msg);print('PASS '+msg)};
const tests=`
check(db.products.length===12,'initial catalog');
check(nodes['#products'].innerHTML.split('photo-demo').length===13,'12 demo photos in catalog');
setTheme('dark');
check(db.theme==='dark'&&document.body.dataset.theme==='dark','dark theme applied');
setTheme('contrast');
check(db.theme==='contrast'&&document.body.dataset.theme==='contrast','high contrast applied');
setTheme('light');
check(db.theme==='light','light theme applied');
check(photoMarkup({id:'NEW'}).includes('Sin foto'),'placeholder for new products');
check(nodes['#products'].innerHTML.includes('Cemento 25 kg'),'POS renders catalog');
addCart('FER-001',2);
check(total()===12780,'cart calculation');
checkout();
const f={get:k=>({payment:'Efectivo',type:'Boleta electrónica'})[k]};
check(typeof dlgFn(f)==='string','checkout confirmation');
check(db.products[0].stock===30,'inventory decreases');
check(db.sales.length===1&&db.docs.length===1,'sale and simulated tax document stored');
check(total()===0,'cart cleared');
action('purchase');
dlgFn({get:k=>({pid:'FER-001',qty:'4',cost:'4800',supplier:'Proveedor demo'})[k]});
check(db.products[0].stock===34,'purchase updates inventory');
check(db.purchases[0].total===19200,'purchase total');
action('expense');
dlgFn({get:k=>({name:'Transporte',amount:'1000'})[k]});
check(db.expenses.length===1,'expense stored');
for (const key of ['home','pos','sales','purchases','stock','finance','hr','tax','settings']) {page=key;render();check(nodes['#page'].innerHTML.includes('<h1>'),'renders '+key)}
`;
eval(readFile('app.js')+'\n'+tests);
