import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

function parseProducts(value) {
  if (Array.isArray(value)) return value;
  try { return JSON.parse(value || '[]'); } catch { return []; }
}

router.get('/active', async (_req, res, next) => {
  try {
    const [rows] = await pool.execute(`SELECT id,legacy_key AS legacyKey,template_key AS templateKey,headline,description,
      secondary_text AS secondaryText,price_label AS priceLabel,button_text AS buttonText,image_url AS imageUrl,image_alt AS imageAlt,image_gallery AS imageGallery,
      product_ids AS productIds,price_crc AS priceCRC,promotion_type AS promotionType,placement,action_type AS actionType,sort_order AS sortOrder,source
      FROM promotions WHERE active=1 AND status='published' AND starts_at<=CURRENT_DATE() AND ends_at>=CURRENT_DATE()
      ORDER BY sort_order ASC, published_at DESC, id ASC`);
    // Una promoción administrada reemplaza el bloque estático con su mismo legacyKey.
    // Esto mantiene drafts, pausadas y archivadas fuera del escaparate hasta publicar.
    const [hidden] = await pool.execute("SELECT legacy_key AS legacyKey FROM promotions WHERE source='migrated' AND legacy_key IS NOT NULL");
    res.json({ items: rows.map((row) => ({ ...row, productIds: parseProducts(row.productIds), imageGallery: parseProducts(row.imageGallery), priceCRC: row.priceCRC == null ? null : Number(row.priceCRC) })), hiddenLegacyKeys: hidden.map((row) => row.legacyKey) });
  } catch (error) { next(error); }
});

export default router;
