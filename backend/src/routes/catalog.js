import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

router.get('/products', async (_req, res, next) => {
  try {
    const [items] = await pool.execute(`
      SELECT p.id, p.name, p.category, p.price_crc AS priceCRC, p.image, p.gallery,
        p.description AS shortDescription, p.featured, p.display_order AS displayOrder,
        i.sku, i.quantity AS stock
      FROM products p
      LEFT JOIN inventory_items i ON i.product_id = p.id
      WHERE p.active=1
      ORDER BY p.featured DESC, p.display_order, p.name
    `);
    res.json(items.map(item => { let images = []; try { images = item.gallery ? JSON.parse(item.gallery) : []; } catch {} return { ...item, gallery: images.map((image, index) => ({ name: `Vista ${index + 1}`, image })), priceCRC: Number(item.priceCRC), featured: Boolean(item.featured), stock: Number(item.stock ?? 0) }; }));
  } catch (error) { next(error); }
});

export default router;
