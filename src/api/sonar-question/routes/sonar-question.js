'use strict';

/**
 * sonar-question router. Only create: the website saves each question with an
 * API token that may do nothing else. Reading happens in the admin.
 */

const { createCoreRouter } = require('@strapi/strapi').factories;

module.exports = createCoreRouter('api::sonar-question.sonar-question', { only: ['create'] });
