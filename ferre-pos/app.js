'use strict';
const KEY='ferrepos-demo-v1';
const $=s=>document.querySelector(s);
const money=n=>new Intl.NumberFormat('es-CL',{style:'currency',currency:'CLP',maximumFractionDigits:0}).format(n);
const date=()=>new Date().toLocaleString('es-CL',{dateStyle:'short',timeStyle:'short'});
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const seed={products:[
{id:'FER-001',name:'Cemento 25 kg',cat:'Construcción',unit:'saco',price:6390,cost:4900,stock:32,min:10},
{id:'FER-002',name:'Martillo carpintero 16 oz',cat:'Herramientas',unit:'unidad',price:7990,cost:4600,stock:14,min:4},
{id:'FER-003',name:'Tornillo madera 2 pulgadas',cat:'Fijaciones',unit:'unidad',price:100,cost:55,stock:750,min:100},
{id:'FER-004',name:'Pintura látex blanco 1 galón',cat:'Pinturas',unit:'galón',price:16990,cost:11500,stock:8,min:3},
{id:'FER-005',name:'Tubo PVC 20 mm',cat:'Gasfitería',unit:'metro',price:1250,cost:740,stock:40,min:15},
{id:'FER-006',name:'Broca metal 6 mm',cat:'Herramientas',unit:'unidad',price:2490,cost:1300,stock:18,min:5},
{id:'FER-007',name:'Cinta aisladora negra',cat:'Electricidad',unit:'rollo',price:1490,cost:800,stock:3,min:5},
{id:'FER-008',name:'Guantes de trabajo',cat:'Seguridad',unit:'par',price:3290,cost:1750,stock:21,min:6},
{id:'FER-009',name:'Lija grano 120',cat:'Pinturas',unit:'unidad',price:590,cost:280,stock:48,min:10},
{id:'FER-010',name:'Cable eléctrico 1,5 mm²',cat:'Electricidad',unit:'metro',price:640,cost:410,stock:120,min:20},
{id:'FER-011',name:'Llave ajustable 8 pulgadas',cat:'Herramientas',unit:'unidad',price:8990,cost:5200,stock:7,min:3},
{id:'FER-012',name:'Clavo corriente',cat:'Fijaciones',unit:'kg',price:2190,cost:1300,stock:4,min:6}],
sales:[],purchases:[],moves:[],expenses:[],people:[{id:'EMP-01',name:'Operador de caja',role:'Cajero',active:true}],docs:[],cart:{},large:false,theme:'light'};
let db;
try{db=JSON.parse(localStorage.getItem(KEY))||structuredClone(seed)}catch(e){db=structuredClone(seed)}
const themes={light:'Claro',dark:'Oscuro',contrast:'Alto contraste'};
if(!Object.hasOwn(themes,db.theme))db.theme='light';
let page='pos',category='Todas',query='',dlgFn=null,installEvent=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch(e){alert('No se pudo guardar en este dispositivo. Exporta tus datos antes de cerrar.');return false}}
function show(msg){let n=$('#notice');n.textContent=msg;n.hidden=false}
function clearNotice(){$('#notice').hidden=true}
function pBy(id){return db.products.find(p=>p.id===id)}
function total(){return Object.entries(db.cart).reduce((sum,[id,q])=>sum+Math.round((pBy(id)?.price||0)*q),0)}
function sum(arr,fn){return arr.reduce((x,y)=>x+fn(y),0)}
function num(n){return Number.isFinite(n)?n:0}
function id(prefix){return prefix+'-'+Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,6).toUpperCase()}
const nav=[
 ['home','▦','Inicio'],['pos','＋','Punto de venta'],['sales','▤','Ventas'],['purchases','↓','Compras'],['stock','▣','Bodega'],['finance','＄','Finanzas'],['hr','♙','Recursos humanos'],['tax','✓','Documentos SII'],['settings','⚙','Configuración']
];
function drawNav(){$('#nav').innerHTML=nav.map(([key,icon,name])=>'<button data-nav="'+key+'" '+(page===key?'aria-current="page"':'')+'><span class="nav-icon" aria-hidden="true">'+icon+'</span>'+name+'</button>').join('')}
function heading(title,subtitle,action=''){return '<div class="page-head"><div><h1>'+title+'</h1><p>'+subtitle+'</p></div>'+action+'</div>'}
function metric(label,value,small=''){return '<div class="metric"><span>'+label+'</span><strong>'+value+'</strong>'+(small?'<small>'+small+'</small>':'')+'</div>'}
function button(action,label,cls='secondary',data=''){return '<button class="'+cls+'" data-action="'+action+'" '+data+'>'+label+'</button>'}
function table(headers,rows,empty='Todavía no hay registros.'){return rows.length?'<div class="table-box" role="region" aria-label="Tabla de registros" tabindex="0"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'<p class="empty">'+empty+'</p>'}
function navigate(to){page=to;clearNotice();render();$('#main').focus();window.scrollTo(0,0)}
function applyTheme(){
 document.body.dataset.theme=db.theme;
 $('#theme-select').value=db.theme;
 const meta=$('meta[name="theme-color"]');if(meta)meta.setAttribute('content',db.theme==='contrast'?'#000000':db.theme==='dark'?'#111c19':'#173e35');
}
function setTheme(value){if(!Object.hasOwn(themes,value))return;db.theme=value;save();applyTheme();show('Modo '+themes[value].toLowerCase()+' activado.')}
function render(){
 applyTheme();
 drawNav();document.body.classList.toggle('large',!!db.large);$('#textsize').setAttribute('aria-pressed',String(!!db.large));$('#textsize').textContent=db.large?'A− Texto normal':'A+ Texto grande';
 $('#page').innerHTML=({home, pos, sales, purchases,stock,finance,hr,tax,settings}[page])();
 if(page==='pos'){drawProducts();drawCart()}
}
function home(){
 return heading('Resumen de negocio','Operación de la ferretería en un solo lugar.',button('goto-pos','Abrir caja','primary'))+
 '<div class="metrics">'+metric('Ventas registradas',money(sum(db.sales,s=>s.total)),db.sales.length+' ventas')+metric('Compras registradas',money(sum(db.purchases,p=>p.total)))+metric('Productos con stock bajo',db.products.filter(p=>p.stock<=p.min).length,'Requieren revisión')+metric('Documentos simulados',db.docs.length,'Sin envío al SII')+'</div>'+
 '<div class="home-grid"><section class="panel"><h2>Accesos frecuentes</h2><div class="quick">'+[['pos','Registrar una venta'],['purchases','Ingresar mercadería'],['stock','Revisar existencias'],['finance','Ver movimientos']].map(([x,y])=>'<button data-nav="'+x+'">'+y+'</button>').join('')+'</div></section><section class="panel"><h2>Reposición de productos</h2>'+table(['Producto','Disponible'],db.products.filter(p=>p.stock<=p.min).map(p=>[esc(p.name),p.stock+' '+esc(p.unit)]),'No hay productos bajo el mínimo.')+'</section></div>'
}
function pos(){
 return heading('Punto de venta','Busca un producto, agrega cantidades y confirma la venta.')+'<div class="pos-grid"><section class="panel"><h2>Productos de ferretería</h2><div class="input-row"><div><label class="field-label" for="search">Buscar por nombre o código</label><input id="search" type="search" autocomplete="off" placeholder="Ej.: cemento, FER-001" value="'+esc(query)+'"></div>'+button('search-clear','Limpiar')+'</div><div class="filters" aria-label="Categorías">'+['Todas',...new Set(db.products.map(p=>p.cat))].map(c=>'<button data-cat="'+esc(c)+'" aria-pressed="'+(category===c)+'">'+esc(c)+'</button>').join('')+'</div><p id="product-count" role="status"></p><div class="products" id="products"></div></section><section class="panel" aria-labelledby="cart-label"><div class="cart-title"><h2 id="cart-label">Venta actual</h2>'+button('clear-cart','Vaciar','secondary')+'</div><div class="cart-list" id="cart"></div><div class="total-row"><span>Total (IVA incluido)</span><span id="total" aria-live="polite"></span></div><button id="checkout" data-action="checkout" class="primary wide">Cobrar venta</button><p class="note">Modo práctica: no se procesa ningún pago ni se emiten documentos tributarios.</p></section></div>'
}
function photoMarkup(p,small=false){
 const cls='photo '+(small?'photo-small':'');
 if(typeof p.photo==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.photo))return '<span class="'+cls+'"><img src="'+p.photo+'" alt="" '+(small?'':'loading="lazy"')+'></span>';
 const i=seed.products.findIndex(original=>original.id===p.id);
 if(i>=0)return '<span class="'+cls+' photo-demo" aria-hidden="true" style="--col:'+i%4+';--row:'+Math.floor(i/4)+'"></span>';
 return '<span class="'+cls+' photo-placeholder" aria-hidden="true">Sin foto</span>';
}
async function readPhoto(file){
 if(!file||!file.size)throw new Error('Selecciona una imagen antes de guardar.');
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024)throw new Error('Selecciona una imagen JPG, PNG o WebP de hasta 10 MB.');
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=url;await img.decode();
  if(!img.naturalWidth||!img.naturalHeight)throw new Error('Imagen inválida.');
  const canvas=document.createElement('canvas');canvas.width=480;canvas.height=480;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,480,480);
  const ratio=Math.min(480/img.naturalWidth,480/img.naturalHeight),w=img.naturalWidth*ratio,h=img.naturalHeight*ratio;
  ctx.drawImage(img,(480-w)/2,(480-h)/2,w,h);
  let value=canvas.toDataURL('image/jpeg',.78);if(value.length>180000)value=canvas.toDataURL('image/jpeg',.48);
  if(value.length>180000)throw new Error('La imagen es demasiado compleja; usa una imagen más pequeña.');
  return value;
 }finally{URL.revokeObjectURL(url)}
}
function drawProducts(){
 const q=query.trim().toLocaleLowerCase('es-CL');
 const matches=db.products.filter(p=>(category==='Todas'||p.cat===category)&&(!q||(p.name+' '+p.id+' '+p.cat).toLocaleLowerCase('es-CL').includes(q)));
 $('#product-count').textContent=matches.length+' producto'+(matches.length===1?'':'s')+' encontrado'+(matches.length===1?'':'s');
 $('#products').innerHTML=matches.map(p=>'<button class="product" data-action="add" data-id="'+esc(p.id)+'" '+(p.stock<=0?'disabled':'')+'>'+photoMarkup(p)+'<small>'+esc(p.id)+'</small><strong>'+esc(p.name)+'</strong><span class="price">'+money(p.price)+' / '+esc(p.unit)+'</span><small class="'+(p.stock<=p.min?'low':'')+'">Stock: '+p.stock+' '+esc(p.unit)+'</small></button>').join('')||'<p class="empty">No se encontraron productos.</p>';
}
function drawCart(focusId=null){
 const entries=Object.entries(db.cart).filter(([id,q])=>pBy(id)&&q>0);
 $('#cart').innerHTML=entries.map(([id,q])=>{const p=pBy(id);return '<div class="cart-item"><strong>'+esc(p.name)+'</strong><div class="qty-row"><button data-action="minus" data-id="'+esc(id)+'" aria-label="Disminuir '+esc(p.name)+'">−</button><input class="quantity" data-id="'+esc(id)+'" aria-label="Cantidad de '+esc(p.name)+'" type="number" min="0.01" max="'+p.stock+'" step="any" value="'+q+'"><button data-action="add" data-id="'+esc(id)+'" aria-label="Aumentar '+esc(p.name)+'">+</button><button data-action="remove" data-id="'+esc(id)+'" class="danger" aria-label="Quitar '+esc(p.name)+'">Quitar</button><span class="line-price">'+money(Math.round(p.price*q))+'</span></div></div>'}).join('')||'<p class="empty">Agrega productos para comenzar.</p>';
 $('#total').textContent=money(Math.round(total()));$('#checkout').disabled=!entries.length;
 if(focusId){const el=[...$('#cart').querySelectorAll('button,input')].find(e=>e.dataset.id===focusId.id&&(e.dataset.action||'input')===focusId.action);if(el)el.focus();else $('#checkout').focus()}
}
function sales(){
 return heading('Ventas','Historial de transacciones registradas en este dispositivo.',button('goto-pos','Nueva venta','primary'))+'<section class="panel"><h2>Registro de ventas</h2>'+table(['N° interno','Fecha','Medio de pago','Total','Detalle'],[...db.sales].reverse().map(s=>[esc(s.id),esc(s.date),esc(s.payment),money(s.total),button('view-sale','Ver','secondary','data-id="'+esc(s.id)+'"')]))+'</section>'
}
function purchases(){
 return heading('Compras','Recibe mercadería y aumenta el stock de bodega.',button('purchase','Registrar compra','primary'))+'<section class="panel"><h2>Recepciones registradas</h2>'+table(['Fecha','Proveedor','Producto','Cantidad','Costo total'],[...db.purchases].reverse().map(p=>[esc(p.date),esc(p.supplier),esc(p.name),p.qty,money(p.total)]))+'</section>'
}
function stock(){
 return heading('Bodega','Control de productos, existencias y niveles mínimos.',button('new-product','Nuevo producto','primary'))+'<div class="metrics">'+metric('Productos',db.products.length)+metric('Bajo stock mínimo',db.products.filter(p=>p.stock<=p.min).length)+metric('Valor estimado al costo',money(sum(db.products,p=>Math.round(p.cost*p.stock))))+'</div><section class="panel"><h2>Inventario actual</h2>'+table(['Código','Producto','Precio','Stock','Mínimo','Acción'],db.products.map(p=>[esc(p.id),'<div class="stock-product">'+photoMarkup(p,true)+'<strong>'+esc(p.name)+'</strong></div>',money(p.price),'<span class="'+(p.stock<=p.min?'tag warn':'tag')+'">'+p.stock+' '+esc(p.unit)+(p.stock<=p.min?' · Bajo':'')+'</span>',p.min,button('adjust','Ajustar','secondary','data-id="'+esc(p.id)+'"')+' '+button('photo','Foto','secondary','data-id="'+esc(p.id)+'" aria-label="Cambiar foto de '+esc(p.name)+'"')]))+'</section><section class="panel" style="margin-top:18px"><h2>Últimos movimientos</h2>'+table(['Fecha','Producto','Movimiento','Cantidad'],[...db.moves].reverse().slice(0,20).map(m=>[esc(m.date),esc(m.name),esc(m.reason),esc(m.qty)]))+'</section>'
}
function finance(){
 const income=sum(db.sales,s=>s.total),purchases=sum(db.purchases,p=>p.total),other=sum(db.expenses,e=>e.amount);
 return heading('Finanzas','Resumen operativo de ingresos y egresos. No es un balance contable.',button('expense','Registrar egreso','primary'))+'<div class="metrics">'+metric('Ingresos por ventas',money(income))+metric('Compras',money(purchases))+metric('Otros egresos',money(other))+metric('Diferencia registrada',money(income-purchases-other),'No equivale a utilidad ni saldo bancario')+'</div><section class="panel"><h2>Otros egresos</h2>'+table(['Fecha','Concepto','Monto'],[...db.expenses].reverse().map(e=>[esc(e.date),esc(e.name),money(e.amount)]))+'</section>'
}
function hr(){
 return heading('Recursos humanos','Directorio básico de colaboradores y roles de ejemplo.',button('person','Agregar colaborador','primary'))+'<section class="panel"><h2>Colaboradores</h2>'+table(['Nombre','Cargo','Estado','Acción'],db.people.map(p=>[esc(p.name),esc(p.role),p.active?'Activo':'Inactivo',button('toggle-person',p.active?'Desactivar':'Activar','secondary','data-id="'+esc(p.id)+'"')]))+'<p class="note">El directorio aún no controla permisos, contratos, remuneraciones ni asistencia.</p></section>'
}
function tax(){
 return heading('Documentos SII','Registro demostrativo de documentos tributarios.')+'<div class="note"><strong>Integración no habilitada.</strong> Los identificadores son internos de demostración, no folios autorizados. No se ha conectado el SII ni se envían documentos reales.</div><section class="panel"><h2>Documentos simulados</h2>'+table(['Identificador interno','Fecha','Tipo seleccionado','Total','Estado'],[...db.docs].reverse().map(d=>[esc(d.id),esc(d.date),esc(d.type),money(d.total),'<span class="tag warn">Simulado · No enviado</span>']))+'</section>'
}
function settings(){
 return heading('Configuración','Preferencias de accesibilidad y respaldo local.')+'<section class="panel"><h2>Accesibilidad</h2><p>La interfaz incluye navegación con teclado, controles de al menos 48 px, etiquetas visibles, contraste y estados textuales.</p><label for="settings-theme" class="field-label">Apariencia</label><select id="settings-theme">'+Object.entries(themes).map(([k,v])=>'<option value="'+k+'" '+(db.theme===k?'selected':'')+'>'+v+'</option>').join('')+'</select><div class="actions" style="margin-top:12px">'+button('textsize',db.large?'Usar texto normal':'Usar texto grande')+'</div></section><section class="panel" style="margin-top:18px"><h2>Datos de demostración</h2><div class="actions">'+button('export','Exportar respaldo JSON','primary')+button('reset','Restablecer datos','danger')+'</div><p>Los datos se guardan en el navegador de este dispositivo. No hay sincronización con otros usuarios, servidor ni respaldo automático.</p></section>'
}
function openDialog(title,body,confirm,fn){
 $('#dialog-title').textContent=title;$('#dialog-body').innerHTML=body;$('#dialog-submit').textContent=confirm;$('#dialog-error').hidden=true;dlgFn=fn;$('#dialog').showModal();const target=$('#dialog-body').querySelector('input,select,button');if(target)target.focus()
}
function err(message){$('#dialog-error').textContent=message;$('#dialog-error').hidden=false;return false}
function field(label,name,type='text',attrs=''){return '<label>'+label+'<input name="'+name+'" type="'+type+'" required '+attrs+'></label>'}
function select(label,name,options){return '<label>'+label+'<select name="'+name+'" required>'+options.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join('')+'</select></label>'}
function addCart(id,delta=1,focus=null){const p=pBy(id);if(!p)return;const next=Math.round(((db.cart[id]||0)+delta)*1000)/1000;if(next>p.stock){show('No hay stock suficiente para '+p.name+'.');return}if(next<=0)delete db.cart[id];else db.cart[id]=next;save();drawCart(focus);show(next>0?p.name+': '+next+' '+p.unit+' en la venta.':p.name+' eliminado de la venta.')}
function checkout(){
 if(!Object.keys(db.cart).length)return;
 const amount=Math.round(total());
 openDialog('Confirmar venta','<div class="total-row"><span>Total a cobrar</span><span>'+money(amount)+'</span></div>'+select('Medio de pago','payment',[['Efectivo','Efectivo'],['Tarjeta','Tarjeta'],['Transferencia','Transferencia']])+select('Documento de demostración','type',[['Boleta electrónica','Boleta electrónica (simulada)'],['Factura electrónica','Factura electrónica (simulada)']])+'<p class="note">Se registrará una venta de práctica. No se transfiere dinero ni se emite un DTE válido.</p>','Registrar venta',f=>{
 const entries=Object.entries(db.cart);if(!entries.length)return err('La venta está vacía.');
 if(entries.some(([id,q])=>!pBy(id)||q<=0||q>pBy(id).stock))return err('Revisa la disponibilidad de stock.');
 const s={id:id('V'),date:date(),payment:f.get('payment'),type:f.get('type'),total:Math.round(total()),items:entries.map(([pid,q])=>({id:pid,name:pBy(pid).name,qty:q,price:pBy(pid).price}))};
 s.items.forEach(x=>{const p=pBy(x.id);p.stock=Math.round((p.stock-x.qty)*1000)/1000;db.moves.push({date:s.date,name:p.name,reason:'Venta '+s.id,qty:-x.qty})});
 db.sales.push(s);db.docs.push({id:id('DEMO'),date:s.date,type:s.type,total:s.total,sale:s.id});db.cart={};save();return 'Venta '+s.id+' registrada por '+money(s.total)+'. Documento simulado, no enviado al SII.';
 })
}
function action(a,idArg,source){
 const focus=source&&source.closest('#cart')?{id:idArg,action:a}:null;
 if(a==='goto-pos')return navigate('pos');
 if(a==='search-clear'){query='';$('#search').value='';drawProducts();$('#search').focus();return}
 if(a==='add')return addCart(idArg,1,focus);
 if(a==='minus')return addCart(idArg,-1,focus);
 if(a==='remove'){delete db.cart[idArg];save();drawCart();$('#search').focus();show('Producto eliminado.');return}
 if(a==='clear-cart'){if(Object.keys(db.cart).length)openDialog('Vaciar venta','<p>¿Deseas quitar todos los productos de la venta actual?</p>','Vaciar',()=>{db.cart={};save();return 'Venta vaciada.'});return}
 if(a==='checkout')return checkout();
 if(a==='view-sale'){const s=db.sales.find(x=>x.id===idArg);if(!s)return;openDialog('Detalle de venta '+esc(s.id),'<p>'+esc(s.date)+' · '+esc(s.payment)+'</p>'+table(['Producto','Cantidad','Precio'],s.items.map(x=>[esc(x.name),x.qty,money(x.price)]))+'<p><strong>Total: '+money(s.total)+'</strong></p><p>Documento de demostración; no tributario.</p>','Cerrar',()=>true);return}
 if(a==='purchase')return openDialog('Registrar ingreso de mercadería',field('Proveedor','supplier')+select('Producto','pid',db.products.map(p=>[p.id,p.name+' ('+p.id+')']))+field('Cantidad recibida','qty','number','min="0.01" step="any"')+field('Costo unitario en CLP','cost','number','min="0" step="1"'),'Registrar compra',f=>{
 const p=pBy(f.get('pid')),q=Number(f.get('qty')),c=Number(f.get('cost')),supplier=f.get('supplier').trim();if(!p||!supplier||q<=0||c<0||!Number.isFinite(q*c))return err('Revisa los campos ingresados.');
 p.stock=Math.round((p.stock+q)*1000)/1000;p.cost=c;db.purchases.push({date:date(),supplier,name:p.name,qty:q,total:Math.round(q*c)});db.moves.push({date:date(),name:p.name,reason:'Compra',qty:q});save();return 'Compra registrada; inventario actualizado.'});
 if(a==='adjust'){const p=pBy(idArg);return openDialog('Ajustar stock de '+esc(p.name),field('Nueva cantidad disponible','qty','number','min="0" step="any" value="'+p.stock+'"')+field('Motivo del ajuste','reason'),'Guardar ajuste',f=>{const q=Number(f.get('qty')),reason=f.get('reason').trim();if(!Number.isFinite(q)||q<0||!reason)return err('Ingresa una cantidad válida y un motivo.');const old=p.stock;p.stock=q;db.moves.push({date:date(),name:p.name,reason:'Ajuste: '+reason,qty:Math.round((q-old)*1000)/1000});save();return 'Existencias actualizadas.'})}
 if(a==='photo'){
 const p=pBy(idArg);if(!p)return;
 return openDialog('Fotografía de '+p.name,photoMarkup(p)+'<label>Seleccionar fotografía (JPG, PNG o WebP)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label><p>La imagen se guardará localmente y se mostrará en la caja.</p>'+(p.photo?'<label class="photo-remove"><input type="checkbox" name="remove"> Quitar fotografía personalizada</label>':''),'Guardar fotografía',async f=>{
 const previous=p.photo;
 try{
  if(f.get('remove'))delete p.photo;else p.photo=await readPhoto(f.get('photo'));
  if(!save()){if(previous)p.photo=previous;else delete p.photo;return err('No hay espacio suficiente para guardar la foto.')}
  return 'Fotografía actualizada.';
 }catch(e){return err(e.message||'No se pudo leer la fotografía.')}
 });
 }
 if(a==='new-product')return openDialog('Nuevo producto',field('Código único','code')+field('Nombre','name')+field('Categoría','cat')+select('Unidad de venta','unit',['unidad','saco','metro','kg','litro','caja','par','galón','rollo'].map(x=>[x,x]))+field('Precio al público (CLP)','price','number','min="1" step="1"')+field('Costo unitario (CLP)','cost','number','min="0" step="1"')+field('Existencia inicial','stock','number','min="0" step="any"')+field('Stock mínimo','min','number','min="0" step="any"')+'<label>Fotografía opcional (JPG, PNG o WebP)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label>','Crear producto',async f=>{
 const p={id:f.get('code').trim().toUpperCase(),name:f.get('name').trim(),cat:f.get('cat').trim(),unit:f.get('unit'),price:Number(f.get('price')),cost:Number(f.get('cost')),stock:Number(f.get('stock')),min:Number(f.get('min'))};if(!p.id||!p.name||!p.cat||pBy(p.id))return err('Revisa los datos; el código debe ser único.');try{const file=f.get('photo');if(file&&file.size)p.photo=await readPhoto(file)}catch(e){return err(e.message||'No se pudo leer la fotografía.')}db.products.push(p);if(!save()){db.products.pop();return err('No hay espacio disponible en el almacenamiento local.')}return 'Producto creado.'});
 if(a==='expense')return openDialog('Registrar egreso',field('Concepto','name')+field('Monto CLP','amount','number','min="1" step="1"'),'Registrar egreso',f=>{let name=f.get('name').trim(),amount=Number(f.get('amount'));if(!name||amount<=0)return err('Revisa los campos.');db.expenses.push({date:date(),name,amount});save();return 'Egreso registrado.'});
 if(a==='person')return openDialog('Agregar colaborador',field('Nombre','name')+select('Cargo','role',['Cajero','Vendedor','Bodeguero','Administrador','Contador','Otro'].map(x=>[x,x])),'Agregar',f=>{let name=f.get('name').trim();if(!name)return err('Ingresa un nombre.');db.people.push({id:id('EMP'),name,role:f.get('role'),active:true});save();return 'Colaborador agregado.'});
 if(a==='toggle-person'){const p=db.people.find(p=>p.id===idArg);if(!p)return;p.active=!p.active;save();render();show('Estado actualizado.');return}
 if(a==='textsize'){db.large=!db.large;save();render();return}
 if(a==='export'){const blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='ferrepos-respaldo-demo.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);show('Archivo de respaldo generado.');return}
 if(a==='reset')return openDialog('Restablecer datos','<p>Esta acción eliminará los registros locales de práctica. Antes puedes exportar un respaldo.</p>','Restablecer',()=>{const theme=db.theme,large=db.large;db=structuredClone(seed);db.theme=theme;db.large=large;save();return 'Datos de práctica restablecidos.'});
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.nav)return navigate(b.dataset.nav);
 if(b.dataset.cat){category=b.dataset.cat;document.querySelectorAll('[data-cat]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.cat===category)));drawProducts();return}
 if(b.dataset.action)action(b.dataset.action,b.dataset.id,b);
});
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;drawProducts()}});
document.addEventListener('change',e=>{if(e.target.id==='theme-select'||e.target.id==='settings-theme'){setTheme(e.target.value);if(page==='settings')$('#settings-theme').value=db.theme;return}if(e.target.classList.contains('quantity')){const p=pBy(e.target.dataset.id),q=Number(e.target.value);if(!p||!Number.isFinite(q)||q<=0||q>p.stock){show('Ingresa una cantidad mayor que cero y no superior al stock.');drawCart({id:e.target.dataset.id,action:'input'});return}db.cart[p.id]=Math.round(q*1000)/1000;save();drawCart({id:p.id,action:'input'});show('Cantidad actualizada.')}});
$('#dialog-form').addEventListener('submit',async e=>{
 e.preventDefault();const submit=$('#dialog-submit'),cancel=$('#cancel');if(submit.disabled)return;
 submit.disabled=true;cancel.disabled=true;
 try{const result=await dlgFn?.(new FormData(e.target));if(result===false)return;$('#dialog').close();render();$('#main').focus();if(typeof result==='string')show(result)}
 catch(e){err('No se pudo completar la operación. Intenta nuevamente.')}
 finally{submit.disabled=false;cancel.disabled=false}
});
$('#dialog').addEventListener('cancel',e=>{if($('#dialog-submit').disabled)e.preventDefault()});
$('#cancel').addEventListener('click',()=>$('#dialog').close());
$('#textsize').addEventListener('click',()=>action('textsize'));
function connection(){ $('#connection').textContent=navigator.onLine?'En línea · modo local':'Sin conexión · modo local';}
window.addEventListener('online',connection);window.addEventListener('offline',connection);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;$('#install').hidden=false});
$('#install').addEventListener('click',async()=>{if(!installEvent)return;await installEvent.prompt();installEvent=null;$('#install').hidden=true});
if('serviceWorker' in navigator&&location.protocol!=='file:'){navigator.serviceWorker.register('./sw.js').catch(()=>show('No se pudo habilitar la instalación sin conexión.'))}
connection();render();
