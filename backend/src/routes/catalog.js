import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

router.get('/products', async (_req, res, next) => {
  try {
    const [items] = await pool.execute(`
      SELECT p.id, p.name, p.category, p.price_crc AS priceCRC, p.image, p.gallery, p.variants, p.features,
        p.description AS shortDescription, p.featured, p.display_order AS displayOrder,
        i.sku, i.quantity AS stock
      FROM products p
      LEFT JOIN inventory_items i ON i.product_id = p.id
      WHERE p.active=1
      ORDER BY p.featured DESC, p.display_order, p.name
    `);
    res.json(items.map(item => { let images = []; let savedVariants = []; let features = []; try { images = item.gallery ? JSON.parse(item.gallery) : []; } catch {} try { savedVariants = item.variants ? JSON.parse(item.variants) : []; } catch {} try { features = item.features ? JSON.parse(item.features) : []; } catch {} const gallery = images.map((image, index) => ({ name: `Vista ${index + 1}`, image: image?.image || image })); const colors = savedVariants.length ? savedVariants.map((variant, index) => ({ name: (/imagen|chatgpt|copia|captura/i.test(String(variant.name || '')) ? `Color ${index + 1}` : (variant.name || `Color ${index + 1}`)), image: variant.image, hex: variant.hex || ['#f4f4f5','#7c3aed','#dc2626','#2563eb','#ec4899','#18181b','#64748b','#38bdf8'][index % 8] })) : gallery.map((item, index) => ({ name: `Color ${index + 1}`, image: item.image, hex: ['#f4f4f5','#7c3aed','#dc2626','#2563eb','#ec4899','#18181b','#64748b','#38bdf8'][index % 8] })); const variants = savedVariants.some(variant => Number.isFinite(Number(variant.priceCRC))) ? savedVariants : []; return { ...item, gallery, colors: colors.length > 1 ? colors : [], colorConfigurable: colors.length > 1, variants, features, priceCRC: Number(item.priceCRC), featured: Boolean(item.featured), stock: Number(item.stock ?? 0) }; }));
  } catch (error) { next(error); }
});

export default router;
