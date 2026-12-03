import { useState } from 'react';
import { Check, ImagePlus, Loader2, Send, Sparkles, X } from 'lucide-react';
import { adminRequest } from '../api/adminApi.js';
import LightningMascot from './LightningMascot.jsx';
import '../styles/product-upload.css';

const money = value => new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', maximumFractionDigits: 0 }).format(Number(value || 0));

export default function ProductStudio({ onClose, onSaved, onManual }) {
  const [form, setForm] = useState({ name: '', category: 'Audio', priceCRC: '', quantity: '', sku: '', image: '', description: '' });
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([{ role: 'assistant', text: '¡Hola! Soy el Product Studio de Drop Zone. Decime el nombre, precio, existencias y foto; luego revisá la vista previa y autorizá la publicación.' }]);
  const [busy, setBusy] = useState(false);
  const update = (key, value) => setForm(current => ({ ...current, [key]: value }));
  const chooseImage = event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 2 * 1024 * 1024) {
      setMessages(current => [...current, { role: 'assistant', text: 'Elegí una imagen PNG, JPG o WebP de máximo 2 MB.' }]);
      event.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => update('image', String(reader.result));
    reader.readAsDataURL(file);
  };
  const send = async event => { event.preventDefault(); const text = message.trim(); if (!text) return; setMessages(current => [...current, { role: 'user', text }]); setMessage(''); setBusy(true); try { const result = await adminRequest('/assistant/query', { method: 'POST', body: JSON.stringify({ message: text }) }); setMessages(current => [...current, { role: 'assistant', text: result.answer || 'Preparé la información. Revisá los campos antes de guardar.' }]); } catch { setMessages(current => [...current, { role: 'assistant', text: 'Podés continuar manualmente y guardar el producto desde la vista previa.' }]); } finally { setBusy(false); } };
  const save = async () => { if (!form.name.trim() || !form.sku.trim() || !form.image.trim() || Number(form.priceCRC) < 0 || !Number.isInteger(Number(form.quantity))) { setMessages(current => [...current, { role: 'assistant', text: 'Faltan datos obligatorios: nombre, foto, precio, SKU y existencias.' }]); return; } setBusy(true); try { await adminRequest('/products', { method: 'POST', body: JSON.stringify({ ...form, priceCRC: Number(form.priceCRC), quantity: Number(form.quantity) }) }); onSaved?.('Producto guardado y publicado en el catálogo público.'); } catch (error) { setMessages(current => [...current, { role: 'assistant', text: error.message }]); } finally { setBusy(false); } };
  const fields = [['name', 'Nombre del producto', 'text'], ['category', 'Categoría', 'text'], ['priceCRC', 'Precio CRC', 'number'], ['quantity', 'Existencias', 'number'], ['sku', 'SKU', 'text'], ['image', 'Foto URL persistente', 'url'], ['description', 'Descripción comercial', 'text']];
  return <div className="dz-modal-backdrop dz-product-studio-backdrop"><section className="dz-product-studio" aria-labelledby="product-studio-title"><header><div><span className="dz-studio-eyebrow"><Sparkles size={14}/> DROP ZONE AI PRODUCT STUDIO</span><h2 id="product-studio-title">Crear producto con IA</h2><p>La IA prepara el contenido; vos confirmás precio, imagen y publicación.</p></div><button className="dz-icon-close" onClick={onClose} aria-label="Cerrar"><X size={19}/></button></header><div className="dz-product-studio-grid"><section className="dz-product-chat"><div className="dz-product-chat-messages">{messages.map((item, index) => <div key={index} className={`dz-product-message ${item.role}`}>{item.role === 'assistant' && <LightningMascot size="tiny"/>}<p>{item.text}</p></div>)}</div><form onSubmit={send} className="dz-product-compose"><textarea value={message} onChange={event => setMessage(event.target.value)} placeholder="Ej.: agregá AirPods Max, ₡35.000, 10 unidades..."/><button disabled={busy || !message.trim()} aria-label="Enviar">{busy ? <Loader2 className="spin" size={17}/> : <Send size={17}/>}</button></form></section><section className="dz-product-preview"><div className="dz-product-preview-head"><b>Vista previa pública</b><span>{form.quantity || 0} unidades</span></div><article className="dz-product-card-preview"><div className="dz-product-image-preview">{form.image ? <img src={form.image} alt={form.name || 'Producto'}/> : <ImagePlus size={32}/>}</div><small>{form.category.toUpperCase()}</small><h3>{form.name || 'Nombre del producto'}</h3><strong>{form.priceCRC ? money(form.priceCRC) : '₡0'}</strong><span className="dz-product-arrow">→</span></article><div className="dz-product-fields">{fields.map(([key, label, type]) => <label key={key}>{label}<input type={type} value={form[key]} onChange={event => update(key, event.target.value)} min={type === 'number' ? 0 : undefined}/></label>)}<label className="dz-product-file-label">Elegir foto desde archivos<input type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseImage}/><span><ImagePlus size={15}/> Seleccionar imagen</span></label></div></section></div><footer><button className="dz-secondary-btn" onClick={onManual}>Formulario manual</button><span/><button className="dz-primary-btn" onClick={save} disabled={busy}><Check size={15}/> Guardar y publicar</button></footer></section></div>;
}
