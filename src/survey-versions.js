'use strict';

// Survey versions, kept automatically. Each version has a copy of its questions in the hidden
// Archive field of Survey, so every answer can be shown with the questions that person saw.
//
// Whenever the published questions change (a Survey page is published, unpublished or deleted):
// - if the current version already has answers, the version goes up by 1 and the new questions
//   become its copy; the old copy is never changed again;
// - if it has no answers yet, its copy is simply updated, so editing several pages in a row does
//   not create a version for each page.
//
// Version and Archive are written only by this code, never from the editor or the API.

const SURVEY_UID = 'api::survey.survey';
const PAGE_UID = 'api::survey-page.survey-page';
const RESPONSE_UID = 'api::survey-response.survey-response';
const PAGE_POPULATE = { showIf: true, questions: { populate: { options: true, showIf: true } } };
const PAGE_ACTIONS = ['publish', 'unpublish', 'delete'];

const list = (v) => (Array.isArray(v) ? v : []);
const values = (s) => String(s ?? '').split(',').map((v) => v.trim()).filter(Boolean).sort();
const conditions = (cs) => list(cs).map((c) => ({ question: c.question, operator: c.operator, values: values(c.values) }));

/** What people see on one page, without database ids. */
function snapshotPage(p) {
  return {
    key: p.key,
    order: p.order,
    section: p.section ?? null,
    title: p.title,
    lead: p.lead ?? null,
    branchLabel: p.branchLabel ?? null,
    showIf: conditions(p.showIf),
    questions: list(p.questions).map((q) => ({
      code: q.code,
      type: q.type,
      text: q.text ?? null,
      hint: q.hint ?? null,
      required: !!q.required,
      maxChoices: q.maxChoices ?? null,
      rankCount: q.rankCount ?? null,
      lowLabel: q.lowLabel ?? null,
      highLabel: q.highLabel ?? null,
      options: list(q.options).map((o) => ({ key: o.key, label: o.label, exclusive: !!o.exclusive, other: !!o.other })),
      showIf: conditions(q.showIf),
    })),
  };
}

// Copies saved by an earlier version of this code may list removed questions; they are not part of what people saw.
const visible = (pages) =>
  list(pages)
    .filter((p) => !p.removed)
    .map(({ removed, ...p }) => ({ ...p, questions: p.questions.filter((q) => !q.removed).map(({ removed: _, ...q }) => q) }));

const same = (a, b) => JSON.stringify(visible(a)) === JSON.stringify(visible(b));

/** Brings the version and its copy in line with the published questions. */
async function syncVersion(strapi) {
  const survey = await strapi.db.query(SURVEY_UID).findOne({
    where: { publishedAt: { $notNull: true } },
    select: ['documentId', 'version', 'archive'],
  });
  if (!survey) return;

  const published = await strapi.documents(PAGE_UID).findMany({ status: 'published', populate: PAGE_POPULATE, limit: 500 });
  const current = published.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map(snapshotPage);
  const archive = { ...(survey.archive ?? {}) };
  let version = survey.version ?? 1;

  const copy = archive[version];
  if (copy && same(copy.pages, current)) return;
  if (copy) {
    const answered = await strapi.db.query(RESPONSE_UID).count({ where: { surveyVersion: version } });
    if (answered > 0) version += 1;
  }
  archive[version] = { savedAt: new Date().toISOString(), pages: current };
  // Straight to the database, on the draft and published rows alike, so Survey does not show as changed.
  await strapi.db.query(SURVEY_UID).updateMany({ where: { documentId: survey.documentId }, data: { version, archive } });
  if (version !== survey.version) strapi.log.info(`[survey] questions changed after answers came in: now version ${version}`);
}

function register(strapi) {
  strapi.documents.use(async (ctx, next) => {
    if (ctx.uid === SURVEY_UID && ctx.params?.data) {
      delete ctx.params.data.archive;
      delete ctx.params.data.version;
    }

    const pageChange = ctx.uid === PAGE_UID && PAGE_ACTIONS.includes(ctx.action);
    const surveyPublish = ctx.uid === SURVEY_UID && ctx.action === 'publish';
    if (!pageChange && !surveyPublish) return next();

    const result = await next();
    try {
      await syncVersion(strapi);
    } catch (error) {
      strapi.log.error(`[survey] could not update the survey version: ${error.message}`);
    }
    return result;
  });
}

module.exports = { register, syncVersion, snapshotPage };
