// Version and time, shown as text and never edited by hand: on a Survey response the website sets
// them when the answers are sent; on Survey the version goes up by itself (src/survey-versions.js).
import { useField } from '@strapi/strapi/admin';
import { Box, Field, Typography } from '@strapi/design-system';

function formatDuration(sec) {
  if (typeof sec !== 'number') return 'Not recorded';
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  if (!m) return `${s} s`;
  return s ? `${m} min ${s} s` : `${m} min`;
}

const KINDS = {
  'global::survey-version': { label: 'Version', show: (v) => (typeof v === 'number' ? `Version ${v}` : 'Not recorded') },
  'global::survey-duration': { label: 'Time to complete', show: formatDuration },
};

export default function SurveyInfoField({ name, attribute, hint }) {
  const { value } = useField(name);
  const kind = KINDS[attribute?.customField] ?? { label: name, show: (v) => String(v ?? '') };
  return (
    <Field.Root name={name} hint={hint}>
      <Field.Label>{kind.label}</Field.Label>
      <Box paddingTop={2}>
        <Typography variant="omega" fontWeight="bold">{kind.show(value)}</Typography>
      </Box>
      <Field.Hint />
    </Field.Root>
  );
}
