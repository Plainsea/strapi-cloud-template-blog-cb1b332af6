'use strict';

// Data for the "Survey results" page in the admin (src/admin/survey-results/): the survey's
// questions as published and every response to it. The page counts, filters and exports in the
// browser, so this only reads. Only admins who may read Survey responses get it.

const SURVEY_UID = 'api::survey.survey';
const PAGE_UID = 'api::survey-page.survey-page';
const RESPONSE_UID = 'api::survey-response.survey-response';
// The one survey, at this address on the site.
const SURVEY_SLUG = 'cybersecurity-readiness-survey';
const SITE_URL = (process.env.PLAINSEA_SITE_URL || 'https://plainsea.com').replace(/\/$/, '');
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '::1', '[::1]'];

const PAGE_POPULATE = { showIf: true, questions: { populate: { options: true, showIf: true } } };

const strip = ({ id, __component, ...rest }) => rest;
const cleanPage = (p) => ({
  documentId: p.documentId,
  key: p.key,
  order: p.order,
  section: p.section,
  title: p.title,
  lead: p.lead,
  branchLabel: p.branchLabel,
  published: !!p.publishedAt,
  showIf: (p.showIf ?? []).map(strip),
  questions: (p.questions ?? []).map((q) => ({
    ...strip(q),
    options: (q.options ?? []).map(strip),
    showIf: (q.showIf ?? []).map(strip),
  })),
});

async function buildResults(strapi, _slug, isLocal) {
  const published = await strapi.documents(SURVEY_UID).findFirst({ status: 'published', populate: { beforeSurvey: true } });
  const draft = published ?? (await strapi.documents(SURVEY_UID).findFirst({ status: 'draft', populate: { beforeSurvey: true } }));
  const survey = {
    slug: SURVEY_SLUG,
    title: draft?.beforeSurvey?.title ?? 'Survey',
    version: draft?.version ?? 1,
    published: !!published,
  };

  // What people see: the published pages. Pages never published are listed too, marked, so the
  // structure view shows work in progress.
  const live = await strapi.documents(PAGE_UID).findMany({ status: 'published', populate: PAGE_POPULATE, limit: 1000 });
  const draftsOnly = (await strapi.documents(PAGE_UID).findMany({ status: 'draft', populate: PAGE_POPULATE, limit: 1000 }))
    .filter((d) => !live.some((p) => p.documentId === d.documentId))
    .map((d) => ({ ...d, publishedAt: null }));
  const pages = [...live, ...draftsOnly].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map(cleanPage);

  const responses = await strapi.db.query(RESPONSE_UID).findMany({
    select: ['documentId', 'surveyVersion', 'answers', 'pages', 'durationSec', 'email', 'createdAt'],
    orderBy: { createdAt: 'desc' },
  });

  // The questions as they were in each version (see survey-versions.js).
  const archived = await strapi.db.query(SURVEY_UID).findOne({ where: { publishedAt: { $notNull: true } }, select: ['archive'] });

  return {
    surveys: [survey],
    survey,
    pages,
    archive: archived?.archive ?? {},
    responses: responses.map((r) => ({
      id: r.documentId,
      email: r.email ?? null,
      version: r.surveyVersion,
      answers: r.answers ?? {},
      pages: r.pages ?? [],
      durationSec: r.durationSec,
      createdAt: r.createdAt,
    })),
    surveyUrl: `${isLocal ? 'http://localhost:3000' : SITE_URL}/${SURVEY_SLUG}`,
  };
}

module.exports = function registerSurveyResults(strapi) {
  strapi.server.routes({
    type: 'admin',
    prefix: '/plainsea',
    routes: [
      {
        method: 'GET',
        path: '/survey-results',
        handler: async (ctx) => {
          const ability = ctx.state.userAbility;
          if (ability && !ability.can('plugin::content-manager.explorer.read', RESPONSE_UID)) {
            ctx.status = 403;
            ctx.body = { error: 'You do not have access to survey responses.' };
            return;
          }
          ctx.body = await buildResults(strapi, ctx.query.slug, LOCAL_HOSTS.includes(ctx.hostname));
        },
        config: { policies: ['admin::isAuthenticatedAdmin'] },
      },
      {
        // Just the questions (current and per version), for the Answers field of one Survey response.
        method: 'GET',
        path: '/survey-structure',
        handler: async (ctx) => {
          const ability = ctx.state.userAbility;
          if (ability && !ability.can('plugin::content-manager.explorer.read', RESPONSE_UID)) {
            ctx.status = 403;
            ctx.body = { error: 'You do not have access to survey responses.' };
            return;
          }
          const live = await strapi.documents(PAGE_UID).findMany({ status: 'published', populate: PAGE_POPULATE, limit: 1000 });
          const archived = await strapi.db.query(SURVEY_UID).findOne({ where: { publishedAt: { $notNull: true } }, select: ['archive'] });
          ctx.body = {
            pages: live.sort((x, y) => (x.order ?? 0) - (y.order ?? 0)).map(cleanPage),
            archive: archived?.archive ?? {},
          };
        },
        config: { policies: ['admin::isAuthenticatedAdmin'] },
      },
    ],
  });
};
module.exports.buildResults = buildResults;
