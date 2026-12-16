'use strict';

const PAGE_SIZE = 50;

const VIEWS = {
  'api::article.article': {
    columns: ['title', 'category', 'dateAdded', 'author', 'slug'],
    sortBy: 'createdAt',
    sortOrder: 'DESC',
    labels: { dateAdded: 'Date' },
  },
  'api::glossary-term.glossary-term': {
    columns: ['title', 'abbreviation', 'isPillar', 'slug', 'updatedAt'],
    sortBy: 'createdAt',
    sortOrder: 'DESC',
    labels: { isPillar: 'Key topic', updatedAt: 'Updated' },
  },
  'api::comparison.comparison': {
    columns: ['title', 'kind', 'lastReviewed', 'slug', 'updatedAt'],
    sortBy: 'createdAt',
    sortOrder: 'DESC',
    labels: { lastReviewed: 'Last reviewed', updatedAt: 'Updated' },
  },
  'api::research.research': {
    columns: ['advisoryId', 'title', 'researchType', 'publishedDate', 'updatedAt'],
    sortBy: 'createdAt',
    sortOrder: 'DESC',
    labels: { advisoryId: 'Advisory', researchType: 'Type', publishedDate: 'Date', updatedAt: 'Updated' },
  },
  'api::compliance-page.compliance-page': {
    columns: ['framework', 'title', 'region', 'lastReviewed', 'updatedAt'],
    sortBy: 'createdAt',
    sortOrder: 'DESC',
    labels: { lastReviewed: 'Last reviewed', updatedAt: 'Updated' },
  },
  'api::case-study.case-study': {
    columns: ['customerName', 'title', 'storyDate', 'slug', 'updatedAt'],
    sortBy: 'createdAt',
    sortOrder: 'DESC',
    labels: { customerName: 'Customer', storyDate: 'Date', updatedAt: 'Updated' },
  },
  'api::use-case.use-case': {
    columns: ['title', 'order', 'slug', 'updatedAt'],
    sortBy: 'createdAt',
    sortOrder: 'DESC',
    labels: { updatedAt: 'Updated' },
  },
  'api::testimonial.testimonial': {
    columns: ['authorName', 'companyName', 'authorRole', 'rating', 'order'],
    sortBy: 'createdAt',
    sortOrder: 'DESC',
    labels: { authorName: 'Author', companyName: 'Company', authorRole: 'Role' },
  },
  'api::announcement.announcement': {
    columns: ['title', 'buttonTitle', 'link', 'updatedAt'],
    sortBy: 'createdAt',
    sortOrder: 'DESC',
    labels: { buttonTitle: 'Button', updatedAt: 'Updated' },
  },
  'api::author.author': {
    columns: ['name', 'email', 'avatar'],
    sortBy: 'createdAt',
    sortOrder: 'DESC',
  },
  'api::category.category': {
    columns: ['name', 'slug', 'articles'],
    sortBy: 'createdAt',
    sortOrder: 'DESC',
  },
  'api::tag.tag': {
    columns: ['name', 'updatedAt'],
    sortBy: 'createdAt',
    sortOrder: 'DESC',
    labels: { updatedAt: 'Updated' },
  },
  'api::tombola.tombola': {
    columns: ['Name', 'Email', 'Company', 'IsWinner', 'createdAt'],
    sortBy: 'createdAt',
    sortOrder: 'DESC',
    labels: { IsWinner: 'Winner', createdAt: 'Signed up' },
  },
  'api::sonar-question.sonar-question': {
    columns: ['question', 'page', 'unanswered', 'demoOffered', 'createdAt'],
    sortBy: 'createdAt',
    sortOrder: 'DESC',
    labels: { demoOffered: 'Demo offered', createdAt: 'Asked' },
  },
  'api::survey-page.survey-page': {
    columns: ['order', 'title', 'section', 'branchLabel'],
    sortBy: 'order',
    sortOrder: 'ASC',
    labels: { branchLabel: 'Branch' },
  },
  'api::survey-response.survey-response': {
    columns: ['email', 'surveyVersion', 'durationSec', 'createdAt'],
    sortBy: 'createdAt',
    sortOrder: 'DESC',
    labels: { surveyVersion: 'Version', durationSec: 'Seconds', createdAt: 'Submitted' },
  },
};

/** Strapi's generated default: an `id` first column and 10 rows a page. */
function isUntouched(configuration) {
  return configuration.layouts?.list?.[0] === 'id' && configuration.settings?.pageSize === 10;
}

async function setAdminListViews(strapi) {
  const service = strapi.plugin('content-manager').service('content-types');

  for (const [uid, view] of Object.entries(VIEWS)) {
    const model = strapi.contentTypes[uid];
    if (!model) continue;

    const configuration = await service.findConfiguration(model);
    if (!isUntouched(configuration)) continue;

    const { metadatas = {} } = configuration;
    // Only columns that exist and the admin can show in a table.
    const columns = view.columns.filter((field) => metadatas[field]?.list);
    if (!columns.length) continue;

    for (const [field, label] of Object.entries(view.labels ?? {})) {
      if (metadatas[field]?.list) metadatas[field].list.label = label;
    }

    const { uid: _uid, ...rest } = configuration;
    await service.updateConfiguration(model, {
      ...rest,
      settings: {
        ...configuration.settings,
        pageSize: PAGE_SIZE,
        searchable: true,
        filterable: true,
        defaultSortBy: metadatas[view.sortBy]?.list?.sortable ? view.sortBy : configuration.settings.defaultSortBy,
        defaultSortOrder: view.sortOrder,
      },
      layouts: { ...configuration.layouts, list: columns },
      metadatas,
    });
    strapi.log.info(`[admin-list-views] Set the list view for ${uid}`);
  }
}

/**
 * One time: every collection's list view sorted by creation date, newest first, including views
 * that were already set up. Runs once per database, so a sort changed later in the admin is kept.
 */
async function sortListViewsByCreatedAt(strapi) {
  const store = strapi.store({ type: 'plugin', name: 'plainsea', key: 'list-views-sorted-by-created-at' });
  if (await store.get()) return;

  const service = strapi.plugin('content-manager').service('content-types');
  for (const model of Object.values(strapi.contentTypes)) {
    if (!model.uid.startsWith('api::') || model.kind !== 'collectionType') continue;

    const configuration = await service.findConfiguration(model);
    if (!configuration.metadatas?.createdAt?.list?.sortable) continue;

    const { uid: _uid, ...rest } = configuration;
    await service.updateConfiguration(model, {
      ...rest,
      settings: { ...configuration.settings, defaultSortBy: 'createdAt', defaultSortOrder: 'DESC' },
    });
    strapi.log.info(`[admin-list-views] Sorted ${model.uid} by created date`);
  }
  await store.set({ value: true });
}

module.exports = async (strapi) => {
  await setAdminListViews(strapi);
  await sortListViewsByCreatedAt(strapi);
};
