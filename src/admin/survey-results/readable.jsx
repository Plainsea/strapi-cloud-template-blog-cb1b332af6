// A survey response in words: each page it went through, with the questions and the answers given,
// using the questions of the response's own version. Used in Survey results (Responses tab) and in
// the Answers field of a Survey response.
import { useState } from 'react';
import { Box, Button, Flex, Typography } from '@strapi/design-system';
import { Check, Duplicate } from '@strapi/icons';

const DONT_KNOW = 'dont_know';
const ORDINALS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];
const answered = (v) => (Array.isArray(v) ? v.length > 0 : typeof v === 'string' && v.trim() !== '');
const asList = (v) => (Array.isArray(v) ? v : answered(v) ? [v] : []);


/** The pages a response went through, with the questions of its own version where saved. */
export function pagesOfResponse(response, archive, currentPages) {
  const pages = archive?.[response.version]?.pages ?? currentPages;
  return (response.pages ?? []).map((key) => pages.find((p) => p.key === key)).filter(Boolean);
}

function optionLabel(q, key, answers) {
  const option = q.options.find((o) => o.key === key);
  const label = option?.label ?? key;
  const typed = answers[`${q.code}:other`];
  return option?.other && typed ? `${label}: “${typed}”` : label;
}

function scaleText(q, v) {
  if (v === DONT_KNOW) return "Don't know";
  const end = v === '1' ? q.lowLabel : v === '5' ? q.highLabel : null;
  return end ? `${v} of 5 (${end})` : `${v} of 5`;
}

const NO_ANSWER = <Typography textColor="neutral500" fontStyle="italic">No answer</Typography>;

export function AnswerText({ q, answers }) {
  const value = answers[q.code];
  if (q.type === 'grid') {
    return (
      <Flex direction="column" alignItems="stretch" gap={1}>
        {q.options.map((row) => (
          <Flex key={row.key} gap={3} justifyContent="space-between">
            <Typography>{row.label}</Typography>
            <Typography fontWeight="bold">{answered(answers[row.key]) ? scaleText(q, answers[row.key]) : 'No answer'}</Typography>
          </Flex>
        ))}
      </Flex>
    );
  }
  if (!answered(value)) return NO_ANSWER;
  if (q.type === 'scale') return <Typography fontWeight="bold">{scaleText(q, value)}</Typography>;
  if (q.type === 'text') return <Typography style={{ whiteSpace: 'pre-wrap' }}>“{value}”</Typography>;
  if (q.type === 'rank') {
    return (
      <Flex direction="column" alignItems="flex-start" gap={1}>
        {asList(value).map((key, i) => (
          <Typography key={key}><b>{ORDINALS[i] ?? `${i + 1}.`}</b> {optionLabel(q, key, answers)}</Typography>
        ))}
      </Flex>
    );
  }
  const values = asList(value);
  if (values.length === 1) return <Typography fontWeight="bold">{optionLabel(q, values[0], answers)}</Typography>;
  return (
    <Flex direction="column" alignItems="flex-start" gap={1}>
      {values.map((key) => <Typography key={key} fontWeight="bold">• {optionLabel(q, key, answers)}</Typography>)}
    </Flex>
  );
}

/** The pages with their questions and answers. Questions the person was not shown (their conditions did not match) are left out. */
export function ResponseAnswers({ pages, answers }) {
  if (!pages.length) return <Typography textColor="neutral600">No pages recorded for this response.</Typography>;
  return pages.map((page) => {
    const shown = page.questions.filter((q) => !q.showIf?.length || answered(answers[q.code]));
    if (!shown.length) return null;
    return (
      <Box key={page.key} paddingTop={5}>
        <Box paddingBottom={2} style={{ borderBottom: '1px solid rgba(128,128,128,.25)' }}>
          <Typography variant="delta" tag="h3">{page.title}</Typography>
          {page.section && <Typography variant="pi" textColor="neutral600" tag="div">{page.section}</Typography>}
        </Box>
        {shown.map((q) => (
          <Box key={q.code} paddingTop={4}>
            <Typography variant="omega" textColor="neutral600">
              <b>{q.code}</b> {q.text ?? page.lead ?? ''}
            </Typography>
            <Box paddingTop={1} paddingLeft={4}>
              <AnswerText q={q} answers={answers} />
            </Box>
          </Box>
        ))}
      </Box>
    );
  });
}

/** Copies the given text; says "Copied" for a moment. */
export function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Older browsers or no permission: select-and-copy through a hidden field instead.
      const field = document.createElement('textarea');
      field.value = text;
      document.body.appendChild(field);
      field.select();
      document.execCommand('copy');
      field.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <Button variant="tertiary" size="S" startIcon={copied ? <Check /> : <Duplicate />} onClick={copy}>
      {copied ? 'Copied' : 'Copy'}
    </Button>
  );
}

/* ---------- One response as one JSON ---------- */

const jsonScale = (v) => (v === DONT_KNOW ? "Don't know" : v);

function jsonOption(q, key, answers) {
  const option = q.options.find((o) => o.key === key);
  const label = option?.label ?? key;
  const typed = answers[`${q.code}:other`];
  return option?.other && typed ? `${label}: ${typed}` : label;
}

/**
 * The whole response in words, in one object: the track, when it was sent, and each answer by
 * question code with the option texts of its own version. Grids are one object per question.
 */
export function responseJson({ pages, answers, version, email, durationSec, createdAt }) {
  const branchPage = pages.find((p) => p.branchLabel);
  const out = {
    track: branchPage ? branchPage.key.replace(/[^a-z].*$/i, '').toUpperCase() : null,
    track_name: branchPage?.branchLabel ?? null,
    version: version ?? null,
    submitted_at: createdAt ?? null,
    duration_sec: durationSec ?? null,
    answers: {},
  };
  for (const page of pages) {
    for (const q of page.questions) {
      if (q.type === 'grid') {
        const rows = {};
        for (const row of q.options) if (answered(answers[row.key])) rows[row.key] = jsonScale(answers[row.key]);
        if (Object.keys(rows).length) out.answers[q.code] = rows;
        continue;
      }
      const value = answers[q.code];
      if (!answered(value)) continue;
      if (q.type === 'scale') out.answers[q.code] = jsonScale(value);
      else if (q.type === 'text') out.answers[q.code] = value;
      else if (q.type === 'single') out.answers[q.code] = jsonOption(q, value, answers);
      else out.answers[q.code] = asList(value).map((key) => jsonOption(q, key, answers));
    }
  }
  if (email) out.answers.email = email;
  out.answers.consent = true;
  return out;
}
