const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('user'));

router.get('/stores', userController.getStores);
router.post('/ratings', userController.submitRating);
router.put('/ratings/:storeId', userController.updateRating);

module.exports = router;
