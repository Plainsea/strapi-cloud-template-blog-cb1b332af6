'use strict';
const bootstrap = require("./bootstrap");
const migrateArticleBody = require("./migrate-article-body");
const setGlossaryAdminHelp = require("./glossary-admin-help");
const setAdminListViews = require("./admin-list-views");
const registerHomeDashboard = require("./home-dashboard");
const ensurePublicRead = require("./public-read");
const setHomeLayout = require("./home-layout");
const surveyValidation = require("./survey-validation");
const surveyVersions = require("./survey-versions");
const registerSurveyResults = require("./survey-results");

module.exports = {
  register({ strapi }) {
    registerHomeDashboard(strapi);
    // The Answers field of a Survey response, shown in the admin as questions and answers in words.
    strapi.customFields.register({ name: 'survey-answers', type: 'json', inputSize: { default: 12, isResizable: false } });
    strapi.customFields.register({ name: 'survey-pages', type: 'json', inputSize: { default: 12, isResizable: false } });
    // Version and time of a Survey response: shown as text, set only by the website.
    strapi.customFields.register({ name: 'survey-version', type: 'integer', inputSize: { default: 6, isResizable: false } });
    strapi.customFields.register({ name: 'survey-duration', type: 'integer', inputSize: { default: 6, isResizable: false } });
    surveyValidation.register(strapi);
    surveyVersions.register(strapi);
    registerSurveyResults(strapi);
  },

  async bootstrap({ strapi }) {
    await migrateArticleBody(strapi);
    await setGlossaryAdminHelp(strapi);
    await setAdminListViews(strapi);
    await ensurePublicRead(strapi);
    await setHomeLayout(strapi);
    await bootstrap();
  },
};
