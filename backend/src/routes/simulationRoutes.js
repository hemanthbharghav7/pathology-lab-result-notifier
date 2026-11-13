const express = require('express');
const router = express.Router();
const simulationController = require('../controllers/simulationController');

router.post('/dfa', simulationController.simulateDfaEndpoint);
router.post('/regex', simulationController.simulateRegexEndpoint);
router.post('/verify', simulationController.simulateVerificationEndpoint);
router.post('/classify', simulationController.simulateClassificationEndpoint);
router.post('/dispatch', simulationController.simulateDispatchEndpoint);

module.exports = router;

