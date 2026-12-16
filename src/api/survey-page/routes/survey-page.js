'use strict';

const { createCoreRouter } = require('@strapi/strapi').factories;

module.exports = createCoreRouter('api::survey-page.survey-page', { only: ['find', 'findOne'] });
