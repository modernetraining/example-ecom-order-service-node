'use strict';

var ApiResponse = require('@example-ecom/common').ApiResponse;
var schemas = require('@example-ecom/common').schemas;
var idUtils = require('@example-ecom/common').idUtils;
var db = require('../models');
var fraudClient = require('../clients/fraud-client');
var rabbitmq = require('../config/rabbitmq');
var logger = require('../config/logger');

function createOrder(req, res, next) {
  var validation = schemas.orderRequestSchema.validate(req.body);
  if (validation.error) {
    return res.status(400).json(ApiResponse.error(validation.error.message));
  }

  var customerId = req.body.customerId;
  var items = req.body.items;
  var totalAmount = 0;

  // Calculate total (simplified - in reality would look up product prices)
  items.forEach(function(item) {
    totalAmount += item.quantity * 10; // placeholder price
  });

  logger.info('Creating order for customer: ' + customerId);

  // Step 1: Fraud check
  fraudClient.checkFraud(customerId, totalAmount)
    .then(function(fraudResponse) {
      if (fraudResponse.data && fraudResponse.data.status === 'BLOCKED') {
        return res.status(400).json(ApiResponse.error('Order blocked: ' + fraudResponse.data.reason));
      }

      // Step 2: Save order
      var orderId = idUtils.generateId();
      return db.Order.create({
        orderId: orderId,
        customerId: customerId,
        totalAmount: totalAmount,
        status: 'CREATED'
      }).then(function(order) {
        var itemPromises = items.map(function(item) {
          return db.OrderItem.create({
            orderId: order.id,
            productId: item.productId,
            quantity: item.quantity
          });
        });
        return Promise.all(itemPromises).then(function() {
          // Step 3: Publish event
          rabbitmq.publish({
            orderId: orderId,
            customerId: customerId,
            totalAmount: totalAmount,
            items: items
          });

          res.status(201).json(ApiResponse.success({
            orderId: orderId,
            customerId: customerId,
            totalAmount: totalAmount,
            status: 'CREATED',
            items: items
          }));
        });
      });
    })
    .catch(next);
}

function getOrder(req, res, next) {
  db.Order.findOne({
    where: { orderId: req.params.id },
    include: [{ model: db.OrderItem, as: 'items' }]
  })
    .then(function(order) {
      if (!order) {
        return res.status(404).json(ApiResponse.error('Order not found'));
      }
      res.json(ApiResponse.success(order));
    })
    .catch(next);
}

module.exports = {
  createOrder: createOrder,
  getOrder: getOrder
};
