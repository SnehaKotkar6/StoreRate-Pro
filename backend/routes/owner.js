const express = require('express');
const router = express.Router();
const ownerController = require('../controllers/ownerController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('store_owner'));

router.get('/dashboard', ownerController.getDashboard);
router.get('/stores/:storeId/raters', ownerController.getStoreRaters);

module.exports = router;
