'use strict';

var ServiceClient = require('@example-ecom/rest-client');
var url = require('url');

var baseUrl = process.env.PRODUCT_SERVICE_URL || 'http://localhost:3080';
var parsedBase = url.parse(baseUrl);
if (!parsedBase.hostname) {
  throw new Error('Invalid product service URL');
}
var client = new ServiceClient(baseUrl, function() {
  return Promise.resolve(process.env.SERVICE_TOKEN || 'demo-token');
});

function getProduct(productId) {
  return client.get('/api/products/' + productId);
}

module.exports = { getProduct: getProduct };
