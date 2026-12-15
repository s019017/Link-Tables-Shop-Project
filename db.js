// =====================================================================
// db.js – the DATABASE file of our online shop (14 Dec, Session 1)
// ---------------------------------------------------------------------
//   1. Opens (or creates) the database file shop.db
//   2. Switches on foreign key checks
//   3. Creates EVERY table from schema.sql (DDL)               (NEW)
//   4. Adds starter data, only when each table is EMPTY       (NEW: customers and orders)
//   5. Shares db with the models using module.exports
// =====================================================================
const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

// Open shop.db in the same folder as this file. If it does not exist, SQLite creates it.
const db = new Database(path.join(__dirname, 'shop.db'));

// Check every FOREIGN KEY. better-sqlite3 switches this on already,
// but plain SQLite (e.g. the sqlite3 command line) has it OFF by default.
db.pragma('foreign_keys = ON');

// Run every CREATE TABLE in schema.sql. IF NOT EXISTS = only the first time,
// so the 3 new tables are added to your old shop.db and your products are kept.
db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

// How many rows does a table have?
const count = (table) => db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;

// ---------------------------------------------------------------------
// Starter products (the same 4 as before)
// ---------------------------------------------------------------------
if (count('products') === 0) {
  const add = db.prepare('INSERT INTO products (name, price, category, stock) VALUES (?, ?, ?, ?)');
  add.run('Webcam HD',      24.99, 'video',       10);   // id 1
  add.run('USB Cable',      4.99,  'accessories', 50);   // id 2
  add.run('Wireless Mouse', 14.5,  'accessories', 0);    // id 3
  add.run('Monitor 24"',    129,   'screens',     5);    // id 4
}

// ---------------------------------------------------------------------
// NEW: starter customers, orders and order items
// ORDER MATTERS: a row can only point to a row that already exists,
// so customers first, then orders, then order_items.
// ---------------------------------------------------------------------
if (count('customers') === 0) {
  const addCustomer = db.prepare('INSERT INTO customers (name, email) VALUES (?, ?)');
  addCustomer.run('Amira Khan',  'amira@example.com');   // id 1
  addCustomer.run('Ben Jones',   'ben@example.com');     // id 2
  addCustomer.run('Chloe Smith', 'chloe@example.com');   // id 3 (no orders yet)

  const addOrder = db.prepare('INSERT INTO orders (customer_id, order_date) VALUES (?, ?)');
  addOrder.run(1, '2026-12-01');   // order 1 for Amira
  addOrder.run(2, '2026-12-03');   // order 2 for Ben

  const addItem = db.prepare('INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)');
  //           order  product  quantity  price paid
  addItem.run(1,     2,       2,        4.99);    // order 1: 2 × USB Cable
  addItem.run(1,     1,       1,        24.99);   // order 1: 1 × Webcam HD
  addItem.run(2,     4,       1,        129);     // order 2: 1 × Monitor 24"
}

module.exports = db;
