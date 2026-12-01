'use strict';

const HIDDEN = ['plugin::content-manager.last-edited-entries', 'plugin::content-manager.last-published-entries'];

// Widths are twelfths of a row: 12 is a full row, 6 is half.
// Content overview is the row of numbers on top; the four lists below sit two by two.
const LAYOUT = [
  { uid: 'global::content-overview', width: 12 },
  { uid: 'global::needs-attention', width: 6 },
  { uid: 'global::recently-published', width: 6 },
  { uid: 'global::quick-actions', width: 6 },
  { uid: 'global::waiting-to-publish', width: 6 },
];

// Earlier defaults, replaced by LAYOUT when a user still has one of them unchanged.
const PREVIOUS_DEFAULTS = [
  [
    { uid: 'global::content-overview', width: 12 },
    { uid: 'global::needs-attention', width: 6 },
    { uid: 'global::recently-published', width: 6 },
    { uid: 'global::waiting-to-publish', width: 6 },
    { uid: 'global::quick-actions', width: 6 },
  ],
  [
    { uid: 'global::content-overview', width: 12 },
    { uid: 'global::needs-attention', width: 12 },
    { uid: 'global::recently-published', width: 4 },
    { uid: 'global::quick-actions', width: 4 },
    { uid: 'global::waiting-to-publish', width: 4 },
  ],
];

const signature = (widgets) => JSON.stringify((widgets ?? []).map(({ uid, width }) => [uid, width]));
const OLD = new Set(PREVIOUS_DEFAULTS.map(signature));

async function setHomeLayout(strapi) {
  const store = strapi.store({ type: 'core', name: 'admin' });
  const users = await strapi.db.query('admin::user').findMany({ select: ['id'] });

  for (const { id } of users) {
    const key = `homepage-layout:${id}`;
    const current = await store.get({ key });
    const widgets = current?.widgets ?? [];
    const needsDefault = !widgets.length || widgets.some((w) => HIDDEN.includes(w.uid)) || OLD.has(signature(widgets));
    if (needsDefault) {
      await store.set({ key, value: { version: 1, widgets: LAYOUT, updatedAt: new Date().toISOString() } });
    }
  }
}

module.exports = setHomeLayout;
