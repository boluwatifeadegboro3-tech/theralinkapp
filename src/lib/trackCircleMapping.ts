// Mapping between guided tracks and related peer circle topics
// Used for suggesting circles after track completion or mid-track engagement

export const trackToCircleMapping: Record<string, string[]> = {
  // Track name patterns -> Circle topic categories
  'anxiety': ['anxiety'],
  'burnout': ['burnout'],
  'emotional regulation': ['emotional_regulation'],
  'emotional control': ['conflict', 'emotional_regulation'],
  'conflict': ['conflict'],
  'focus': ['focus', 'burnout'],
  'discipline': ['focus'],
  'mental clarity': ['focus'],
  'life transition': ['life_transitions'],
  'uncertainty': ['life_transitions'],
  'loneliness': ['loneliness'],
  'social': ['loneliness'],
  'depression': ['depression'],
  'low mood': ['depression'],
  'overthinking': ['overthinking', 'anxiety'],
  'rumination': ['overthinking'],
  'self-worth': ['self_worth'],
  'confidence': ['self_worth'],
  'relationship': ['relationships'],
  'addiction': ['addiction'],
  'compulsive': ['addiction'],
  'grief': ['grief'],
  'loss': ['grief'],
  'sleep': ['sleep'],
  'parent': ['carers'],
  'holding it all together': ['carers'],
  'money': ['work_pressure'],
  'good enough': ['work_pressure'],
  'burnt out': ['work_pressure', 'burnout'],
};

/**
 * Find related circle topics for a given track name
 * @param trackName The name of the track
 * @returns Array of related circle topic slugs
 */
export function getRelatedCircleTopics(trackName: string): string[] {
  const normalizedName = trackName.toLowerCase();
  const relatedTopics: Set<string> = new Set();

  for (const [pattern, topics] of Object.entries(trackToCircleMapping)) {
    if (normalizedName.includes(pattern)) {
      topics.forEach(topic => relatedTopics.add(topic));
    }
  }

  return Array.from(relatedTopics);
}

/**
 * Get a human-readable label for a circle topic
 */
export function getCircleTopicLabel(topic: string): string {
  const labels: Record<string, string> = {
    'anxiety': 'Anxiety',
    'burnout': 'Burnout & Fatigue',
    'emotional_regulation': 'Emotional Regulation',
    'conflict': 'Managing Conflict',
    'focus': 'Focus & Clarity',
    'life_transitions': 'Life Transitions',
    'loneliness': 'Loneliness & Connection',
    'depression': 'Low Mood & Depression',
    'overthinking': 'Overthinking',
    'self_worth': 'Self-Worth',
    'relationships': 'Relationship Stress',
    'addiction': 'Addiction Recovery',
  };

  return labels[topic] || topic.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}
