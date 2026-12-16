// The Answers field of a Survey response: the questions this person was shown and their answers,
// in words, with the questions of the response's own version. "Show raw data" gives the whole
// response as one JSON (track, time, answers in words) to copy.
import { useEffect, useState } from 'react';
import { useFetchClient, useField, useForm } from '@strapi/strapi/admin';
import { Box, Button, Field, Flex, Loader, Typography } from '@strapi/design-system';
import {
  unstable_useContentManagerContext as useContentManagerContext,
  unstable_useDocument as useDocument,
} from '@strapi/content-manager/strapi-admin';
import { CopyButton, ResponseAnswers, pagesOfResponse, responseJson } from './readable.jsx';

export default function SurveyAnswersField({ name, label, hint }) {
  const { get } = useFetchClient();
  const { value } = useField(name);
  const values = useForm('SurveyAnswersField', (state) => state.values);
  // When it was sent is not a form field; it comes with the entry itself.
  const { model, collectionType, id, isCreatingEntry } = useContentManagerContext();
  const { document } = useDocument({ model, collectionType, documentId: isCreatingEntry ? undefined : id }, { skip: isCreatingEntry || !id });
  const createdAt = document?.createdAt ?? null;
  const [structure, setStructure] = useState(null);
  const [error, setError] = useState(null);
  const [raw, setRaw] = useState(false);

  useEffect(() => {
    let cancelled = false;
    get('/plainsea/survey-structure')
      .then((res) => !cancelled && setStructure(res.data))
      .catch(() => !cancelled && setError('Could not load the survey questions.'));
    return () => {
      cancelled = true;
    };
  }, []);

  const answers = value && typeof value === 'object' ? value : {};
  const version = values?.surveyVersion;
  const response = { version, pages: Array.isArray(values?.pages) ? values.pages : [] };
  const fromArchive = !!structure?.archive?.[version];
  const shownPages = structure ? pagesOfResponse(response, structure.archive, structure.pages) : [];
  // The raw view: the whole response as one JSON, with the texts of its own version.
  const json = structure
    ? JSON.stringify(
        responseJson({
          pages: shownPages,
          answers,
          version,
          email: values?.email,
          durationSec: values?.durationSec,
          createdAt,
        }),
        null,
        2,
      )
    : '';

  return (
    <Field.Root name={name} hint={hint}>
      <Flex justifyContent="space-between" alignItems="center" paddingBottom={2}>
        <Field.Label>{typeof label === 'string' ? label : 'Answers'}</Field.Label>
        <Flex gap={2}>
          {raw && json && <CopyButton text={json} />}
          <Button variant="tertiary" size="S" onClick={() => setRaw((r) => !r)}>
            {raw ? 'Show in words' : 'Show raw data'}
          </Button>
        </Flex>
      </Flex>
      <Box background="neutral0" hasRadius borderColor="neutral200" padding={5} paddingTop={1}>
        {raw && json ? (
          <Box paddingTop={4} tag="pre" style={{ whiteSpace: 'pre-wrap', fontSize: 13, margin: 0 }}>
            {json}
          </Box>
        ) : error ? (
          <Box paddingTop={4}><Typography textColor="danger600">{error}</Typography></Box>
        ) : !structure ? (
          <Box paddingTop={4}><Loader small>Loading the questions…</Loader></Box>
        ) : (
          <>
            <Box paddingTop={4}>
              <Typography variant="pi" textColor="neutral600">
                {fromArchive
                  ? `Questions as they were in version ${version}.`
                  : `No saved copy of version ${version ?? '?'}; the current questions are shown.`}
              </Typography>
            </Box>
            <ResponseAnswers pages={shownPages} answers={answers} />
          </>
        )}
      </Box>
      <Field.Hint />
    </Field.Root>
  );
}
