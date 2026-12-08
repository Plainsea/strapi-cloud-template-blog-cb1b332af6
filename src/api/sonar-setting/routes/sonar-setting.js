'use strict';

// The website only reads the settings; they are edited in the admin.
const { createCoreRouter } = require('@strapi/strapi').factories;

module.exports = createCoreRouter('api::sonar-setting.sonar-setting', { only: ['find'] });
