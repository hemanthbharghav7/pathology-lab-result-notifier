const express = require('express');
const router = express.Router();
const testController = require('../controllers/testController');

router.get('/run', testController.runTestsEndpoint);
router.post('/run', testController.runTestsEndpoint);

module.exports = router;

