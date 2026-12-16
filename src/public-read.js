'use strict';

const PUBLIC_READ = [
  'api::comparison.comparison',
  'api::trust-page.trust-page',
  'api::case-study.case-study',
  'api::testimonial.testimonial',
  'api::research.research',
  'api::compliance-page.compliance-page',
  'api::sonar-setting.sonar-setting',
  'api::survey.survey',
  'api::survey-page.survey-page',
];

async function ensurePublicRead(strapi) {
  const role = await strapi.query('plugin::users-permissions.role').findOne({ where: { type: 'public' } });
  if (!role) return;

  for (const uid of PUBLIC_READ) {
    if (!strapi.contentTypes[uid]) continue;
    // Single types have only find.
    const actions = strapi.contentTypes[uid].kind === 'singleType' ? ['find'] : ['find', 'findOne'];
    for (const action of actions) {
      const name = `${uid}.${action}`;
      const existing = await strapi
        .query('plugin::users-permissions.permission')
        .findOne({ where: { action: name, role: role.id } });
      if (!existing) {
        await strapi.query('plugin::users-permissions.permission').create({ data: { action: name, role: role.id } });
      }
    }
  }
}

module.exports = ensurePublicRead;
