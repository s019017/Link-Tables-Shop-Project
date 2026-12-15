// =====================================================================
// routes/products.js – PRODUCT ROUTES (14 Dec, Session 1 finished example)
// ---------------------------------------------------------------------
// NEW: no SQL in this file any more. Every query is in models/productModel.js.
//   The ROUTE reads the request, checks it and sends the response.
//   The MODEL talks to the database.
//
//   GET    /api/products       -> list of products (?category=  ?sort=)
//   GET    /api/products/:id   -> one product
//   POST   /api/products       -> add a new product
//   PUT    /api/products/:id   -> change a product
//   DELETE /api/products/:id   -> remove a product
// =====================================================================
const express = require('express');
const Product = require('../models/productModel');      // NEW: the model, instead of db
const { validateProduct } = require('../validation');

const router = express.Router();

/**
 * Converts a route parameter into a whole number.
 * @param {string} value - The text taken from the URL.
 * @returns {number|null} The number, or null if it is not a whole number.
 */
function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) ? id : null;
}

// GET /api/products -> all products (with optional filter and sort)
router.get('/', (req, res) => {
  const { category, sort } = req.query;
  const allProducts = Product.findAll();

  let result = category ? allProducts.filter(p => p.category === category) : allProducts;
  if (sort === 'price') result = [...result].sort((a, b) => a.price - b.price);
  if (sort === 'name') result = [...result].sort((a, b) => a.name.localeCompare(b.name));

  res.json(result);
});

// GET /api/products/:id -> one product
router.get('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'id must be a whole number' });
  }

  const product = Product.findById(id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(product);
});

// POST /api/products -> add a new product
router.post('/', (req, res) => {
  const error = validateProduct(req.body);
  if (error) {
    return res.status(400).json({ error });
  }
  res.status(201).json(Product.create(req.body));
});

// PUT /api/products/:id -> change a product
router.put('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'id must be a whole number' });
  }

  const error = validateProduct(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const product = Product.update(id, req.body);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(product);
});

// DELETE /api/products/:id -> remove a product
router.delete('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'id must be a whole number' });
  }

  if (!Product.remove(id)) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json({ message: 'Product deleted', id });
});

module.exports = router;
