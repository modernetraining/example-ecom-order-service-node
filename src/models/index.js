'use strict';

var Sequelize = require('sequelize');
var sequelize = require('../config/database');

var Order = require('./order')(sequelize, Sequelize.DataTypes);
var OrderItem = require('./order-item')(sequelize, Sequelize.DataTypes);

Order.associate({ OrderItem: OrderItem });
OrderItem.associate({ Order: Order });

module.exports = {
  sequelize: sequelize,
  Sequelize: Sequelize,
  Order: Order,
  OrderItem: OrderItem
};
