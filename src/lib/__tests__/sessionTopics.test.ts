import { describe, it, expect } from "vitest";
import { buildSessionTopicText, isLowMoodForTopic, SESSION_TOPIC_MAX } from "../sessionTopics";

describe("session topics", () => {
  it("caps notes at 200 characters", () => {
    expect(SESSION_TOPIC_MAX).toBe(200);
    expect(buildSessionTopicText("a".repeat(250))).toHaveLength(200);
  });

  it("offers bring-to-session only for check-ins of 4/10 or lower", () => {
    expect(isLowMoodForTopic(4)).toBe(true);
    expect(isLowMoodForTopic(2)).toBe(true);
    expect(isLowMoodForTopic(6)).toBe(false);
    expect(isLowMoodForTopic(null)).toBe(false);
  });
});

describe('detailed session topics', () => {
  it('keeps what was done and written on separate labelled lines', async () => {
    const { buildSessionTopicDetail, parseSessionTopic } = await import('../sessionTopics');
    const text = buildSessionTopicDetail({
      title: 'After an argument',
      lines: [
        { label: 'What I did', value: 'named what I needed,  wrote the first sentence' },
        { label: 'What happened', value: 'We argued about money again.' },
        { label: 'How I felt afterwards', value: '' },
      ],
    });
    expect(text.split('\n')).toEqual([
      'After an argument',
      'What I did: named what I needed, wrote the first sentence',
      'What happened: We argued about money again.',
    ]);
    expect(parseSessionTopic(text)).toEqual({
      title: 'After an argument',
      lines: [
        { label: 'What I did', value: 'named what I needed, wrote the first sentence' },
        { label: 'What happened', value: 'We argued about money again.' },
      ],
    });
  });

  it('reads an older one-line topic as a title with no details', async () => {
    const { parseSessionTopic } = await import('../sessionTopics');
    expect(parseSessionTopic('Exams next week')).toEqual({ title: 'Exams next week', lines: [] });
  });
});
