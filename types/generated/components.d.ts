import type { Schema, Struct } from '@strapi/strapi';

export interface BlocksCards extends Struct.ComponentSchema {
  collectionName: 'components_blocks_cards';
  info: {
    description: 'A grid of icon cards';
    displayName: 'Cards';
    icon: 'dashboard';
  };
  attributes: {
    cards: Schema.Attribute.Component<'elements.card', true>;
    columns: Schema.Attribute.Enumeration<['auto', 'two', 'three']> &
      Schema.Attribute.DefaultTo<'auto'>;
    eyebrow: Schema.Attribute.String;
    iconPosition: Schema.Attribute.Enumeration<
      ['beside-title', 'above-title']
    > &
      Schema.Attribute.DefaultTo<'beside-title'>;
    intro: Schema.Attribute.Text;
    title: Schema.Attribute.String;
  };
}

export interface BlocksChecklist extends Struct.ComponentSchema {
  collectionName: 'components_blocks_checklist';
  info: {
    description: 'A list of points with check marks';
    displayName: 'Checklist';
    icon: 'check';
  };
  attributes: {
    backgroundImage: Schema.Attribute.Media<'images'>;
    eyebrow: Schema.Attribute.String;
    items: Schema.Attribute.Component<'elements.checklist-item', true>;
    title: Schema.Attribute.String;
  };
}

export interface BlocksCta extends Struct.ComponentSchema {
  collectionName: 'components_blocks_cta';
  info: {
    description: 'A closing call to action with one button';
    displayName: 'Call to action';
    icon: 'cursor';
  };
  attributes: {
    buttonLabel: Schema.Attribute.String;
    buttonLink: Schema.Attribute.String;
    eyebrow: Schema.Attribute.String;
    text: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface BlocksFeaturePanel extends Struct.ComponentSchema {
  collectionName: 'components_blocks_feature_panel';
  info: {
    description: 'One panel: heading, text, a checklist and a button on the left, short facts on the right';
    displayName: 'Feature panel';
    icon: 'star';
  };
  attributes: {
    buttonLabel: Schema.Attribute.String;
    buttonLink: Schema.Attribute.String;
    eyebrow: Schema.Attribute.String;
    facts: Schema.Attribute.Component<'elements.fact', true>;
    items: Schema.Attribute.Component<'elements.checklist-item', true>;
    text: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface BlocksHero extends Struct.ComponentSchema {
  collectionName: 'components_blocks_hero';
  info: {
    description: 'Page header with title, text, image and buttons (for pages without their own header)';
    displayName: 'Hero';
    icon: 'layout';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'>;
    primaryButtonLabel: Schema.Attribute.String;
    primaryButtonLink: Schema.Attribute.String;
    secondaryButtonLabel: Schema.Attribute.String;
    secondaryButtonLink: Schema.Attribute.String;
    text: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface BlocksImageText extends Struct.ComponentSchema {
  collectionName: 'components_blocks_image_text';
  info: {
    description: 'An image next to Markdown text';
    displayName: 'Image and text';
    icon: 'picture';
  };
  attributes: {
    body: Schema.Attribute.RichText;
    eyebrow: Schema.Attribute.String;
    framed: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    image: Schema.Attribute.Media<'images'> & Schema.Attribute.Required;
    imagePosition: Schema.Attribute.Enumeration<['right', 'left']> &
      Schema.Attribute.DefaultTo<'right'>;
    title: Schema.Attribute.String;
  };
}

export interface BlocksMetrics extends Struct.ComponentSchema {
  collectionName: 'components_blocks_metrics';
  info: {
    description: 'A strip of headline numbers';
    displayName: 'Metrics';
    icon: 'chartCircle';
  };
  attributes: {
    backgroundImage: Schema.Attribute.Media<'images'>;
    eyebrow: Schema.Attribute.String;
    items: Schema.Attribute.Component<'elements.metric', true>;
    title: Schema.Attribute.String;
  };
}

export interface BlocksRichText extends Struct.ComponentSchema {
  collectionName: 'components_blocks_rich_text';
  info: {
    description: 'A heading with Markdown text, and an optional wide image under them';
    displayName: 'Rich text';
    icon: 'feather';
  };
  attributes: {
    body: Schema.Attribute.RichText;
    eyebrow: Schema.Attribute.String;
    framed: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    image: Schema.Attribute.Media<'images'>;
    layout: Schema.Attribute.Enumeration<
      ['heading-left', 'heading-right', 'centered']
    > &
      Schema.Attribute.DefaultTo<'heading-left'>;
    title: Schema.Attribute.String;
  };
}

export interface BlocksTabs extends Struct.ComponentSchema {
  collectionName: 'components_blocks_tabs';
  info: {
    description: "A list of tabs on the left; the selected tab's text shows on the right";
    displayName: 'Tabs';
    icon: 'layer';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    intro: Schema.Attribute.Text;
    tabs: Schema.Attribute.Component<'elements.tab', true>;
    title: Schema.Attribute.String;
  };
}

export interface BlocksTestimonial extends Struct.ComponentSchema {
  collectionName: 'components_blocks_testimonial';
  info: {
    description: 'One testimonial from the Testimonials collection';
    displayName: 'Testimonial';
    icon: 'quote';
  };
  attributes: {
    testimonial: Schema.Attribute.Relation<
      'oneToOne',
      'api::testimonial.testimonial'
    >;
  };
}

export interface BlocksTextList extends Struct.ComponentSchema {
  collectionName: 'components_blocks_text_list';
  info: {
    description: 'A heading and Markdown text on the left, a column of linked items on the right';
    displayName: 'Text and list';
    icon: 'bulletList';
  };
  attributes: {
    body: Schema.Attribute.RichText;
    eyebrow: Schema.Attribute.String;
    items: Schema.Attribute.Component<'elements.list-item', true>;
    title: Schema.Attribute.String;
  };
}

export interface ElementsCard extends Struct.ComponentSchema {
  collectionName: 'components_elements_card';
  info: {
    description: 'A card with an icon, title and text';
    displayName: 'Card';
    icon: 'dashboard';
  };
  attributes: {
    description: Schema.Attribute.Text;
    icon: Schema.Attribute.Text &
      Schema.Attribute.CustomField<
        'plugin::icons-field.icon',
        {
          outputFormat: 'name';
          selection: 'phosphor';
          showIconLabel: true;
        }
      >;
    image: Schema.Attribute.Media<'images'>;
    link: Schema.Attribute.String;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ElementsCertification extends Struct.ComponentSchema {
  collectionName: 'components_elements_certifications';
  info: {
    description: 'A certification or audit report, e.g. ISO/IEC 27001 or SOC 2 Type II';
    displayName: 'Certification';
    icon: 'shield';
  };
  attributes: {
    badge: Schema.Attribute.Media<'images'>;
    description: Schema.Attribute.Text;
    issuer: Schema.Attribute.String;
    link: Schema.Attribute.String;
    name: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ElementsChecklistItem extends Struct.ComponentSchema {
  collectionName: 'components_elements_checklist_item';
  info: {
    description: 'One line with a check mark';
    displayName: 'Checklist item';
    icon: 'check';
  };
  attributes: {
    text: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ElementsComparisonRow extends Struct.ComponentSchema {
  collectionName: 'components_elements_comparison_rows';
  info: {
    description: 'One row of a comparison table: what is compared and how each option does';
    displayName: 'Comparison row';
    icon: 'layout';
  };
  attributes: {
    criterion: Schema.Attribute.String & Schema.Attribute.Required;
    optionA: Schema.Attribute.Text & Schema.Attribute.Required;
    optionB: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface ElementsComplianceRequirement extends Struct.ComponentSchema {
  collectionName: 'components_elements_compliance_requirements';
  info: {
    description: 'One row of a compliance page table: a requirement, what it asks for and how far Plainsea covers it';
    displayName: 'Compliance requirement';
    icon: 'check';
  };
  attributes: {
    coverage: Schema.Attribute.Enumeration<
      ['supported', 'partly', 'not-covered']
    > &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'supported'>;
    howPlainseaHelps: Schema.Attribute.Text;
    reference: Schema.Attribute.String & Schema.Attribute.Required;
    requirement: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface ElementsFact extends Struct.ComponentSchema {
  collectionName: 'components_elements_fact';
  info: {
    description: 'A short labelled fact, e.g. Compliance: SOC 2 Type II';
    displayName: 'Fact';
    icon: 'information';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
    text: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ElementsFaqItem extends Struct.ComponentSchema {
  collectionName: 'components_elements_faq_items';
  info: {
    description: 'A question and its answer; the site also outputs these as FAQPage structured data';
    displayName: 'FAQ item';
    icon: 'question';
  };
  attributes: {
    answer: Schema.Attribute.RichText & Schema.Attribute.Required;
    question: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ElementsHighlight extends Struct.ComponentSchema {
  collectionName: 'components_elements_highlights';
  info: {
    description: 'A headline result, e.g. "~2 hours" with "instead of 1+ day per test"';
    displayName: 'Highlight';
    icon: 'chartBubble';
  };
  attributes: {
    caption: Schema.Attribute.String;
    label: Schema.Attribute.String;
    value: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ElementsListItem extends Struct.ComponentSchema {
  collectionName: 'components_elements_list_item';
  info: {
    description: 'An item with an icon, title, text and link';
    displayName: 'List item';
    icon: 'bulletList';
  };
  attributes: {
    description: Schema.Attribute.Text;
    icon: Schema.Attribute.Text &
      Schema.Attribute.CustomField<
        'plugin::icons-field.icon',
        {
          outputFormat: 'name';
          selection: 'phosphor';
          showIconLabel: true;
        }
      >;
    link: Schema.Attribute.String;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ElementsMetric extends Struct.ComponentSchema {
  collectionName: 'components_elements_metric';
  info: {
    description: 'A headline number, e.g. 80% / less exploitable risk';
    displayName: 'Metric';
    icon: 'chartCircle';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
    value: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ElementsPerson extends Struct.ComponentSchema {
  collectionName: 'components_elements_people';
  info: {
    description: 'A person featured on a page, with their role and LinkedIn profile';
    displayName: 'Person';
    icon: 'user';
  };
  attributes: {
    linkedinUrl: Schema.Attribute.String;
    name: Schema.Attribute.String & Schema.Attribute.Required;
    photo: Schema.Attribute.Media<'images'>;
    role: Schema.Attribute.String;
  };
}

export interface ElementsReportDetails extends Struct.ComponentSchema {
  collectionName: 'components_elements_report_details';
  info: {
    description: 'Headline numbers and how the data was gathered, shown in the At a glance box';
    displayName: 'Report details';
    icon: 'chartPie';
  };
  attributes: {
    keyNumbers: Schema.Attribute.Component<'elements.highlight', true>;
    methodology: Schema.Attribute.Text;
    period: Schema.Attribute.String;
    sample: Schema.Attribute.String;
  };
}

export interface ElementsSonarPageSuggestions extends Struct.ComponentSchema {
  collectionName: 'components_elements_sonar_page_suggestions';
  info: {
    description: 'Suggestions for one page or section of the site, shown instead of the default ones';
    displayName: 'Sonar page suggestions';
    icon: 'layout';
  };
  attributes: {
    path: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 200;
      }>;
    suggestions: Schema.Attribute.Component<'elements.sonar-suggestion', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          max: 4;
          min: 1;
        },
        number
      >;
  };
}

export interface ElementsSonarSuggestion extends Struct.ComponentSchema {
  collectionName: 'components_elements_sonar_suggestions';
  info: {
    description: 'A question visitors can click to ask Sonar. Keep it short, and pick one Sonar answers well.';
    displayName: 'Sonar suggestion';
    icon: 'message';
  };
  attributes: {
    text: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 60;
      }>;
  };
}

export interface ElementsSourceLink extends Struct.ComponentSchema {
  collectionName: 'components_elements_source_links';
  info: {
    description: 'A source a comparison is based on';
    displayName: 'Source link';
    icon: 'link';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
    url: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ElementsTab extends Struct.ComponentSchema {
  collectionName: 'components_elements_tab';
  info: {
    description: 'One tab: its label and icon, and the text shown when it is selected';
    displayName: 'Tab';
    icon: 'layer';
  };
  attributes: {
    body: Schema.Attribute.RichText;
    highlight: Schema.Attribute.String;
    icon: Schema.Attribute.Text &
      Schema.Attribute.CustomField<
        'plugin::icons-field.icon',
        {
          outputFormat: 'name';
          selection: 'phosphor';
          showIconLabel: true;
        }
      >;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ElementsTechniqueDetails extends Struct.ComponentSchema {
  collectionName: 'components_elements_technique_details';
  info: {
    description: 'MITRE ATT&CK mapping for an attack technique, shown in the At a glance box';
    displayName: 'Technique details';
    icon: 'crosshair';
  };
  attributes: {
    attackStage: Schema.Attribute.Enumeration<
      [
        'reconnaissance',
        'initial-access',
        'execution',
        'persistence',
        'privilege-escalation',
        'defense-evasion',
        'credential-access',
        'discovery',
        'lateral-movement',
        'collection',
        'exfiltration',
        'impact',
      ]
    >;
    mitreTechniques: Schema.Attribute.Text;
    relatedCves: Schema.Attribute.Text;
  };
}

export interface ElementsTrustSection extends Struct.ComponentSchema {
  collectionName: 'components_elements_trust_sections';
  info: {
    description: 'A titled section of the Trust page, e.g. "How we protect customer data"';
    displayName: 'Trust section';
    icon: 'lock';
  };
  attributes: {
    body: Schema.Attribute.RichText & Schema.Attribute.Required;
    icon: Schema.Attribute.Text &
      Schema.Attribute.CustomField<
        'plugin::icons-field.icon',
        {
          outputFormat: 'name';
          selection: 'phosphor';
          showIconLabel: true;
        }
      >;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ElementsVersionRow extends Struct.ComponentSchema {
  collectionName: 'components_elements_version_rows';
  info: {
    description: 'One release line: what is affected and what fixes it';
    displayName: 'Version row';
    icon: 'layer';
  };
  attributes: {
    affected: Schema.Attribute.String;
    branch: Schema.Attribute.String & Schema.Attribute.Required;
    fixed: Schema.Attribute.String;
  };
}

export interface ElementsVulnerabilityDetails extends Struct.ComponentSchema {
  collectionName: 'components_elements_vulnerability_details';
  info: {
    description: 'Facts about one vulnerability, shown in the At a glance box';
    displayName: 'Vulnerability details';
    icon: 'shield';
  };
  attributes: {
    affectedVersions: Schema.Attribute.Text;
    cveIds: Schema.Attribute.Text;
    cvss: Schema.Attribute.Decimal &
      Schema.Attribute.SetMinMax<
        {
          max: 10;
          min: 0;
        },
        number
      >;
    disclosedDate: Schema.Attribute.Date;
    discoveredDate: Schema.Attribute.Date;
    exploitedDate: Schema.Attribute.Date;
    exploitedInTheWild: Schema.Attribute.Enumeration<['yes', 'no', 'unknown']> &
      Schema.Attribute.DefaultTo<'unknown'>;
    fixedDate: Schema.Attribute.Date;
    fixedVersions: Schema.Attribute.Text;
    severity: Schema.Attribute.Enumeration<
      ['critical', 'high', 'medium', 'low']
    >;
    status: Schema.Attribute.Enumeration<
      ['patch-available', 'mitigation-only', 'no-fix']
    > &
      Schema.Attribute.DefaultTo<'patch-available'>;
    versions: Schema.Attribute.Component<'elements.version-row', true>;
  };
}

export interface SharedMedia extends Struct.ComponentSchema {
  collectionName: 'components_shared_media';
  info: {
    displayName: 'Media';
    icon: 'file-video';
  };
  attributes: {
    file: Schema.Attribute.Media<'images' | 'files' | 'videos'>;
  };
}

export interface SharedQuote extends Struct.ComponentSchema {
  collectionName: 'components_shared_quotes';
  info: {
    displayName: 'Quote';
    icon: 'indent';
  };
  attributes: {
    body: Schema.Attribute.Text;
    title: Schema.Attribute.String;
  };
}

export interface SharedRichText extends Struct.ComponentSchema {
  collectionName: 'components_shared_rich_texts';
  info: {
    description: '';
    displayName: 'Rich text';
    icon: 'align-justify';
  };
  attributes: {
    body: Schema.Attribute.RichText;
  };
}

export interface SharedSeo extends Struct.ComponentSchema {
  collectionName: 'components_shared_seos';
  info: {
    description: '';
    displayName: 'Seo';
    icon: 'allergies';
    name: 'Seo';
  };
  attributes: {
    metaDescription: Schema.Attribute.Text & Schema.Attribute.Required;
    metaTitle: Schema.Attribute.String & Schema.Attribute.Required;
    shareImage: Schema.Attribute.Media<'images'>;
  };
}

export interface SharedSlider extends Struct.ComponentSchema {
  collectionName: 'components_shared_sliders';
  info: {
    description: '';
    displayName: 'Slider';
    icon: 'address-book';
  };
  attributes: {
    files: Schema.Attribute.Media<'images', true>;
  };
}

export interface SurveyCondition extends Struct.ComponentSchema {
  collectionName: 'components_survey_conditions';
  info: {
    description: 'Show only if an earlier answer matches. With several conditions, all must match.';
    displayName: 'Survey condition';
    icon: 'filter';
  };
  attributes: {
    operator: Schema.Attribute.Enumeration<
      ['is_one_of', 'is_not_one_of', 'has_answer_other_than', 'is_answered']
    > &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'is_one_of'>;
    question: Schema.Attribute.String & Schema.Attribute.Required;
    values: Schema.Attribute.String;
  };
}

export interface SurveyOption extends Struct.ComponentSchema {
  collectionName: 'components_survey_options';
  info: {
    description: 'An answer option of a question, or a statement (row) of a rating grid.';
    displayName: 'Survey option';
    icon: 'bulletList';
  };
  attributes: {
    exclusive: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    key: Schema.Attribute.String & Schema.Attribute.Required;
    label: Schema.Attribute.Text & Schema.Attribute.Required;
    other: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
  };
}

export interface SurveyQuestion extends Struct.ComponentSchema {
  collectionName: 'components_survey_questions';
  info: {
    description: 'One question of a survey page.';
    displayName: 'Survey question';
    icon: 'question';
  };
  attributes: {
    code: Schema.Attribute.String & Schema.Attribute.Required;
    highLabel: Schema.Attribute.String;
    hint: Schema.Attribute.String;
    lowLabel: Schema.Attribute.String;
    maxChoices: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    options: Schema.Attribute.Component<'survey.option', true>;
    rankCount: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    required: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    showIf: Schema.Attribute.Component<'survey.condition', true>;
    text: Schema.Attribute.Text;
    type: Schema.Attribute.Enumeration<
      ['single', 'multiple', 'scale', 'grid', 'rank', 'text']
    > &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'single'>;
  };
}

export interface SurveyReportSignup extends Struct.ComponentSchema {
  collectionName: 'components_survey_report_signups';
  info: {
    description: 'The optional email field for the results report, on the last step.';
    displayName: 'Report signup';
    icon: 'envelop';
  };
  attributes: {
    consent: Schema.Attribute.RichText & Schema.Attribute.Required;
    hint: Schema.Attribute.Text;
    question: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SurveySection extends Struct.ComponentSchema {
  collectionName: 'components_survey_sections';
  info: {
    description: 'A text screen of the survey: a small label, a title, the text and a button.';
    displayName: 'Survey section';
    icon: 'file';
  };
  attributes: {
    body: Schema.Attribute.RichText;
    buttonLabel: Schema.Attribute.String;
    label: Schema.Attribute.String;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'blocks.cards': BlocksCards;
      'blocks.checklist': BlocksChecklist;
      'blocks.cta': BlocksCta;
      'blocks.feature-panel': BlocksFeaturePanel;
      'blocks.hero': BlocksHero;
      'blocks.image-text': BlocksImageText;
      'blocks.metrics': BlocksMetrics;
      'blocks.rich-text': BlocksRichText;
      'blocks.tabs': BlocksTabs;
      'blocks.testimonial': BlocksTestimonial;
      'blocks.text-list': BlocksTextList;
      'elements.card': ElementsCard;
      'elements.certification': ElementsCertification;
      'elements.checklist-item': ElementsChecklistItem;
      'elements.comparison-row': ElementsComparisonRow;
      'elements.compliance-requirement': ElementsComplianceRequirement;
      'elements.fact': ElementsFact;
      'elements.faq-item': ElementsFaqItem;
      'elements.highlight': ElementsHighlight;
      'elements.list-item': ElementsListItem;
      'elements.metric': ElementsMetric;
      'elements.person': ElementsPerson;
      'elements.report-details': ElementsReportDetails;
      'elements.sonar-page-suggestions': ElementsSonarPageSuggestions;
      'elements.sonar-suggestion': ElementsSonarSuggestion;
      'elements.source-link': ElementsSourceLink;
      'elements.tab': ElementsTab;
      'elements.technique-details': ElementsTechniqueDetails;
      'elements.trust-section': ElementsTrustSection;
      'elements.version-row': ElementsVersionRow;
      'elements.vulnerability-details': ElementsVulnerabilityDetails;
      'shared.media': SharedMedia;
      'shared.quote': SharedQuote;
      'shared.rich-text': SharedRichText;
      'shared.seo': SharedSeo;
      'shared.slider': SharedSlider;
      'survey.condition': SurveyCondition;
      'survey.option': SurveyOption;
      'survey.question': SurveyQuestion;
      'survey.report-signup': SurveyReportSignup;
      'survey.section': SurveySection;
    }
  }
}
