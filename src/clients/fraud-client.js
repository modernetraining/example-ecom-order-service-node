'use strict';

var ServiceClient = require('@example-ecom/rest-client');
var url = require('url');

var baseUrl = process.env.FRAUD_DETECTION_SERVICE_URL || 'http://localhost:3087';
var parsedBase = url.parse(baseUrl);
if (!parsedBase.hostname) {
  throw new Error('Invalid fraud detection service URL');
}
var client = new ServiceClient(baseUrl, function() {
  return Promise.resolve(process.env.SERVICE_TOKEN || 'demo-token');
});

function checkFraud(customerId, amount) {
  return client.post('/api/fraud/check', { customerId: customerId, amount: amount });
}

module.exports = { checkFraud: checkFraud };
