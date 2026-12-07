import Platform from '@/components/Platform';
import { loadQuestions } from '@/lib/questions-server';
import { loadDsaQuestions } from '@/lib/dsa-server';
import { loadRnQuestions } from '@/lib/rn-server';

export default function Page() {
  return <Platform questions={loadQuestions()} dsaQuestions={loadDsaQuestions()} rnQuestions={loadRnQuestions()} />;
}
