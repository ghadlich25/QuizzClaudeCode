import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { QuestionBankSchema, validateContentRules } from '../src/domain/schema';

const path = fileURLToPath(new URL('../src/data/questions.json', import.meta.url));
const parsed = QuestionBankSchema.safeParse(JSON.parse(readFileSync(path, 'utf8')));

if (!parsed.success) {
  console.error('❌ questions.json does not match the schema:');
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

const errors = validateContentRules(parsed.data);
if (errors.length > 0) {
  console.error('❌ Content rule violations:');
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(
  `✅ ${parsed.data.questions.length} questions valid (version ${parsed.data.version}, updated ${parsed.data.updatedAt}).`,
);
