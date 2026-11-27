import { useEffect, useState } from 'react';
import { loadLesson, type LessonData } from './content';

type State = { status: 'loading' } | { status: 'missing' } | { status: 'ready'; lesson: LessonData };

/** Charge une leçon (module séparé, téléchargé à la demande). */
export function useLesson(language: string, slug: string): State {
  const [state, setState] = useState<State>({ status: 'loading' });
  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    loadLesson(language, slug).then((lesson) => {
      if (!cancelled) setState(lesson ? { status: 'ready', lesson } : { status: 'missing' });
    });
    return () => {
      cancelled = true;
    };
  }, [language, slug]);
  return state;
}
