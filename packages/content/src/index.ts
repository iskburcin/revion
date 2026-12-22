/**
 * Phase-1 content as typed data (single source for the website build and the
 * CMS seed). Phase 2: the CMS becomes the source of truth; this package then
 * only seeds new environments.
 */
export { doors, legacyDoorSlugs } from './doors';
export {
  buildingForm,
  commercialForm,
  mechanicalForm,
  preAnalysisForm,
  preAnalysisForms,
  preAssessmentNotes,
  scenarioAnswers,
} from './forms/pre-analysis';
export { contentFlags } from './flags';
export { legalPages } from './legal-pages';
export { caseScenarios } from './cases';
export { brandIcon, brandWordmark } from './brand';
export { siteConfig } from './site';
export { t } from './helpers';
export { doorFaqs, generalFaqs } from './faqs';
export { buildingTypeLabels, buildingTypeUnknownHint, noiseTypeLabels } from './taxonomy';
export { buildingTypePages, buildingTypeSlugs } from './building-types';
export {
  faqGroupLabels,
  glossaryTerms,
  knowledgeTopics,
  legacyPostSlugs,
  postsEn,
  postsTr,
  siteFaqs,
} from './knowledge';
export { doorTerms, doorTermSlugs } from './door-terms';
export { technicalSystems } from './systems';
export { workProcess } from './process';
export { servicePages } from './service-pages';
export { serviceArea } from './service-area';
