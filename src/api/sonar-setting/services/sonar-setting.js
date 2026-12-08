'use strict';

const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::sonar-setting.sonar-setting');
