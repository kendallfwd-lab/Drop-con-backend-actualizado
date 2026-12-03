import { useState } from 'react';
import { Check, ImagePlus, Loader2, Send, Sparkles, X } from 'lucide-react';
import { adminRequest } from '../api/adminApi.js';
import LightningMascot from './LightningMascot.jsx';
import '../styles/product-upload.css';

const money = value => new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', maximumFractionDigits: 0 }).format(Number(value || 0));
const initialDraft = { name: '', category: 'Audio', priceCRC: '', quantity: '', sku: '', image: '', images: [], description: '' };

export default function ProductStudio({ product = null, onClose, onSaved, onManual }) {
  const [form, setForm] = useState(() => product ? { ...initialDraft, ...product, images: Array.isArray(product.gallery) ? product.gallery.map(item => item?.image || item).filter(Boolean) : product.image ? [product.image] : [] } : initialDraft);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([{ role: 'assistant', text: 'Hola, soy la IA de Drop Zone. Vamos a crear un producto. Cual es el nombre del producto que queres agregar?' }]);
  const [busy, setBusy] = useState(false);
  const update = (key, value) => setForm(current => ({ ...current, [key]: value }));
  const chooseImages = event => {
    const files = [...(event.target.files || [])].filter(file => file.type.startsWith('image/') && file.size <= 2 * 1024 * 1024);
    Promise.all(files.map(file => new Promise(resolve => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.readAsDataURL(file); }))).then(images => setForm(current => ({ ...current, image: current.image || images[0] || '', images: [...current.images, ...images].slice(0, 8) })));
    event.target.value = '';
  };
  const send = async event => {
    event.preventDefault();
    const text = message.trim();
    if (!text) return;
    setMessages(current => [...current, { role: 'user', text }]);
    setMessage(''); setBusy(true);
    try {
      const draft = {
        name: form.name,
        category: form.category,
        priceCRC: form.priceCRC,
        quantity: form.quantity,
        sku: form.sku,
        description: form.description,
      };
      const images = Array.isArray(form.images) ? form.images : [];
      const result = await adminRequest('/products/ai/draft', { method: 'POST', body: JSON.stringify({ message: text, draft, imageCount: images.length || (form.image ? 1 : 0) }) });
      if (result.changes && Object.keys(result.changes).length) setForm(current => ({ ...current, ...result.changes }));
      const details = result.updatedFields?.length ? ` Actualice: ${result.updatedFields.join(', ')}.` : '';
      setMessages(current => [...current, { role: 'assistant', text: `${result.message || 'Revise el borrador.'}${details} ${result.nextQuestion || ''}`.trim() }]);
    } catch (error) { setMessages(current => [...current, { role: 'assistant', error: true, text: error.message || 'No fue posible preparar el borrador con IA.' }]); }
    finally { setBusy(false); }
  };
  const save = async () => {
    const images = form.images.length ? form.images : (form.image ? [form.image] : []);
    if (!form.name.trim() || !form.sku.trim() || !images.length || Number(form.priceCRC) < 0 || !Number.isInteger(Number(form.quantity))) { setMessages(current => [...current, { role: 'assistant', error: true, text: 'Faltan nombre, fotos, precio, SKU y existencias.' }]); return; }
    setBusy(true);
    try { if (product?.id) await adminRequest(`/products/${product.id}`, { method: 'PATCH', body: JSON.stringify({ name: form.name.trim(), category: form.category.trim(), priceCRC: Number(form.priceCRC), image: images[0], gallery: images, description: form.description.trim() }) }); else await adminRequest('/products/gallery', { method: 'POST', body: JSON.stringify({ ...form, image: images[0], images, priceCRC: Number(form.priceCRC), quantity: Number(form.quantity) }) }); onSaved?.(product ? 'Producto actualizado con su galeria y descripcion.' : 'Producto guardado con su galeria en el catalogo publico.'); }
    catch (error) { setMessages(current => [...current, { role: 'assistant', error: true, text: error.message }]); }
    finally { setBusy(false); }
  };
  const fields = [['name', 'Nombre del producto', 'text'], ['category', 'Categoría', 'text'], ['priceCRC', 'Precio CRC', 'number'], ['quantity', 'Existencias', 'number'], ['sku', 'SKU', 'text'], ['image', 'Foto URL persistente', 'url'], ['description', 'Descripción comercial', 'text']];
  return <div className="dz-modal-backdrop dz-product-studio-backdrop"><section className="dz-product-studio" aria-labelledby="product-studio-title">
    <header><div><span className="dz-studio-eyebrow"><Sparkles size={14}/> DROP ZONE AI PRODUCT STUDIO</span><h2 id="product-studio-title">Crear producto con IA</h2><p>Conversa con la IA o completá los campos: ambos actualizan la misma vista previa.</p></div><button className="dz-icon-close" onClick={onClose} aria-label="Cerrar"><X size={19}/></button></header>
    <div className="dz-product-studio-grid"><section className="dz-product-chat"><div className="dz-product-chat-messages">{messages.map((item, index) => <div key={index} className={`dz-product-message ${item.role}${item.error ? ' error' : ''}`}>{item.role === 'assistant' && <LightningMascot size="tiny"/>}<p>{item.text}</p></div>)}</div><form onSubmit={send} className="dz-product-compose"><textarea value={message} onChange={event => setMessage(event.target.value)} placeholder="Ej.: Control DualSense PS5, Gaming, ₡35.000, SKU DZ-PS5-DUALSENSE, 20 unidades..."/><button disabled={busy || !message.trim()} aria-label="Enviar">{busy ? <Loader2 className="spin" size={17}/> : <Send size={17}/>}</button></form></section>
      <section className="dz-product-preview"><div className="dz-product-preview-head"><b>Vista previa pública</b><span>{form.images.length || (form.image ? 1 : 0)} imágenes</span></div><article className="dz-product-card-preview"><div className="dz-product-image-preview">{form.image ? <img src={form.image} alt={form.name || 'Producto'}/> : <ImagePlus size={32}/>}</div><small>{form.category.toUpperCase()}</small><h3>{form.name || 'Nombre del producto'}</h3><strong>{form.priceCRC ? money(form.priceCRC) : '₡0'}</strong><span className="dz-product-arrow">→</span></article><div className="dz-product-fields">{fields.map(([key, label, type]) => <label key={key}>{label}<input type={type} value={form[key]} onChange={event => update(key, event.target.value)} min={type === 'number' ? 0 : undefined}/></label>)}<label className="dz-product-file-label">Elegir fotos desde archivos<input type="file" multiple accept="image/png,image/jpeg,image/webp" onChange={chooseImages}/><span><ImagePlus size={15}/> Seleccionar imágenes</span></label>{form.images.length > 0 && <div className="dz-product-image-list">{form.images.map((image, index) => <button type="button" key={`${image.slice(0, 32)}-${index}`} onClick={() => update('image', image)} className={form.image === image ? 'active' : ''}><img src={image} alt={`Imagen ${index + 1}`}/><small>{index + 1}</small></button>)}</div>}</div></section></div>
    <footer><button type="button" className="dz-secondary-btn" onClick={onManual}>Formulario manual</button><span/><button type="button" className="dz-primary-btn" onClick={save} disabled={busy}><Check size={15}/> {product ? 'Guardar cambios' : 'Guardar y publicar'}</button></footer>
  </section></div>;
}
