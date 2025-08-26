const express = require('express');
const router = express.Router();
const transferController = require('../controllers/transferController');
const auth = require('../middlewares/authMiddleware');

router.post('/', auth, transferController.transferStock);

module.exports = router;
