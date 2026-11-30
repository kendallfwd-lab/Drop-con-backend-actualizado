import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { pool } from '../db.js';
import { validEmail, validPositiveInteger } from '../services/validation.js';

const router=Router();
router.post('/orders',async(req,res,next)=>{
  const {customerName,customerEmail,phone,items,privacyAccepted,termsAccepted,marketingAccepted,idempotencyKey}=req.body;
  const name=String(customerName||'').trim();const email=String(customerEmail||'').trim().toLowerCase();
  if(name.length<2||name.length>140||!validEmail(email)||!Array.isArray(items)||items.length<1||items.length>20||!privacyAccepted||!termsAccepted||!String(idempotencyKey||'').match(/^[A-Za-z0-9_-]{16,80}$/))return res.status(400).json({message:'Revisá tus datos, los productos, la aceptación de privacidad y términos, y vuelve a enviar el pedido.'});
  if(phone&&String(phone).length>40)return res.status(400).json({message:'El teléfono supera el largo permitido.'});
  const quantities=items.map(line=>({productId:String(line.productId||''),quantity:Number(line.quantity)}));
  if(quantities.some(line=>!line.productId||!validPositiveInteger(line.quantity)||line.quantity>99))return res.status(400).json({message:'Cada producto debe tener una cantidad válida.'});
  const c=await pool.getConnection();
  try{
    const [[existing]]=await c.execute('SELECT o.id,o.code,o.total_crc AS totalCRC,o.status FROM order_idempotency k JOIN orders o ON o.id=k.order_id WHERE k.idempotency_key=?',[idempotencyKey]);
    if(existing)return res.status(200).json({...existing,replayed:true});
    await c.beginTransaction();
    const [[oldCustomer]]=await c.execute('SELECT id FROM customers WHERE email=? FOR UPDATE',[email]);let customerId=oldCustomer?.id;
    if(customerId)await c.execute('UPDATE customers SET name=?,phone=? WHERE id=?',[name,String(phone||'').slice(0,40)||null,customerId]);
    else {const [customer]=await c.execute('INSERT INTO customers(name,email,phone) VALUES(?,?,?)',[name,email,String(phone||'').slice(0,40)||null]);customerId=customer.insertId}
    const orderItems=[];let total=0;
    for(const line of quantities){const [[product]]=await c.execute('SELECT id,name,price_crc AS priceCRC FROM products WHERE id=? AND active=1',[line.productId]);if(!product)throw Object.assign(new Error('Uno de los productos no está disponible.'),{status:400});total+=Number(product.priceCRC)*line.quantity;orderItems.push({...line,product})}
    const year=Number(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Costa_Rica',year:'numeric'}).format(new Date()));
    await c.execute('INSERT INTO order_sequences(year_num,last_seq) VALUES(?,LAST_INSERT_ID(1049)) ON DUPLICATE KEY UPDATE last_seq=LAST_INSERT_ID(last_seq+1)',[year]);
    const [[sequence]]=await c.execute('SELECT LAST_INSERT_ID() AS sequence');const code=`DZ-${String(sequence.sequence).padStart(4,'0')}`;const id=randomUUID();
    await c.execute("INSERT INTO orders(id,code,customer_id,customer_name,customer_email,total_crc,status) VALUES(?,?,?,?,?,?,'Pendiente')",[id,code,customerId,name,email,total]);
    await c.execute('INSERT INTO order_idempotency(idempotency_key,order_id) VALUES(?,?)',[idempotencyKey,id]);
    for(const line of orderItems)await c.execute('INSERT INTO order_items(order_id,product_id,product_name,quantity,unit_price_crc) VALUES(?,?,?,?,?)',[id,line.productId,line.product.name,line.quantity,line.product.priceCRC]);
    const version=process.env.PRIVACY_POLICY_VERSION||'2026-11-draft';
    for(const [type,accepted] of [['privacy',true],['terms',true],['marketing',Boolean(marketingAccepted)]])await c.execute('INSERT INTO data_consents(customer_email,consent_type,policy_version,accepted,source) VALUES(?,?,?,?,?)',[email,type,version,accepted,'storefront-checkout']);
    await c.commit();
    const webhook=process.env.N8N_ORDER_WEBHOOK_URL;
    if(webhook&&process.env.N8N_ORDER_WEBHOOK_SECRET)fetch(webhook,{method:'POST',headers:{'Content-Type':'application/json','x-dropzone-hook-secret':process.env.N8N_ORDER_WEBHOOK_SECRET},body:JSON.stringify({event:'order.created',order:{id,code,totalCRC:total,status:'Pendiente',customerName:name,customerEmail:email,items:orderItems.map(line=>({name:line.product.name,quantity:line.quantity}))}}),signal:AbortSignal.timeout(5000)}).catch(error=>console.error('No se pudo notificar a n8n:',error.message));
    res.status(201).json({id,code,totalCRC:total,status:'Pendiente'});
  }catch(error){await c.rollback();if(error.code==='ER_DUP_ENTRY'){const [[replay]]=await pool.execute('SELECT o.id,o.code,o.total_crc AS totalCRC,o.status FROM order_idempotency k JOIN orders o ON o.id=k.order_id WHERE k.idempotency_key=?',[idempotencyKey]);if(replay)return res.json({...replay,replayed:true})}next(error)}finally{c.release()}
});
export default router;
