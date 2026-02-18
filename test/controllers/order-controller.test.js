'use strict';

var chai = require('chai');
var chaiHttp = require('chai-http');
var nock = require('nock');
var expect = chai.expect;
chai.use(chaiHttp);

var db = require('../../src/models');
var app = require('../../src/index');

describe('Order Controller', function() {
  before(function(done) {
    db.sequelize.sync({ force: true }).then(function() { done(); }).catch(done);
  });

  afterEach(function() {
    nock.cleanAll();
  });

  it('POST /api/orders should create an order when fraud check passes', function(done) {
    nock('http://localhost:3087')
      .post('/api/fraud/check')
      .reply(200, { success: true, data: { status: 'ALLOWED', reason: 'All checks passed' } });

    chai.request(app)
      .post('/api/orders')
      .send({
        customerId: 1,
        items: [{ productId: 'prod-1', quantity: 2 }]
      })
      .end(function(err, res) {
        expect(res).to.have.status(201);
        expect(res.body.success).to.equal(true);
        expect(res.body.data.customerId).to.equal(1);
        expect(res.body.data.status).to.equal('CREATED');
        expect(res.body.data.orderId).to.be.a('string');
        done();
      });
  });

  it('POST /api/orders should reject when fraud check blocks', function(done) {
    nock('http://localhost:3087')
      .post('/api/fraud/check')
      .reply(200, { success: true, data: { status: 'BLOCKED', reason: 'High risk' } });

    chai.request(app)
      .post('/api/orders')
      .send({
        customerId: 1,
        items: [{ productId: 'prod-1', quantity: 1 }]
      })
      .end(function(err, res) {
        expect(res).to.have.status(400);
        expect(res.body.success).to.equal(false);
        done();
      });
  });

  it('POST /api/orders should reject invalid request', function(done) {
    chai.request(app)
      .post('/api/orders')
      .send({})
      .end(function(err, res) {
        expect(res).to.have.status(400);
        expect(res.body.success).to.equal(false);
        done();
      });
  });

  it('GET /actuator/health should return UP', function(done) {
    chai.request(app)
      .get('/actuator/health')
      .end(function(err, res) {
        expect(res).to.have.status(200);
        expect(res.body.status).to.equal('UP');
        done();
      });
  });
});
