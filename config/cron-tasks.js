'use strict';

/** Sonar questions are kept for 12 months, as the privacy notice says. */
const SONAR_RETENTION_MONTHS = 12;

module.exports = {
  deleteOldSonarQuestions: {
    // Every day at 03:00 server time.
    options: { rule: '0 3 * * *' },
    async task({ strapi }) {
      const cutoff = new Date();
      cutoff.setMonth(cutoff.getMonth() - SONAR_RETENTION_MONTHS);
      const { count } = await strapi.db
        .query('api::sonar-question.sonar-question')
        .deleteMany({ where: { createdAt: { $lt: cutoff.toISOString() } } });
      if (count) strapi.log.info(`[cron] Deleted ${count} Sonar questions older than ${SONAR_RETENTION_MONTHS} months`);
    },
  },
};
