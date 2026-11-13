const express = require('express');
const router = express.Router();
const handlerController = require('../controllers/handlerController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleCheck');

router.get('/', handlerController.getHandlers);
router.get('/:id', handlerController.getHandlerById);
router.patch('/:id/availability', authenticate, handlerController.updateAvailability);
router.patch('/:id/capacity', authenticate, requireRole('admin', 'handler'), handlerController.updateCapacity);
router.get('/:id/dashboard', authenticate, handlerController.getHandlerDashboardStats);

module.exports = router;

