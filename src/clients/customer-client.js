'use strict';

var ServiceClient = require('@example-ecom/rest-client');
var url = require('url');

var baseUrl = process.env.CUSTOMER_SERVICE_URL || 'http://localhost:3081';
var parsedBase = url.parse(baseUrl);
if (!parsedBase.hostname) {
  throw new Error('Invalid customer service URL');
}
var client = new ServiceClient(baseUrl, function() {
  return Promise.resolve(process.env.SERVICE_TOKEN || 'demo-token');
});

function getCustomer(customerId) {
  return client.get('/api/customers/' + customerId);
}

module.exports = { getCustomer: getCustomer };
