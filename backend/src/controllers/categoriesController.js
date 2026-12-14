import { pool } from '../config/db.js';
import { AppError, sendSuccess } from '../utils/response.js';

export async function listCategories(_req, res, next) {
  try {
    const [rows] = await pool.query('SELECT id, name_id, name_en FROM categories ORDER BY id ASC');
    return sendSuccess(res, rows);
  } catch (err) {
    return next(err);
  }
}

export async function createCategory(req, res, next) {
  try {
    const { name_id, name_en } = req.body;
    const [result] = await pool.query(
      'INSERT INTO categories (name_id, name_en) VALUES (?, ?)',
      [name_id.trim(), name_en.trim()]
    );
    const [rows] = await pool.query('SELECT id, name_id, name_en FROM categories WHERE id = ?', [
      result.insertId,
    ]);
    return sendSuccess(res, rows[0], 201);
  } catch (err) {
    return next(err);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { name_id, name_en } = req.body;
    const [result] = await pool.query(
      'UPDATE categories SET name_id = ?, name_en = ? WHERE id = ?',
      [name_id.trim(), name_en.trim(), id]
    );
    if (result.affectedRows === 0) {
      throw new AppError('Kategori tidak ditemukan.', 404, 'CATEGORY_NOT_FOUND');
    }
    const [rows] = await pool.query('SELECT id, name_id, name_en FROM categories WHERE id = ?', [
      id,
    ]);
    return sendSuccess(res, rows[0]);
  } catch (err) {
    return next(err);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    const id = Number(req.params.id);
    const [[{ count }]] = await pool.query(
      'SELECT COUNT(*) AS count FROM events WHERE category_id = ?',
      [id]
    );
    if (count > 0) {
      throw new AppError(
        'Kategori tidak dapat dihapus karena masih digunakan oleh kegiatan.',
        409,
        'CATEGORY_IN_USE'
      );
    }

    const [result] = await pool.query('DELETE FROM categories WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      throw new AppError('Kategori tidak ditemukan.', 404, 'CATEGORY_NOT_FOUND');
    }
    return sendSuccess(res, { deleted: true });
  } catch (err) {
    return next(err);
  }
}
