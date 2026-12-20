/**
 * Phase-1 content as typed data (single source for the website build and the
 * CMS seed). Phase 2: the CMS becomes the source of truth; this package then
 * only seeds new environments.
 */
export { postsEn } from './blog/posts-en';
export { postsTr } from './blog/posts-tr';
export { doors } from './doors';
export {
  commercialForm,
  engineeringForm,
  homeownersForm,
  mechanicalForm,
  preAnalysisForm,
  preAnalysisForms,
  projectsForm,
} from './forms/pre-analysis';
export { brandIcon, brandWordmark } from './brand';
export { siteConfig } from './site';
export { t } from './helpers';
export { doorFaqs, generalFaqs } from './faqs';
export { buildingTypeLabels, buildingTypeUnknownHint, noiseTypeLabels } from './taxonomy';
export { buildingTypePages, buildingTypeSlugs } from './building-types';
export { glossaryTerms, knowledgeCategoryLabels, knowledgeQuestions } from './knowledge';
export { doorTerms, doorTermSlugs } from './door-terms';
