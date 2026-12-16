'use strict';

// Checks a survey before it is saved or published, so an editor cannot publish a survey the website
// cannot show: a condition that points at a question that does not exist, two questions with the
// same code, a "pick up to 3" with only 2 options, and so on. The admin shows the message and
// does not save.
//
// Saving a page checks the page on its own. Publishing a page also checks the whole survey (all
// published Survey pages): codes unique across pages and every condition pointing at an earlier
// question.
// The website (src/lib/surveyLogic.ts in Plainsea.website.next) reads the same structure, so
// a change to the rules here belongs there too.

const { errors } = require('@strapi/utils');

const PAGE_UID = 'api::survey-page.survey-page';

const SCALE_KEYS = ['1', '2', '3', '4', '5', 'dont_know'];
const WITH_OPTIONS = ['single', 'multiple', 'rank'];

const PAGE_POPULATE = {
  showIf: true,
  questions: { populate: { options: true, showIf: true } },
};

const list = (value) => (value ?? []).filter(Boolean);
const valuesOf = (condition) =>
  String(condition.values ?? '')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
const where = (page, question) =>
  question ? `Page "${page.title || page.key}", question ${question.code || '(no code)'}` : `Page "${page.title || page.key}"`;

/** Problems inside one page, which need no other page to find. Publishing also needs at least one question. */
function checkPage(page, { publishing = false } = {}) {
  const problems = [];
  if (publishing && !list(page.questions).length) problems.push(`${where(page)}: add at least one question.`);

  const codes = new Set();
  const claim = (code, label) => {
    if (!code) return;
    if (codes.has(code)) problems.push(`${label}: the code ${code} is used twice on this page.`);
    codes.add(code);
  };

  for (const q of list(page.questions)) {
    const at = where(page, q);
    claim(q.code, at);
    const options = list(q.options);

    if (q.type !== 'grid' && !q.text?.trim()) problems.push(`${at}: the question needs a text.`);

    if (WITH_OPTIONS.includes(q.type) || q.type === 'grid') {
      const min = q.type === 'grid' ? 1 : 2;
      if (options.length < min) {
        problems.push(q.type === 'grid' ? `${at}: a grid needs at least one row (add it under Options).` : `${at}: add at least ${min} options.`);
      }
      const keys = new Set();
      for (const o of options) {
        if (keys.has(o.key)) problems.push(`${at}: the option key ${o.key} is used twice.`);
        keys.add(o.key);
        if (q.type === 'grid') claim(o.key, `${at}, row ${o.key}`);
      }
    }

    if (q.type === 'multiple' && q.maxChoices) {
      const pickable = options.filter((o) => !o.exclusive).length;
      if (q.maxChoices > pickable) problems.push(`${at}: Max choices is ${q.maxChoices}, but there are only ${pickable} options to pick.`);
    }
    if (q.type === 'rank') {
      if (!q.rankCount) problems.push(`${at}: set Rank count (how many places to rank, e.g. 3).`);
      else if (q.rankCount > options.length) problems.push(`${at}: Rank count is ${q.rankCount}, but there are only ${options.length} options.`);
    }

    for (const c of list(q.showIf)) checkConditionShape(c, at, problems);
  }
  for (const c of list(page.showIf)) checkConditionShape(c, where(page), problems);
  return problems;
}

function checkConditionShape(c, at, problems) {
  if (!c.question?.trim()) problems.push(`${at}: a Show if condition has no question code.`);
  if (c.operator !== 'is_answered' && !valuesOf(c).length) {
    problems.push(`${at}: the Show if condition on ${c.question} needs values (option keys, separated by commas).`);
  }
}

/** The answer keys a question can have, or null for free text. */
function answerKeys(q) {
  if (q.type === 'scale' || q.type === 'grid') return SCALE_KEYS;
  if (WITH_OPTIONS.includes(q.type)) return list(q.options).map((o) => o.key);
  return null;
}

/** Problems across all pages of a survey: duplicate codes and conditions on unknown or later questions. */
function checkSurvey(pages) {
  const problems = [];
  const sorted = [...pages].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const pageKeys = new Map();
  const orders = new Map();
  for (const p of sorted) {
    if (pageKeys.has(p.key)) problems.push(`Two pages have the key "${p.key}": "${pageKeys.get(p.key)}" and "${p.title}".`);
    pageKeys.set(p.key, p.title);
    if (orders.has(p.order)) problems.push(`Two pages have Order ${p.order}: "${orders.get(p.order)}" and "${p.title}". Give each page its own number.`);
    orders.set(p.order, p.title);
  }

  // Codes seen so far, in survey order, with the answers each can have.
  const known = new Map();
  const ownerOf = new Map();
  const checkCondition = (c, at) => {
    if (!c.question?.trim()) return;
    if (!known.has(c.question)) {
      problems.push(
        ownerOf.has(c.question)
          ? `${at}: Show if uses ${c.question}, which comes later in the survey. A condition can only use earlier questions.`
          : `${at}: Show if uses ${c.question}, but no question has that code.`,
      );
      return;
    }
    const keys = known.get(c.question);
    if (c.operator === 'is_answered') return;
    if (!keys) {
      problems.push(`${at}: ${c.question} is a free-text question; use the condition "is_answered" for it.`);
      return;
    }
    for (const v of valuesOf(c)) {
      if (!keys.includes(v)) problems.push(`${at}: ${c.question} has no option with the key "${v}". Keys: ${keys.join(', ')}.`);
    }
  };

  // Every code in the survey, so a condition on a later question gets a clearer message.
  for (const p of sorted) {
    for (const q of list(p.questions)) {
      ownerOf.set(q.code, p.title);
      if (q.type === 'grid') for (const o of list(q.options)) ownerOf.set(o.key, p.title);
    }
  }

  const seen = new Map();
  for (const p of sorted) {
    for (const c of list(p.showIf)) checkCondition(c, where(p));
    for (const q of list(p.questions)) {
      for (const c of list(q.showIf)) checkCondition(c, where(p, q));
      const codes = q.type === 'grid' ? list(q.options).map((o) => o.key) : [q.code];
      for (const code of codes) {
        if (seen.has(code) && seen.get(code) !== p.title) {
          problems.push(`The code ${code} is used on both "${seen.get(code)}" and "${p.title}". Each question needs its own code.`);
        }
        seen.set(code, p.title);
        known.set(code, answerKeys(q));
      }
    }
  }
  return problems;
}

function fail(problems) {
  if (!problems.length) return;
  const shown = problems.slice(0, 6);
  const more = problems.length > shown.length ? ` (and ${problems.length - shown.length} more)` : '';
  throw new errors.ValidationError(`${shown.join(' ')}${more}`);
}

async function publishedPagesOf(strapi, exceptDocumentId) {
  const pages = await strapi.documents(PAGE_UID).findMany({
    status: 'published',
    populate: PAGE_POPULATE,
    limit: 500,
  });
  return pages.filter((p) => p.documentId !== exceptDocumentId);
}

function register(strapi) {
  strapi.documents.use(async (ctx, next) => {
    if (ctx.uid === PAGE_UID && (ctx.action === 'create' || ctx.action === 'update') && ctx.params?.data) {
      const data = ctx.params.data;
      // The admin sends the whole page on save; a partial update without questions has nothing to check.
      if (data.questions || data.showIf) fail(checkPage(data));
    }

    if (ctx.action === 'publish' && ctx.params?.documentId && ctx.uid === PAGE_UID) {
      const page = await strapi.documents(PAGE_UID).findOne({
        documentId: ctx.params.documentId,
        status: 'draft',
        populate: PAGE_POPULATE,
      });
      if (page) {
        const problems = checkPage(page, { publishing: true });
        problems.push(...checkSurvey([...(await publishedPagesOf(strapi, page.documentId)), page]));
        fail(problems);
      }
    }

    return next();
  });
}

module.exports = { register, checkPage, checkSurvey };
