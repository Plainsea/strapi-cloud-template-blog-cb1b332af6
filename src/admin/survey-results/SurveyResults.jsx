import { useEffect, useMemo, useState } from 'react';
import { Layouts, Page, useFetchClient } from '@strapi/strapi/admin';
import {
  Badge,
  Box,
  Button,
  Flex,
  LinkButton,
  Loader,
  SingleSelect,
  SingleSelectOption,
  Tag,
  Typography,
} from '@strapi/design-system';
import { Cross, Download, ExternalLink } from '@strapi/icons';
import { useTheme } from 'styled-components';
import { ResponseAnswers, pagesOfResponse } from './readable.jsx';

// "Survey results" in the main menu: counts and charts per question, filters, a CSV export and a
// map of the survey's branches. Data comes from /plainsea/survey-results (src/survey-results.js).

const DONT_KNOW = 'dont_know';
const SCALE = ['1', '2', '3', '4', '5', DONT_KNOW];
const ORDINALS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];
const TYPE_LABELS = { single: 'One answer', multiple: 'Several answers', scale: 'Scale 1-5', grid: 'Rating grid', rank: 'Ranking', text: 'Free text' };
const OPERATORS = { is_one_of: 'is', is_not_one_of: 'is not', has_answer_other_than: 'has an answer other than', is_answered: 'is answered' };

const answered = (v) => (Array.isArray(v) ? v.length > 0 : typeof v === 'string' && v.trim() !== '');
const asList = (v) => (Array.isArray(v) ? v : answered(v) ? [v] : []);
const pct = (n, total) => (total ? Math.round((n / total) * 100) : 0);
const scaleLabel = (v) => (v === DONT_KNOW ? "Don't know" : v);

function formatDuration(sec) {
  if (sec == null) return '-';
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return m ? `${m} min ${s} s` : `${s} s`;
}

function median(values) {
  const sorted = values.filter((v) => typeof v === 'number').sort((a, b) => a - b);
  if (!sorted.length) return null;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Every answerable code (questions and grid rows) with what its values mean. */
/** The pages plus whatever the older copy has that they lack, marked removed. */
function withRemoved(pages, older) {
  const out = pages.map((p) => ({ ...p, questions: [...p.questions] }));
  const codes = new Set(out.flatMap((p) => p.questions.map((q) => q.code)));
  for (const old of older ?? []) {
    const missing = old.questions.filter((q) => !codes.has(q.code)).map((q) => ({ ...q, removed: true }));
    if (!missing.length) continue;
    missing.forEach((q) => codes.add(q.code));
    const page = out.find((p) => p.key === old.key);
    if (page) page.questions.push(...missing);
    else out.push({ ...old, removed: true, questions: missing });
  }
  return out.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

function buildIndex(pages) {
  const byCode = new Map();
  for (const page of pages) {
    for (const q of page.questions) {
      if (q.type === 'grid') {
        for (const row of q.options) byCode.set(row.key, { page, q, row, label: (v) => scaleLabel(v) });
      } else {
        const labels = new Map(q.options.map((o) => [o.key, o.label]));
        byCode.set(q.code, { page, q, label: (v) => (q.type === 'scale' ? scaleLabel(v) : labels.get(v) ?? v) });
      }
    }
  }
  return byCode;
}

function conditionText(c, index) {
  const target = index.get(c.question);
  const values = String(c.values ?? '').split(',').map((v) => v.trim()).filter(Boolean);
  const shown = values.map((v) => (target ? target.label(v) : v)).join(', ');
  return c.operator === 'is_answered' ? `${c.question} is answered` : `${c.question} ${OPERATORS[c.operator] ?? c.operator}: ${shown}`;
}

/* ---------- CSV ---------- */

function csvCell(value) {
  const s = value == null ? '' : String(value);
  return /[",\r\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function exportCsv(survey, pages, responses, index) {
  const columns = [
    { title: 'Submitted', get: (r) => r.createdAt },
    { title: 'Version', get: (r) => r.version },
    { title: 'Seconds', get: (r) => r.durationSec },
    { title: 'Branch', get: (r) => branchOf(r, pages) ?? '' },
  ];
  for (const page of pages) {
    for (const q of page.questions) {
      const head = (code, text) => (text ? `${code}: ${text}` : code);
      if (q.type === 'grid') {
        for (const row of q.options) columns.push({ title: head(row.key, row.label), get: (r) => (answered(r.answers[row.key]) ? scaleLabel(r.answers[row.key]) : '') });
        continue;
      }
      const label = index.get(q.code)?.label ?? ((v) => v);
      columns.push({ title: head(q.code, q.text), get: (r) => asList(r.answers[q.code]).map(label).join('; ') });
      if (q.options.some((o) => o.other)) columns.push({ title: `${q.code}: other (typed)`, get: (r) => r.answers[`${q.code}:other`] ?? '' });
    }
  }
  const lines = [columns.map((c) => csvCell(c.title)).join(','), ...responses.map((r) => columns.map((c) => csvCell(c.get(r))).join(','))];
  // The byte order mark makes Excel read the file as UTF-8, so "·" and "–" survive.
  const blob = new Blob([`﻿${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
  const a = Object.assign(document.createElement('a'), {
    href: URL.createObjectURL(blob),
    download: `${survey.slug}-${new Date().toISOString().slice(0, 10)}.csv`,
  });
  a.click();
  URL.revokeObjectURL(a.href);
}

function branchOf(response, pages) {
  for (const key of response.pages ?? []) {
    const page = pages.find((p) => p.key === key);
    if (page?.branchLabel) return page.branchLabel;
  }
  return null;
}

/* ---------- Charts ---------- */

function Bar({ label, count, total, note, unit }) {
  const theme = useTheme();
  const share = pct(count, total);
  return (
    <Box paddingBottom={2}>
      <Flex justifyContent="space-between" gap={4} paddingBottom={1}>
        <Typography variant="omega">{label}</Typography>
        <Typography variant="omega" textColor="neutral600" style={{ whiteSpace: 'nowrap' }}>
          {unit ? `${count} ${unit}` : `${count} · ${share}%`}{note ? ` · ${note}` : ''}
        </Typography>
      </Flex>
      <div style={{ height: 8, borderRadius: 4, background: theme.colors.neutral150, overflow: 'hidden' }}>
        <div style={{ width: `${share}%`, height: '100%', background: theme.colors.primary600 }} />
      </div>
    </Box>
  );
}

function Stat({ label, value }) {
  return (
    <Box background="neutral0" hasRadius shadow="tableShadow" padding={5} style={{ height: '100%' }}>
      <Typography variant="sigma" textColor="neutral600">{label}</Typography>
      <Box paddingTop={2}>
        <Typography variant="alpha">{value}</Typography>
      </Box>
    </Box>
  );
}

function average(values) {
  const numbers = values.filter((v) => v && v !== DONT_KNOW).map(Number);
  return numbers.length ? (numbers.reduce((a, b) => a + b, 0) / numbers.length).toFixed(2) : '-';
}

function QuestionResult({ q, responses, reached }) {
  const theme = useTheme();
  const [showAll, setShowAll] = useState(false);
  const values = responses.map((r) => r.answers[q.code]).filter(answered);
  const n = q.type === 'grid' ? responses.filter((r) => q.options.some((row) => answered(r.answers[row.key]))).length : values.length;

  let body = null;
  if (q.type === 'single' || q.type === 'multiple') {
    const others = responses.map((r) => r.answers[`${q.code}:other`]).filter(answered);
    body = (
      <>
        {q.options
          .map((o) => ({ o, count: values.filter((v) => asList(v).includes(o.key)).length }))
          .map(({ o, count }) => <Bar key={o.key} label={o.label} count={count} total={n} />)}
        {others.length > 0 && <TextList title="Typed under Other" items={others} />}
      </>
    );
  } else if (q.type === 'scale') {
    body = (
      <>
        <Typography variant="pi" textColor="neutral600">Average {average(values)} (1 = {q.lowLabel}, 5 = {q.highLabel}; "Don't know" left out)</Typography>
        <Box paddingTop={3}>{SCALE.map((v) => <Bar key={v} label={scaleLabel(v)} count={values.filter((x) => x === v).length} total={n} />)}</Box>
      </>
    );
  } else if (q.type === 'grid') {
    body = (
      <Box>
        <Typography variant="pi" textColor="neutral600">1 = {q.lowLabel}, 5 = {q.highLabel}. Average leaves out "Don't know".</Typography>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 12 }}>
          <thead>
            <tr>
              {['Statement', 'Avg', '1', '2', '3', '4', '5', "Don't know"].map((h) => (
                <th key={h} style={{ textAlign: h === 'Statement' ? 'left' : 'center', padding: '6px 8px', borderBottom: `1px solid ${theme.colors.neutral150}` }}>
                  <Typography variant="sigma" textColor="neutral600">{h}</Typography>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {q.options.map((row) => {
              const rowValues = responses.map((r) => r.answers[row.key]).filter(answered);
              return (
                <tr key={row.key}>
                  <td style={{ padding: '8px', borderBottom: `1px solid ${theme.colors.neutral150}` }}>
                    <Typography variant="omega"><b>{row.key}</b> {row.label}</Typography>
                  </td>
                  <td style={{ textAlign: 'center', borderBottom: `1px solid ${theme.colors.neutral150}` }}>
                    <Typography variant="omega" fontWeight="bold">{average(rowValues)}</Typography>
                  </td>
                  {SCALE.map((v) => {
                    const share = pct(rowValues.filter((x) => x === v).length, rowValues.length);
                    return (
                      <td key={v} style={{ textAlign: 'center', padding: 4, borderBottom: `1px solid ${theme.colors.neutral150}` }}>
                        <div style={{ borderRadius: 4, padding: '4px 0', background: `color-mix(in srgb, ${theme.colors.primary600} ${share}%, transparent)` }}>
                          <Typography variant="pi">{share}%</Typography>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </Box>
    );
  } else if (q.type === 'rank') {
    const places = q.rankCount ?? q.options.length;
    const scored = q.options
      .map((o) => {
        const at = Array.from({ length: places }, (_, i) => values.filter((v) => asList(v)[i] === o.key).length);
        return { o, at, points: at.reduce((sum, c, i) => sum + c * (places - i), 0) };
      })
      .sort((a, b) => b.points - a.points);
    const max = Math.max(1, ...scored.map((s) => s.points));
    body = (
      <>
        <Typography variant="pi" textColor="neutral600">
          Sorted by points: {places} for 1st place, down to 1 for {ORDINALS[places - 1] ?? 'last'}.
        </Typography>
        <Box paddingTop={3}>
          {scored.map(({ o, at, points }) => (
            <Bar key={o.key} label={o.label} count={points} total={max} unit="points" note={at.map((c, i) => `${ORDINALS[i]} ${c}`).join(', ')} />
          ))}
        </Box>
      </>
    );
  } else if (q.type === 'text') {
    body = <TextList items={values} showAll={showAll} onShowAll={() => setShowAll(true)} />;
  }

  return (
    <Box background="neutral0" hasRadius shadow="tableShadow" padding={6}>
      <Flex justifyContent="space-between" alignItems="flex-start" gap={4}>
        <Typography variant="delta" tag="h3">
          <Typography textColor="primary600" fontWeight="bold">{q.code}</Typography> {q.text ?? 'Rating grid'}
        </Typography>
        <Typography variant="pi" textColor="neutral600" style={{ whiteSpace: 'nowrap' }}>
          {n} answered of {reached} who reached this page
        </Typography>
      </Flex>
      <Box paddingTop={4}>{n ? body : <Typography textColor="neutral600">No answers yet.</Typography>}</Box>
    </Box>
  );
}

function TextList({ title, items, showAll = true, onShowAll }) {
  // The same text typed by several people is listed once, with how many.
  const counted = new Map();
  for (const t of items) {
    const key = t.trim();
    counted.set(key, (counted.get(key) ?? 0) + 1);
  }
  const all = [...counted.entries()].sort((a, b) => b[1] - a[1]);
  const shown = showAll ? all : all.slice(0, 10);
  return (
    <Box paddingTop={title ? 3 : 0}>
      {title && <Typography variant="sigma" textColor="neutral600">{title}</Typography>}
      <ul style={{ margin: '8px 0 0', paddingLeft: 18 }}>
        {shown.map(([t, n]) => (
          <li key={t} style={{ marginBottom: 6 }}>
            <Typography variant="omega">{t}</Typography>
            {n > 1 && <Typography variant="pi" textColor="neutral600"> ×{n}</Typography>}
          </li>
        ))}
      </ul>
      {!showAll && all.length > shown.length && (
        <Button variant="tertiary" size="S" onClick={onShowAll}>Show all {all.length}</Button>
      )}
    </Box>
  );
}

/* ---------- Structure ---------- */

/**
 * Groups branch pages under the condition that opens them. A branch whose condition uses a
 * question that is itself on a branch page sits inside that branch.
 */
function buildTree(pages) {
  const index = buildIndex(pages);
  const groups = new Map();
  const groupOfPage = new Map();
  for (const page of pages) {
    if (!page.showIf.length) continue;
    const id = JSON.stringify(page.showIf.map((c) => [c.question, c.operator, c.values]));
    if (!groups.has(id)) {
      const owners = page.showIf.map((c) => index.get(c.question)?.page.key).filter(Boolean);
      const parent = owners.map((k) => groupOfPage.get(k)).find(Boolean) ?? null;
      groups.set(id, { id, conditions: page.showIf, parent, pages: [] });
    }
    groups.get(id).pages.push(page);
    groupOfPage.set(page.key, id);
  }
  return { index, groups, groupOfPage };
}

function StructureView({ pages, responses }) {
  const theme = useTheme();
  const { index, groups, groupOfPage } = useMemo(() => buildTree(pages), [pages]);
  const reached = (key) => responses.filter((r) => (r.pages ?? []).includes(key)).length;

  const PageNode = ({ page }) => (
    <Box background="neutral0" hasRadius shadow="tableShadow" padding={4} marginBottom={3}>
      <Flex gap={3} alignItems="center" wrap="wrap">
        <Typography variant="pi" textColor="neutral600">#{page.order}</Typography>
        <Typography variant="delta">{page.title}</Typography>
        <Badge>{page.key}</Badge>
        {!page.published && <Badge active>Draft only, not on the site</Badge>}
        <Typography variant="pi" textColor="neutral600">Reached by {reached(page.key)}</Typography>
      </Flex>
      {page.section && <Typography variant="pi" textColor="neutral600">{page.section}</Typography>}
      <ul style={{ margin: '10px 0 0', paddingLeft: 18 }}>
        {page.questions.map((q) => (
          <li key={q.code} style={{ marginBottom: 4 }}>
            <Typography variant="omega">
              <b>{q.code}</b> {q.text ?? q.options.map((o) => o.key).join(', ')}{' '}
              <Typography variant="pi" textColor="neutral600">({TYPE_LABELS[q.type] ?? q.type}{q.required ? ', required' : ''})</Typography>
            </Typography>
            {q.showIf.length > 0 && (
              <Box>
                <Typography variant="pi" textColor="primary600">↳ Shown only if {q.showIf.map((c) => conditionText(c, index)).join(' and ')}</Typography>
              </Box>
            )}
          </li>
        ))}
      </ul>
    </Box>
  );

  const GroupNode = ({ group }) => {
    const children = [...groups.values()].filter((g) => g.parent === group.id);
    return (
      <Box marginBottom={4} paddingLeft={4} style={{ borderLeft: `3px solid ${theme.colors.primary600}` }}>
        <Box paddingBottom={3}>
          <Typography variant="omega" fontWeight="bold" textColor="primary600">Branch: if {group.conditions.map((c) => conditionText(c, index)).join(' and ')}</Typography>
        </Box>
        {group.pages.map((p) => <PageNode key={p.key} page={p} />)}
        {children.map((g) => <GroupNode key={g.id} group={g} />)}
      </Box>
    );
  };

  const shown = new Set();
  const top = [];
  for (const page of pages) {
    const id = groupOfPage.get(page.key);
    if (!id) top.push(<PageNode key={page.key} page={page} />);
    else {
      let root = groups.get(id);
      while (root.parent) root = groups.get(root.parent);
      if (!shown.has(root.id)) {
        shown.add(root.id);
        top.push(<GroupNode key={root.id} group={root} />);
      }
    }
  }
  return (
    <Box>
      <Box paddingBottom={4}>
        <Typography textColor="neutral600">
          Everyone sees the pages without a branch. A branch opens when the earlier answer matches. Edit the questions under Content Manager → Survey page, and the texts before and after them under Survey.
        </Typography>
      </Box>
      {top}
    </Box>
  );
}

/* ---------- Page ---------- */

function ResponseView({ response, pages, onPrev, onNext, position }) {
  const when = new Date(response.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  const branch = branchOf(response, pages);
  return (
    <Box background="neutral0" hasRadius shadow="tableShadow" padding={6}>
      <Flex justifyContent="space-between" alignItems="flex-start" gap={4} wrap="wrap" paddingBottom={5}>
        <Box>
          <Typography variant="beta" tag="h2">Response from {when}</Typography>
          <Flex gap={2} paddingTop={2} wrap="wrap">
            <Badge>Version {response.version}</Badge>
            {branch && <Badge active>{branch}</Badge>}
            <Badge>{formatDuration(response.durationSec)}</Badge>
            {response.email && <Badge>{response.email}</Badge>}
          </Flex>
        </Box>
        <Flex gap={2} alignItems="center">
          <Typography variant="pi" textColor="neutral600">{position}</Typography>
          <Button variant="tertiary" size="S" disabled={!onPrev} onClick={onPrev}>Previous</Button>
          <Button variant="tertiary" size="S" disabled={!onNext} onClick={onNext}>Next</Button>
        </Flex>
      </Flex>
      <ResponseAnswers pages={pages} answers={response.answers} />
    </Box>
  );
}

function ResponsesView({ responses, archive, currentPages, selectedId, onSelect }) {
  const index = Math.max(0, responses.findIndex((r) => r.id === selectedId));
  const selected = responses[index];
  if (!responses.length) return <Typography textColor="neutral600">No responses match the filter.</Typography>;
  return (
    <Flex gap={4} alignItems="flex-start" wrap="wrap">
      <Box background="neutral0" hasRadius shadow="tableShadow" padding={2} style={{ flex: '1 1 18rem', maxHeight: '75vh', overflowY: 'auto' }}>
        {responses.map((r) => {
          const active = r.id === selected?.id;
          return (
            <Box
              key={r.id}
              tag="button"
              type="button"
              onClick={() => onSelect(r.id)}
              padding={3}
              hasRadius
              background={active ? 'primary100' : 'neutral0'}
              style={{ display: 'block', width: '100%', textAlign: 'left', border: 0, cursor: 'pointer' }}
            >
              <Typography fontWeight={active ? 'bold' : 'regular'}>
                {new Date(r.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
              </Typography>
              <Typography variant="pi" textColor="neutral600" tag="div">
                {[`v${r.version}`, branchOf(r, pagesOfResponse(r, archive, currentPages)), r.email].filter(Boolean).join(' · ')}
              </Typography>
            </Box>
          );
        })}
      </Box>
      <Box style={{ flex: '3 1 32rem', minWidth: 0 }}>
        <ResponseView
          response={selected}
          pages={pagesOfResponse(selected, archive, currentPages)}
          position={`${index + 1} of ${responses.length}`}
          onPrev={index > 0 ? () => onSelect(responses[index - 1].id) : null}
          onNext={index < responses.length - 1 ? () => onSelect(responses[index + 1].id) : null}
        />
      </Box>
    </Flex>
  );
}

export default function SurveyResults() {
  const { get } = useFetchClient();
  const [slug, setSlug] = useState(null);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const linked = new URLSearchParams(window.location.search).get('response');
  const [tab, setTab] = useState(linked ? 'responses' : 'results');
  const [selectedId, setSelectedId] = useState(linked);
  const [version, setVersion] = useState('all');
  const [filters, setFilters] = useState([]);
  const [newFilterCode, setNewFilterCode] = useState('');

  useEffect(() => {
    let cancelled = false;
    setError(null);
    get(`/plainsea/survey-results${slug ? `?slug=${encodeURIComponent(slug)}` : ''}`)
      .then((res) => !cancelled && setData(res.data))
      .catch((e) => !cancelled && setError(e?.response?.data?.error ?? 'Could not load the survey results.'));
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const pages = data?.pages ?? [];
  // One version: its questions as they were. All versions: the current questions, plus any that
  // only older versions had, with their last wording.
  const livePages = useMemo(() => {
    const archive = data?.archive ?? {};
    if (version !== 'all' && archive[version]) return archive[version].pages;
    const current = pages.filter((p) => p.published);
    const older = Object.keys(archive).map(Number).sort((a, b) => b - a).map((v) => archive[v].pages);
    return older.reduce((acc, old) => withRemoved(acc, old), current);
  }, [pages, data, version]);
  const index = useMemo(() => buildIndex(livePages), [livePages]);
  const versions = useMemo(() => [...new Set((data?.responses ?? []).map((r) => r.version))].sort((a, b) => a - b), [data]);

  const responses = useMemo(
    () =>
      (data?.responses ?? []).filter(
        (r) =>
          (version === 'all' || String(r.version) === version) &&
          filters.every((f) => asList(r.answers[f.code]).includes(f.value)),
      ),
    [data, version, filters],
  );

  const filterable = [...index.entries()].filter(([, e]) => e.q.type !== 'text');
  const newFilter = index.get(newFilterCode);

  if (error) {
    return (
      <Page.Main>
        <Layouts.Header title="Survey results" />
        <Layouts.Content><Typography textColor="danger600">{error}</Typography></Layouts.Content>
      </Page.Main>
    );
  }
  if (!data) return <Page.Loading />;

  const { survey } = data;
  if (!survey) {
    return (
      <Page.Main>
        <Layouts.Header title="Survey results" />
        <Layouts.Content><Typography>No survey yet. Create one under Content Manager → Survey.</Typography></Layouts.Content>
      </Page.Main>
    );
  }

  const branches = new Map();
  for (const r of responses) {
    const b = branchOf(r, livePages) ?? 'No branch';
    branches.set(b, (branches.get(b) ?? 0) + 1);
  }
  const reached = (key) => responses.filter((r) => (r.pages ?? []).includes(key)).length;

  return (
    <Page.Main>
      <Page.Title>Survey results</Page.Title>
      <Layouts.Header
        title="Survey results"
        subtitle={`${survey.title} · version ${survey.version}${survey.published ? '' : ' · not published'}`}
        primaryAction={
          <Flex gap={2}>
            <LinkButton variant="tertiary" startIcon={<ExternalLink />} href={data.surveyUrl} target="_blank" rel="noreferrer">
              Open survey
            </LinkButton>
            <Button startIcon={<Download />} disabled={!responses.length} onClick={() => exportCsv(survey, livePages, responses, index)}>
              Export CSV ({responses.length})
            </Button>
          </Flex>
        }
      />
      <Layouts.Content>
        <Flex gap={3} wrap="wrap" paddingBottom={6} alignItems="flex-end">
          {data.surveys.length > 1 && (
            <Box minWidth="16rem">
              <SingleSelect aria-label="Survey" value={survey.slug} onChange={(v) => { setSlug(v); setFilters([]); setVersion('all'); }}>
                {data.surveys.map((s) => <SingleSelectOption key={s.slug} value={s.slug}>{s.title}</SingleSelectOption>)}
              </SingleSelect>
            </Box>
          )}
          <Button variant={tab === 'results' ? 'default' : 'tertiary'} onClick={() => setTab('results')}>Results</Button>
          <Button variant={tab === 'responses' ? 'default' : 'tertiary'} onClick={() => setTab('responses')}>Responses</Button>
          <Button variant={tab === 'structure' ? 'default' : 'tertiary'} onClick={() => setTab('structure')}>Structure</Button>
        </Flex>

        {tab === 'structure' ? (
          <StructureView pages={pages} responses={data.responses} />
        ) : tab === 'responses' ? (
          <ResponsesView
            responses={data.responses}
            archive={data.archive}
            currentPages={pages.filter((p) => p.published)}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        ) : (
          <>
            <Box background="neutral0" hasRadius shadow="tableShadow" padding={4} marginBottom={6}>
              <Flex gap={3} wrap="wrap" alignItems="center">
                <Typography variant="sigma" textColor="neutral600">Filter</Typography>
                <Box minWidth="10rem">
                  <SingleSelect aria-label="Version" size="S" value={version} onChange={(v) => setVersion(String(v))}>
                    <SingleSelectOption value="all">All versions</SingleSelectOption>
                    {versions.map((v) => <SingleSelectOption key={v} value={String(v)}>Version {v}</SingleSelectOption>)}
                  </SingleSelect>
                </Box>
                <Box minWidth="18rem">
                  <SingleSelect aria-label="Add a filter" size="S" placeholder="Add a filter: question…" value={newFilterCode} onChange={(v) => setNewFilterCode(String(v))}>
                    {filterable.map(([code, e]) => (
                      <SingleSelectOption key={code} value={code}>{`${code} ${e.row ? e.row.label : e.q.text ?? ''}`.slice(0, 90)}</SingleSelectOption>
                    ))}
                  </SingleSelect>
                </Box>
                {newFilter && (
                  <Box minWidth="16rem">
                    <SingleSelect
                      aria-label="Answer"
                      size="S"
                      placeholder="…answer"
                      value=""
                      onChange={(v) => {
                        setFilters((prev) => [...prev.filter((f) => f.code !== newFilterCode), { code: newFilterCode, value: String(v) }]);
                        setNewFilterCode('');
                      }}
                    >
                      {(newFilter.q.type === 'scale' || newFilter.q.type === 'grid' ? SCALE : newFilter.q.options.map((o) => o.key)).map((v) => (
                        <SingleSelectOption key={v} value={v}>{newFilter.label(v)}</SingleSelectOption>
                      ))}
                    </SingleSelect>
                  </Box>
                )}
                {filters.map((f) => (
                  <Tag key={f.code} icon={<Cross />} onClick={() => setFilters((prev) => prev.filter((x) => x.code !== f.code))}>
                    {`${f.code} = ${index.get(f.code)?.label(f.value) ?? f.value}`}
                  </Tag>
                ))}
              </Flex>
            </Box>

            {version !== 'all' && (
              <Box paddingBottom={4}>
                <Typography textColor="neutral600">
                  {data.archive?.[version]
                    ? `Questions and answers as they were in version ${version}.`
                    : `No saved copy of version ${version}; the current questions are shown.`}
                </Typography>
              </Box>
            )}
            <Flex gap={4} wrap="wrap" alignItems="stretch" paddingBottom={6}>
              <Box style={{ flex: '1 1 12rem' }}><Stat label="Responses" value={responses.length} /></Box>
              <Box style={{ flex: '1 1 12rem' }}><Stat label="Median time" value={formatDuration(median(responses.map((r) => r.durationSec)))} /></Box>
              <Box background="neutral0" hasRadius shadow="tableShadow" padding={5} style={{ flex: '2 1 22rem' }}>
                <Typography variant="sigma" textColor="neutral600">By branch</Typography>
                <Box paddingTop={2}>
                  {[...branches.entries()].sort((a, b) => b[1] - a[1]).map(([b, c]) => <Bar key={b} label={b} count={c} total={responses.length} />)}
                  {!branches.size && <Typography textColor="neutral600">No responses yet.</Typography>}
                </Box>
              </Box>
            </Flex>

            {livePages.map((page) => {
              const reach = reached(page.key);
              return (
                <Box key={page.key} paddingBottom={8}>
                  <Flex gap={3} alignItems="center" paddingBottom={3} wrap="wrap">
                    <Typography variant="beta" tag="h2">{page.title}</Typography>
                    {page.branchLabel && <Badge active>{page.branchLabel}</Badge>}
                    {page.section && <Typography variant="pi" textColor="neutral600">{page.section}</Typography>}
                    {page.removed && <Badge>Not in the current version</Badge>}
                  </Flex>
                  <Flex direction="column" alignItems="stretch" gap={4}>
                    {page.questions.map((q) => (
                      <Box key={q.code}>
                        {q.removed && !page.removed && <Box paddingBottom={1}><Badge>Not in the current version</Badge></Box>}
                        <QuestionResult q={q} responses={responses.filter((r) => (r.pages ?? []).includes(page.key))} reached={reach} />
                      </Box>
                    ))}
                  </Flex>
                </Box>
              );
            })}
          </>
        )}
      </Layouts.Content>
    </Page.Main>
  );
}
