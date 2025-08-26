// routes/itemRoutes.js
const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');
// const auth = require('../middlewares/authMiddleware');

// ===================== Item Routes =====================

// Get all items
router.get('/', itemController.getItems);

// Add new item
router.post('/', itemController.addItem);

// ✅ Profit by role (must come before /:id)
router.get('/profit-by-role', itemController.getProfitByRole);

// Get single item by ID
router.get('/:id', itemController.getItemById);

// Update item by ID
router.put('/:id', itemController.updateItem);

// Delete item by ID
router.delete('/:id', itemController.deleteItem);

module.exports = router;
