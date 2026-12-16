'use strict';

// Help text shown under the Glossary Term, Comparison and Trust page fields in the admin edit form.
//
// Strapi keeps these descriptions in the database (the Content Manager's
// "Configure the view" settings), not in schema.json, so text typed there by
// hand would exist only in the environment it was typed in. Setting it here on
// every startup keeps local and Strapi Cloud the same and keeps the text in git.
// Only `description` (and `placeholder` where given) is written; labels, field
// order and every other view setting stay as editors left them.

const HELP = {
  'api::glossary-term.glossary-term': {
    title: {
      description: 'Full name of the term, e.g. "Penetration Testing as a Service".',
    },
    slug: {
      description: 'Page address: plainsea.com/glossary/<slug>. Required to publish. Keep it short; do not change it once published.',
      placeholder: 'e.g. ptaas',
    },
    abbreviation: {
      description: 'Short form, if there is one (PTaaS, CVSS). Otherwise leave empty.',
      placeholder: 'e.g. PTaaS',
    },
    shortDefinition: {
      description: '1-2 sentences: what is it? Shown in the list, in Google and to AI assistants.',
    },
    isPillar: {
      description: 'On only for key topics like PTaaS. Shown first, with a full page layout.',
    },
    linkTo: {
      description: 'Only if another page on the site already covers this term. The glossary then links there instead.',
      placeholder: 'e.g. /ai-penetration-testing',
    },
    body: {
      description: 'The full explanation, ideally 400+ words. Very short pages rarely show in Google.',
    },
    blocks: {
      description: 'Optional extra sections after the text. Mainly for key topics.',
    },
    faq: {
      description: 'Common questions with short answers. Can show directly in Google results.',
    },
    relatedTerms: {
      description: 'Terms to link at the bottom of the page.',
    },
    cover: {
      description: 'Optional. Used for LinkedIn and X shares and on the Key topics card.',
    },
    showCoverOnPage: {
      description: 'Turn on to also show the cover image at the top of the term page.',
    },
    seoTitle: {
      description: 'Title in Google, up to ~60 characters. If empty, the term title is used.',
    },
    seoDescription: {
      description: 'Text in Google, up to ~155 characters. If empty, the short definition is used.',
    },
  },
  'api::comparison.comparison': {
    title: {
      description: 'The page heading, e.g. "Pentera vs Plainsea".',
    },
    slug: {
      description: 'Page address: plainsea.com/compare/<slug>. Required to publish. Do not change it once published.',
      placeholder: 'e.g. pentera-vs-plainsea',
    },
    kind: {
      description: 'Vendor: another product compared with Plainsea. Approach: two ways of testing, e.g. automated vs manual.',
    },
    optionA: {
      description: 'Vendor pages: the other product, e.g. "Pentera". Approach pages: the first approach.',
    },
    optionB: {
      description: 'Vendor pages: always "Plainsea". Approach pages: the second approach.',
    },
    summary: {
      description: '2-3 sentences: which to choose and when. Shown first on the page, in Google and to AI assistants.',
    },
    rows: {
      description: 'The comparison table. One row per criterion, e.g. "How often it runs".',
    },
    whenToChooseA: {
      description: 'When the first option is the better choice. Be fair: a balanced page is more convincing.',
    },
    whenToChooseB: {
      description: 'When the second option is the better choice.',
    },
    plainseaFit: {
      description: 'Approach pages only, optional: a short paragraph on where Plainsea fits. Not shown on vendor pages.',
    },
    body: {
      description: 'Optional. Longer explanation shown after the table.',
    },
    faq: {
      description: 'Common questions with short answers. Also sent to Google as FAQ data.',
    },
    sources: {
      description: 'Where the facts come from. Needed for any claim about another product.',
    },
    lastReviewed: {
      description: 'The day you last checked every fact on this page. Shown as "Last reviewed".',
    },
    cover: {
      description: 'Optional. Used for LinkedIn and X shares.',
    },
    seoTitle: {
      description: 'Title in Google, up to ~60 characters. If empty, the title is used.',
    },
    seoDescription: {
      description: 'Text in Google, up to ~155 characters. If empty, the summary is used.',
    },
  },
  'api::trust-page.trust-page': {
    title: { description: 'The page heading, e.g. "Trust and security".' },
    intro: {
      description: '1-2 sentences under the heading. Also used in Google and by AI assistants when SEO description is empty.',
    },
    certifications: {
      description: 'Only certifications and reports we hold ourselves. Write "SOC 2 Type II", never "SOC 2 certified" or "compliant".',
    },
    sections: {
      description: 'One section per topic, e.g. "How we protect customer data" or "How AI agents are controlled".',
    },
    documentRequest: {
      description: 'The box asking visitors to request the SOC 2 report or a security questionnaire.',
    },
    faq: { description: 'Common security questions with short answers. Also sent to Google as FAQ data.' },
    lastUpdated: { description: 'The day you last checked every fact on this page. Shown as "Last updated".' },
    seoTitle: { description: 'Title in Google, up to ~60 characters. If empty, "<title> | Plainsea" is used.' },
    seoDescription: { description: 'Text in Google, up to ~155 characters. If empty, the intro is used.' },
  },
  'api::case-study.case-study': {
    title: { description: 'The story headline, exactly as the customer approved it.' },
    slug: {
      description: 'Page address: plainsea.com/case-studies/<slug>. Required to publish. Do not change it once published.',
      placeholder: 'e.g. ovation-incentives',
    },
    customerName: { description: 'The company name, e.g. "Ovation Incentives".' },
    customerLogo: {
      description: 'Only with the customer\'s written permission. SVG or transparent PNG.',
    },
    logoOnLightBackground: {
      description: 'On: the logo sits on a white tile, for dark or coloured logos. Turn off only for a white logo made for dark backgrounds.',
    },
    customerWebsite: {
      description: 'Optional: the customer\'s site (https://...). Not shown on the page, only told to Google. To link it on the page, link the name in the text.',
    },
    industry: { description: 'Optional, short, e.g. "Rewards and incentives". Shown on the case study card.' },
    storyDate: { description: 'The date shown on the story. Also sorts the list, newest first.' },
    summary: {
      description: 'Optional, 1-2 sentences for the case studies list. If empty, the first highlight is shown instead.',
    },
    quote: { description: 'The main quote shown at the top, with its attribution, as the customer wrote it.' },
    screenshot: {
      description: 'Optional: a screenshot of the customer\'s site or product, with their permission. Shown on the story page in a browser frame. Wide images (16:9 or 16:10) look best.',
    },
    highlights: {
      description: 'Up to 3 headline results shown at the top. Value is the big text ("~2 hours"), caption the small text under it.',
    },
    atAGlance: { description: 'The "At a glance" facts, e.g. Customer, Founded, Challenge, Results.' },
    body: {
      description: 'The full story as the customer approved it. Use ## for section headings and > for quotes.',
    },
    people: {
      description: 'People quoted in the story, with their LinkedIn profile. Upload the photo here: LinkedIn photos cannot be loaded automatically.',
    },
    cover: { description: 'Optional. Used for LinkedIn and X shares.' },
    seoTitle: { description: 'Title in Google, up to ~60 characters. If empty, the title is used.' },
    seoDescription: { description: 'Text in Google, up to ~155 characters. If empty, the summary is used.' },
  },
  'api::research.research': {
    title: { description: 'The headline, e.g. "PHP2Shell: CVEs, Affected Versions and Fixes".' },
    slug: {
      description: 'Page address: plainsea.com/research/<slug>. Required to publish. Do not change it once published.',
      placeholder: 'e.g. php2shell-cve-2026-109618',
    },
    advisoryId: {
      description: 'Plainsea advisory number: PS-<year>-<number>, the next free one. Shown at the top of the page and in the /research list.',
      placeholder: 'e.g. PS-2026-003',
    },
    publishedDate: { description: 'The date shown on the page. Also sorts /research, newest first.' },
    researchType: {
      description: 'Vulnerability: one CVE or issue. Report: findings from data. Technique: how an attack works. The matching details block appears below.',
    },
    affectedProducts: {
      description: 'Products this is about, one per line, e.g. "PHP" or "Apache HTTP Server". Shown as a tag and used by the product filter on /research.',
      placeholder: 'e.g. PHP',
    },
    summary: {
      description: '2-3 sentences: the answer first. Shown at the top as "Summary", in Google and to AI assistants.',
    },
    cover: { description: 'Optional, ideally 1200 x 630. Shown in the /research list and used for LinkedIn and X shares.' },
    vulnerabilityDetails: { description: 'Facts for the At a glance box. Shown when the type is Vulnerability.' },
    reportDetails: { description: 'Headline numbers and method for the At a glance box. Shown when the type is Report.' },
    techniqueDetails: { description: 'MITRE ATT&CK mapping for the At a glance box. Shown when the type is Technique.' },
    body: { description: 'The full write-up. Use ## for section headings: they become the table of contents.' },
    faq: { description: 'Common questions with short answers. Also sent to Google as FAQ data.' },
    sources: { description: 'Where the facts come from: NVD, the vendor advisory, the fix commit. Needed for every CVE claim.' },
    lastReviewed: { description: 'The day you last checked every fact. Shown as "Last reviewed".' },
    relatedArticles: { description: 'Blog posts about the same topic, linked at the end of the page.' },
    seoTitle: { description: 'Title in Google, up to ~60 characters. If empty, the title is used.' },
    seoDescription: { description: 'Text in Google, up to ~155 characters. If empty, the summary is used.' },
  },
  'api::compliance-page.compliance-page': {
    title: { description: 'The page heading, as people search for it, e.g. "NIS2 Penetration Testing".' },
    slug: {
      description: 'Page address: plainsea.com/compliance/<slug>. Required to publish. Do not change it once published.',
      placeholder: 'e.g. nis2-penetration-testing',
    },
    framework: {
      description: 'Short name of the regulation or standard. Shown as a badge and in the /compliance list.',
      placeholder: 'e.g. NIS2',
    },
    frameworkFullName: {
      description: 'Optional official name, e.g. "Directive (EU) 2022/2555".',
    },
    region: {
      description: 'Optional: where it applies, e.g. "EU" or "Global".',
      placeholder: 'e.g. EU',
    },
    summary: {
      description: '2-3 sentences: what the regulation asks for in testing and how Plainsea helps. Shown first, in Google and to AI assistants.',
    },
    appliesTo: { description: 'Who must comply: sectors, company size, dates. Short paragraphs or a list.' },
    requirements: {
      description: 'The requirements table: one row per requirement related to testing, with how far Plainsea covers it. Be honest: use Partly or Not covered where it applies.',
    },
    notCovered: {
      description: 'What Plainsea does not cover for this regulation and what the customer needs besides it. Required for trust: never imply full compliance.',
    },
    evidence: { description: 'What the customer can show an auditor: reports, retest reports, scope records.' },
    body: { description: 'Optional longer explanation. Use ## for section headings.' },
    faq: { description: 'Common questions with short answers. Also sent to Google as FAQ data.' },
    sources: { description: 'The official texts and guidance the page is based on. Needed for every requirement.' },
    lastReviewed: { description: 'The day you last checked every fact on this page. Shown as "Last reviewed".' },
    cover: { description: 'Optional, ideally 1200 x 630. Used for LinkedIn and X shares.' },
    seoTitle: { description: 'Title in Google, up to ~60 characters. If empty, the title is used.' },
    seoDescription: { description: 'Text in Google, up to ~155 characters. If empty, the summary is used.' },
  },
  'elements.compliance-requirement': {
    reference: { description: 'Where it is in the text, e.g. "Article 21(2)(f)" or "Req. 11.4.1".' },
    requirement: { description: 'What it asks for, in plain words. One or two sentences.' },
    howPlainseaHelps: { description: 'How Plainsea supports it. Leave empty when not covered.' },
    coverage: { description: 'Supported: Plainsea covers it. Partly: it helps, but the customer needs more. Not covered: outside what Plainsea does.' },
  },
  'elements.vulnerability-details': {
    cveIds: { description: 'One CVE per line, e.g. CVE-2026-109618.' },
    severity: { description: 'From the vendor or NVD. Use the highest if there are several CVEs.' },
    cvss: { description: 'Optional CVSS base score, 0-10.' },
    affectedVersions: { description: 'Used only when the version table below is empty. One range per line.' },
    fixedVersions: { description: 'Used only when the version table below is empty. One release per line.' },
    exploitedInTheWild: { description: 'Yes only with a public source (e.g. CISA KEV). Otherwise Unknown.' },
    status: { description: 'Patch available, mitigation only (no fix yet, a workaround exists) or no fix.' },
    versions: { description: 'One row per release line: what is affected and which version fixes it. Shown as a table.' },
    discoveredDate: { description: 'Optional. When the issue was found. Dates fill the timeline on the page.' },
    exploitedDate: { description: 'Optional. First known exploitation, only with a public source.' },
    disclosedDate: { description: 'When the CVE or advisory was made public.' },
    fixedDate: { description: 'When the fixed releases came out.' },
  },
  'elements.version-row': {
    branch: { description: 'The release line, e.g. "PHP 8.4".' },
    affected: { description: 'What is affected, e.g. "Before 8.4.27".' },
    fixed: { description: 'The fixed release, e.g. "8.4.27". Leave empty if there is no fix.' },
  },
  'elements.report-details': {
    keyNumbers: { description: 'Up to 3 headline numbers. Value is the big text ("38%"), caption the line under it.' },
    period: { description: 'When the data is from, e.g. "Jul to Sep 2026".' },
    sample: { description: 'How much data, e.g. "1,200 tests across 140 environments".' },
    methodology: { description: '2-4 sentences on how the data was gathered and anonymised.' },
  },
  'elements.technique-details': {
    mitreTechniques: { description: 'One per line with its ID, e.g. "T1078 Valid Accounts".' },
    attackStage: { description: 'Where in an attack this happens.' },
    relatedCves: { description: 'Optional. One CVE per line.' },
  },
  'api::testimonial.testimonial': {
    logoOnLightBackground: {
      description: 'Turn on for a dark or coloured logo: it then sits on a white tile so it can be read on the dark site.',
    },
    caseStudy: {
      description: 'Optional: the customer\'s case study. The whole quote card then links to it.',
    },
  },
  'elements.highlight': {
    label: { description: 'Optional small label above, e.g. "Time per test".' },
    value: { description: 'The big text, e.g. "~2 hours".' },
    caption: { description: 'Optional small text under it, e.g. "instead of 1+ day per test".' },
  },
  'elements.person': {
    name: { description: 'Full name, e.g. "Ceno Milov".' },
    role: { description: 'Job title and company, e.g. "IT Manager, Ovation Incentives".' },
    linkedinUrl: { description: 'Their LinkedIn profile: https://www.linkedin.com/in/...' },
    photo: { description: 'Square photo, with the person\'s permission. Save it from LinkedIn or ask them for one.' },
  },
  'elements.certification': {
    name: { description: 'Exact name, e.g. "ISO/IEC 27001" or "SOC 2 Type II".' },
    issuer: { description: 'Who issued or audited it, e.g. "DNV". Leave empty if unsure.' },
    description: { description: 'One sentence: what it covers.' },
    badge: { description: 'The certification logo.' },
    link: { description: 'Optional: a certificate page or news post (https://... or /news/...).' },
  },
  'elements.trust-section': {
    title: { description: 'Section heading, e.g. "How we protect customer data".' },
    icon: { description: 'Optional icon next to the heading.' },
    body: { description: 'Short paragraphs or a list. Only facts we can back up.' },
  },
  'elements.comparison-row': {
    criterion: { description: 'What is compared, e.g. "Proof of exploitability".' },
    optionA: { description: 'How the first option does on this point. One short sentence.' },
    optionB: { description: 'How the second option does on this point.' },
  },
  'elements.source-link': {
    label: { description: 'What the source is, e.g. "NIST SP 800-115".' },
    url: { description: 'Full link (https://...) or a page on this site (/glossary/ptaas).' },
  },
  'elements.faq-item': {
    question: {
      description: 'As people would ask it, e.g. "How is PTaaS different from a pentest?"',
    },
    answer: {
      description: '2-4 sentences. Answer first, then details.',
    },
  },
  'api::survey.survey': {
    beforeSurvey: {
      label: 'Before the survey',
      description: 'The first screen, before any question: small label, title (also the survey name), text and the start button.',
    },
    afterQuestions: {
      label: 'After the questions',
      description: 'The last screen before sending: small label, title, the consent checkbox text (in Body) and the submit button.',
    },
    reportSignup: {
      label: 'Report signup',
      description: 'Optional email field on the last step for people who want the results report. Leave empty to hide it. The email is saved with the answers in Survey response.',
    },
    thankYou: {
      label: 'Thank you',
      description: 'Shown after the answers are sent: small label, title and text. No button.',
    },
    version: {
      description: 'Set automatically. When a published question changes after answers have come in, the version goes up by 1, and Survey results keeps the questions of every version.',
    },
    hideFromSearch: { description: 'On: Google does not list the survey; people reach it only by link.' },
  },
  'survey.section': {
    label: { description: 'Small text above the title, e.g. "Market research survey".' },
    title: { description: 'The heading.' },
    body: { description: 'The text. Markdown: paragraphs and bullet lists. In After the questions: the consent checkbox text.' },
    buttonLabel: { description: 'Before the survey: e.g. "Start the survey". After the questions: e.g. "Submit". Thank you: leave empty.' },
  },
  'survey.report-signup': {
    question: { description: 'Shown above the email field, e.g. "Would you like a copy of the results report?"' },
    hint: { description: 'Small text under it, e.g. what the email is used for.' },
    consent: {
      description: 'The GDPR checkbox shown once an email is typed; it must be ticked to send. Markdown: links like [Privacy Notice](/privacy) open in a new tab. It must be ticked before an email can be sent.',
    },
  },
  'api::survey-page.survey-page': {
    order: { description: 'Position in the survey: lower first. Leave gaps (10, 20, 30) so a page can go in between later.' },
    key: { description: 'Short ID saved with each response, e.g. "b1". Lowercase letters, digits and dashes. Do not change once there are responses.' },
    section: { description: 'Small text above the page title, e.g. "Section B · Developer track".' },
    branchLabel: { description: 'Optional. Shown as "Your track: ..." on pages of a branch, e.g. "Developer track".' },
    showIf: { description: 'Empty: everyone sees the page. Otherwise only people whose earlier answers match all conditions. This is how the survey branches.' },
    questions: { description: 'Questions in the order shown.' },
  },
  'survey.question': {
    code: { description: 'Unique in the survey, e.g. B8. Answers are saved under it, so do not change it once there are responses.' },
    type: {
      description: 'single: one answer. multiple: several. scale: 1 to 5 plus "Don\'t know". grid: several statements rated 1 to 5 (rows go in Options). rank: put the top N in order. text: free text.',
    },
    text: { description: 'The question. May be empty only for a grid, when the page text introduces it.' },
    hint: { description: 'Small text under the question, e.g. "Pick up to 2."' },
    required: { description: 'On: people cannot go to the next page without answering.' },
    maxChoices: { description: 'Only for multiple: the most options someone can pick. Empty: no limit.' },
    rankCount: { description: 'Only for rank: how many places to fill, e.g. 3.' },
    lowLabel: { description: 'Scale and grid: what 1 means, e.g. "Strongly disagree".' },
    highLabel: { description: 'Scale and grid: what 5 means, e.g. "Strongly agree".' },
    options: { description: 'The answers to choose from. For a grid, the statements (rows); each row key is then its own code, e.g. B1.' },
    showIf: { description: 'Empty: always shown on this page. Otherwise only when earlier answers match all conditions.' },
  },
  'survey.option': {
    key: {
      description: 'Short ID saved instead of the text, e.g. "phishing". Change the label freely, but not the key once there are responses.',
    },
    label: { description: 'The text people see.' },
    exclusive: { description: 'On for "None" or "Don\'t know": picking it clears the other options.' },
    other: { description: 'On for "Other": shows a box to type the answer.' },
  },
  'survey.condition': {
    question: { description: 'Code of an earlier question, e.g. A1.' },
    operator: {
      description: 'is_one_of: the answer is one of the values. is_not_one_of: answered, but none of the values. has_answer_other_than: answered with something besides the values (e.g. besides None). is_answered: any answer.',
    },
    values: { description: 'Option keys separated by commas, e.g. developer, devops. For a scale or grid: 1 to 5 or dont_know.' },
  },
};

async function applyHelp(service, model, fields) {
  const configuration = await service.findConfiguration(model);
  const { metadatas = {} } = configuration;
  let changed = false;

  for (const [field, help] of Object.entries(fields)) {
    const edit = metadatas[field]?.edit;
    if (!edit) continue;

    for (const [key, value] of Object.entries(help)) {
      if (edit[key] !== value) {
        edit[key] = value;
        changed = true;
      }
    }
  }

  if (changed) {
    // uid (and, for components, category) are added by findConfiguration, not stored.
    const { uid, category, ...rest } = configuration;
    await service.updateConfiguration(model, rest);
  }
}

async function setGlossaryAdminHelp(strapi) {
  const contentManager = strapi.plugin('content-manager');

  for (const [uid, fields] of Object.entries(HELP)) {
    const isComponent = !uid.startsWith('api::');
    const model = isComponent ? strapi.components[uid] : strapi.contentTypes[uid];
    if (!model) continue;

    const service = contentManager.service(isComponent ? 'components' : 'content-types');
    await applyHelp(service, model, fields);
  }
}

module.exports = setGlossaryAdminHelp;
