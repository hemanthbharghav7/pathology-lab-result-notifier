const express = require('express');
const router = express.Router();
const routingController = require('../controllers/routingController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleCheck');

router.get('/rules', routingController.getRoutingRules);
router.post('/rules', authenticate, requireRole('admin'), routingController.createRoutingRule);
router.patch('/rules/:id', authenticate, requireRole('admin'), routingController.updateRoutingRule);
router.delete('/rules/:id', authenticate, requireRole('admin'), routingController.deleteRoutingRule);
router.get('/waiting-queue', routingController.getWaitingQueue);
router.get('/escalations', routingController.getEscalations);
router.post('/reassign-queue', authenticate, requireRole('admin'), routingController.reassignWaitingQueue);

module.exports = router;

