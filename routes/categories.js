// =====================================================================
// routes/categories.js – CATEGORY ROUTE
// ---------------------------------------------------------------------
//   GET /api/categories -> each category name ONCE, for the drop-down menu
// NEW: the SQL moved into models/productModel.js (findCategories).
// =====================================================================
const express = require('express');
const Product = require('../models/productModel');

const router = express.Router();

router.get('/', (req, res) => {
  res.json(Product.findCategories());
});

module.exports = router;
