'use strict';

var Sequelize = require('sequelize');

var sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.DB_PATH || ':memory:',
  logging: false,
  operatorsAliases: {
    $like: Sequelize.Op.like,
    $gte: Sequelize.Op.gte,
    $lte: Sequelize.Op.lte,
    $between: Sequelize.Op.between
  }
});

module.exports = sequelize;
