'use strict';

require('dotenv').config();

var express = require('express');
var bodyParser = require('body-parser');
var helmet = require('helmet');
var morgan = require('morgan');
var cors = require('cors');
var logger = require('./config/logger');
var db = require('./models');
var orderRoutes = require('./routes/order-routes');
var rabbitmq = require('./config/rabbitmq');
var errorHandler = require('./middleware/error-handler');

var app = express();
var PORT = process.env.PORT || 3082;

app.use(helmet());
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(morgan('combined', { stream: { write: function(msg) { logger.info(msg.trim()); } } }));

app.use('/api/orders', orderRoutes);

app.get('/actuator/health', function(req, res) {
  res.json({ status: 'UP' });
});

app.use(errorHandler);

db.sequelize.sync().then(function() {
  if (require.main === module) {
    app.listen(PORT, function() {
      logger.info('Order service listening on port ' + PORT);
    });

    if (process.env.RABBITMQ_URL) {
      rabbitmq.connect(function(err) {
        if (err) {
          logger.error('RabbitMQ connection failed: ' + err.message);
        }
      });
    }
  }
});

module.exports = app;
