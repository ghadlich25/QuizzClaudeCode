import type { Topic } from './types';

export const DOCS_BASE_URL = 'https://code.claude.com/docs/en/';

/** Documentation suggested as the "next topic to study" on the result screen. */
export const TOPIC_DOC_URL: Record<Topic, string> = {
  concepts: `${DOCS_BASE_URL}overview`,
  'daily-use': `${DOCS_BASE_URL}common-workflows`,
  extensibility: `${DOCS_BASE_URL}mcp`,
  security: `${DOCS_BASE_URL}security`,
};
