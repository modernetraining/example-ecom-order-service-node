'use strict';

var amqp = require('amqplib/callback_api');
var cryptoUtils = require('@example-ecom/common').cryptoUtils;
var logger = require('./logger');

var EXCHANGE_NAME = 'order-exchange';
var ROUTING_KEY = 'order.created';
var channel = null;

function connect(callback) {
  var url = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';
  amqp.connect(url, function(err, conn) {
    if (err) {
      logger.error('Failed to connect to RabbitMQ: ' + err.message);
      return callback(err);
    }
    conn.createChannel(function(err2, ch) {
      if (err2) { return callback(err2); }
      ch.assertExchange(EXCHANGE_NAME, 'topic', { durable: true });
      channel = ch;
      logger.info('Connected to RabbitMQ');
      callback(null, ch);
    });
  });
}

function publish(event) {
  if (!channel) {
    logger.warn('RabbitMQ channel not initialized, skipping publish');
    return;
  }
  event.hash = cryptoUtils.hashData(JSON.stringify(event));
  channel.publish(EXCHANGE_NAME, ROUTING_KEY, new Buffer(JSON.stringify(event)));
  logger.info('Published signed OrderCreatedEvent for order: ' + event.orderId);
}

module.exports = {
  connect: connect,
  publish: publish,
  EXCHANGE_NAME: EXCHANGE_NAME,
  ROUTING_KEY: ROUTING_KEY
};
