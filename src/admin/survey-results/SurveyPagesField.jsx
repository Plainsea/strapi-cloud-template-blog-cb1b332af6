// The Pages field of a Survey response: the pages this person went through, in order, by title,
// with the questions of the response's own version. Read only; the raw data is in Answers.
import { useEffect, useState } from 'react';
import { useFetchClient, useField, useForm } from '@strapi/strapi/admin';
import { Badge, Box, Field, Flex, Loader, Typography } from '@strapi/design-system';
import { pagesOfResponse } from './readable.jsx';

export default function SurveyPagesField({ name, label, hint }) {
  const { get } = useFetchClient();
  const { value } = useField(name);
  const version = useForm('SurveyPagesField', (state) => state.values?.surveyVersion);
  const [structure, setStructure] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    get('/plainsea/survey-structure')
      .then((res) => !cancelled && setStructure(res.data))
      .catch(() => !cancelled && setError('Could not load the survey pages.'));
    return () => {
      cancelled = true;
    };
  }, []);

  const keys = Array.isArray(value) ? value : [];
  const pages = structure ? pagesOfResponse({ version, pages: keys }, structure.archive, structure.pages) : [];
  const unknown = structure ? keys.filter((k) => !pages.some((p) => p.key === k)) : [];

  return (
    <Field.Root name={name} hint={hint}>
      <Flex justifyContent="space-between" alignItems="center" paddingBottom={2}>
        <Field.Label>{typeof label === 'string' ? label : 'Pages'}</Field.Label>
      </Flex>
      <Box background="neutral0" hasRadius borderColor="neutral200" padding={5}>
        {error ? (
          <Typography textColor="danger600">{error}</Typography>
        ) : !structure ? (
          <Loader small>Loading the pages…</Loader>
        ) : !keys.length ? (
          <Typography textColor="neutral600">No pages recorded.</Typography>
        ) : (
          <Flex direction="column" alignItems="stretch" gap={2}>
            {pages.map((page, i) => (
              <Flex key={page.key} gap={3} alignItems="center" wrap="wrap">
                <Typography textColor="neutral500" style={{ minWidth: '1.5rem' }}>{i + 1}.</Typography>
                <Typography fontWeight="bold">{page.title}</Typography>
                {page.section && <Typography variant="pi" textColor="neutral600">{page.section}</Typography>}
                {page.branchLabel && <Badge active>{page.branchLabel}</Badge>}
              </Flex>
            ))}
            {unknown.map((key) => (
              <Typography key={key} textColor="neutral600">{key} (page no longer in the survey)</Typography>
            ))}
          </Flex>
        )}
      </Box>
      <Field.Hint />
    </Field.Root>
  );
}
