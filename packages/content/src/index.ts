/**
 * Phase-1 content as typed data (single source for the website build and the
 * CMS seed). Phase 2: the CMS becomes the source of truth; this package then
 * only seeds new environments.
 */
export { postsEn } from './blog/posts-en';
export { postsTr } from './blog/posts-tr';
export { doors } from './doors';
export { commercialForm } from './forms/commercial';
export { engineeringForm } from './forms/engineering';
export { homeownersForm } from './forms/homeowners';
export { mechanicalForm } from './forms/mechanical';
export { projectsForm } from './forms/projects';
export { siteConfig } from './site';
export { t } from './helpers';
export { doorFaqs, generalFaqs } from './faqs';
export { buildingTypeLabels, buildingTypeUnknownHint, noiseTypeLabels } from './taxonomy';
export { buildingTypePages, buildingTypeSlugs } from './building-types';
export { glossaryTerms, knowledgeCategoryLabels, knowledgeQuestions } from './knowledge';
export { doorTerms, doorTermSlugs } from './door-terms';
