import { describe, expect, it } from 'vitest';
import { buildRound, ROUND_COMPOSITION } from './buildRound';
import { seededRandom } from './random';
import { makeBank, makeQuestion } from '../test/fixtures';
import { questionBank } from './questions';

describe('buildRound', () => {
  const bank = makeBank();

  it('returns 10 questions with 4/3/3 composition in progressive order', () => {
    const round = buildRound(bank, seededRandom(1));
    expect(round).toHaveLength(10);
    expect(round.map((q) => q.level)).toEqual([
      ...Array(ROUND_COMPOSITION.beginner).fill('beginner'),
      ...Array(ROUND_COMPOSITION.intermediate).fill('intermediate'),
      ...Array(ROUND_COMPOSITION.advanced).fill('advanced'),
    ]);
  });

  it('never repeats a question', () => {
    for (let seed = 0; seed < 50; seed++) {
      const ids = buildRound(bank, seededRandom(seed)).map((q) => q.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('is deterministic for the same random source', () => {
    const a = buildRound(bank, seededRandom(42)).map((q) => q.id);
    const b = buildRound(bank, seededRandom(42)).map((q) => q.id);
    expect(a).toEqual(b);
  });

  it('varies between different seeds', () => {
    const idSets = new Set(
      Array.from({ length: 10 }, (_, seed) =>
        buildRound(bank, seededRandom(seed))
          .map((q) => q.id)
          .join(),
      ),
    );
    expect(idSets.size).toBeGreaterThan(1);
  });

  it('diversifies topics within a level when possible', () => {
    for (let seed = 0; seed < 50; seed++) {
      const round = buildRound(bank, seededRandom(seed));
      const beginnerTopics = round.filter((q) => q.level === 'beginner').map((q) => q.topic);
      expect(new Set(beginnerTopics).size).toBe(4);
      const advancedTopics = round.filter((q) => q.level === 'advanced').map((q) => q.topic);
      expect(new Set(advancedTopics).size).toBe(3);
    }
  });

  it('falls back to repeated topics when there are no alternatives', () => {
    const small = [
      ...['B01', 'B02', 'B03', 'B04'].map((id) => makeQuestion({ id, topic: 'concepts' })),
      ...['I01', 'I02', 'I03'].map((id) => makeQuestion({ id, level: 'intermediate' })),
      ...['A01', 'A02', 'A03'].map((id) => makeQuestion({ id, level: 'advanced' })),
    ];
    expect(buildRound(small, seededRandom(3))).toHaveLength(10);
  });

  it('respects a custom composition', () => {
    const round = buildRound(bank, seededRandom(7), { beginner: 2, intermediate: 2, advanced: 1 });
    expect(round).toHaveLength(5);
  });

  it('throws when a level does not have enough questions', () => {
    expect(() => buildRound(makeBank(2), seededRandom(1))).toThrow(/beginner/);
  });

  it('works with the real question bank', () => {
    expect(buildRound(questionBank.questions, Math.random)).toHaveLength(10);
  });
});
