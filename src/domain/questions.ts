import raw from '../data/questions.json';
import { parseQuestionBank } from './schema';

export const questionBank = parseQuestionBank(raw);
