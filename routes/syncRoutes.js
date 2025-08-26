const express = require('express');
const router = express.Router();
const syncController = require('../controllers/syncController');
const auth = require('../middlewares/authMiddleware');

router.post('/', auth, syncController.syncOffline);

module.exports = router;
