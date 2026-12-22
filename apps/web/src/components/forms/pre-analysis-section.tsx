import { localize, NOISE_TYPES, type DoorId, type FormDefinition, type Locale, type NoiseType } from '@zarf/schemas';
import { BookOpen } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { getContent } from '@/lib/content/static-repository';
import { getKnowledge } from '@/lib/knowledge/repository';
import { knowledgeHref } from '@/lib/paths';
import { PreAnalysisForm, type PreAnalysisDoor } from './pre-analysis-form';

/** Related knowledge-centre question on the result screen. */
const RELATED_QUESTION = 'ses-olcumu-nasil-yapilir';

/**
 * Server half of the shared pre-analysis form: resolves doors, forms and the
 * confirmation links once (static export), then hands plain data to the client form.
 */
export async function PreAnalysisSection({ locale, fixedDoor }: { locale: Locale; fixedDoor?: DoorId }) {
  const content = getContent();
  const doors: PreAnalysisDoor[] = content.listDoors().map((door) => ({
    id: door.id,
    slug: door.slug,
    label: localize(door.label, locale),
    icon: door.icon,
    scenarioIds: door.problems.map((p) => p.id),
  }));
  const forms = Object.fromEntries(content.listDoors().map((door) => [door.id, content.getForm(door.formId)])) as Record<
    DoorId,
    FormDefinition
  >;
  const { contact } = content.getSiteConfig();
  const related = getKnowledge().getQuestion(RELATED_QUESTION);
  if (!related) throw new Error(`Unknown knowledge question "${RELATED_QUESTION}"`);

  const preAssessment = content.getPreAssessmentContent();
  const notes = Object.fromEntries(NOISE_TYPES.map((id) => [id, localize(preAssessment.notes[id], locale)])) as Record<NoiseType, string>;

  const successExtra = (
    <ul className="space-y-1 border-t border-border pt-4">
      <li>
        <Link href={knowledgeHref(related.slug)} className="inline-flex min-h-11 items-center gap-2 font-medium break-words hover:text-accent">
          <BookOpen className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
          {localize(related.question, locale)}
        </Link>
      </li>
    </ul>
  );

  return (
    <PreAnalysisForm
      doors={doors}
      forms={forms}
      fixedDoor={fixedDoor}
      successExtra={successExtra}
      scenarioAnswers={preAssessment.scenarioAnswers}
      notes={notes}
      whatsapp={contact.whatsapp}
      phone={contact.phone}
    />
  );
}
