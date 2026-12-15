// =====================================================================
// models/productModel.js – MODEL: every SQL query for products
// ---------------------------------------------------------------------
// The model is the ONLY file that talks to the database about products.
// It knows nothing about req or res: it takes values and gives back data.
// The routes call it, e.g.  Product.findById(3)
// =====================================================================
const db = require('../db');

/** @returns {Object[]} every product */
function findAll() {
  return db.prepare('SELECT * FROM products').all();
}

/** @returns {Object|undefined} one product, or undefined if no product has this id */
function findById(id) {
  return db.prepare('SELECT * FROM products WHERE id = ?').get(id);
}

/** Adds a product. @returns {Object} the new product, with its new id */
function create({ name, price, category, stock = 0 }) {
  const info = db
    .prepare('INSERT INTO products (name, price, category, stock) VALUES (?, ?, ?, ?)')
    .run(name.trim(), price, category.trim(), stock);
  return findById(info.lastInsertRowid);
}

/** Changes a product. @returns {Object|undefined} the product, or undefined if not found */
function update(id, { name, price, category, stock = 0 }) {
  const info = db
    .prepare('UPDATE products SET name = ?, price = ?, category = ?, stock = ? WHERE id = ?')
    .run(name.trim(), price, category.trim(), stock, id);
  return info.changes === 0 ? undefined : findById(id);
}

/** Deletes a product. @returns {boolean} true if a product was deleted */
function remove(id) {
  return db.prepare('DELETE FROM products WHERE id = ?').run(id).changes > 0;
}

/** @returns {{name: string}[]} each category once, A to Z (for the drop-down menu) */
function findCategories() {
  return db.prepare('SELECT DISTINCT category AS name FROM products ORDER BY category').all();
}

module.exports = { findAll, findById, create, update, remove, findCategories };
