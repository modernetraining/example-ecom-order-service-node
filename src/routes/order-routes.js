'use strict';

var router = require('express').Router();
var orderController = require('../controllers/order-controller');

router.post('/', orderController.createOrder);
router.get('/:id', orderController.getOrder);

module.exports = router;
