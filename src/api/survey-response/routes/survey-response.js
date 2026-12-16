'use strict';

/**
 * survey-response router. Only create: the website saves each submitted survey with an
 * API token that may do nothing else. Reading happens in the admin.
 */

const { createCoreRouter } = require('@strapi/strapi').factories;

module.exports = createCoreRouter('api::survey-response.survey-response', { only: ['create'] });
