import { FILLER_WORDS, RISK_LISTS, SAME_LETTERS, SAME_WORDS } from '../../../supabase/functions/_shared/risk-keywords.ts';

/**
 * The database copy of the crisis check, written from the same lists the app
 * uses. After changing the lists, put this text in a new migration:
 *   node --experimental-strip-types src/test/crisis/print-sql.mts
 */
const quote = (s: string) => `'${s.replace(/'/g, "''")}'`;
const array = (xs: readonly string[]) => {
  const lines: string[] = [];
  let line = '';
  for (const x of xs) {
    const q = quote(x);
    if (line && line.length + q.length > 150) { lines.push(line); line = ''; }
    line += line ? `, ${q}` : q;
  }
  if (line) lines.push(line);
  return `ARRAY[\n    ${lines.join(',\n    ')}\n  ]::text[]`;
};

const letters = (side: 0 | 1) => `U&'${SAME_LETTERS.map((p) => `\\${p[side].charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')}`).join('')}'`;

export function crisisCheckSql(): string {
  const L = RISK_LISTS;
  return `CREATE OR REPLACE FUNCTION public.crisis_words(p_sentence text)
RETURNS text LANGUAGE plpgsql IMMUTABLE SET search_path = public AS $fn$
DECLARE
  v_s text := ' ' || btrim(regexp_replace(p_sentence, '[\\u0001-\\u002f\\u003a-\\u0040\\u005b-\\u0060\\u007b-\\u00bf\\u05be\\u060c\\u061b\\u2000-\\u206f\\u2190-\\u2bff\\u3000-\\u303f\\uff08\\uff09\\uff0c\\uff1a\\uff1b\\U0001f000-\\U0001faff]+', ' ', 'g')) || ' ';
  v_fillers CONSTANT text[] := ${array(FILLER_WORDS)};
  v_from CONSTANT text[] := ${array(SAME_WORDS.map(([a]) => a))};
  v_to CONSTANT text[] := ${array(SAME_WORDS.map(([, b]) => b))};
  v_w text;
BEGIN
  FOREACH v_w IN ARRAY v_fillers LOOP v_s := replace(v_s, ' ' || v_w || ' ', ' '); END LOOP;
  FOR i IN 1 .. array_length(v_from, 1) LOOP v_s := replace(v_s, ' ' || v_from[i] || ' ', ' ' || v_to[i] || ' '); END LOOP;
  RETURN v_s;
END;
$fn$;

CREATE OR REPLACE FUNCTION public.scan_text_for_risk(p_text text)
RETURNS TABLE(flagged boolean, terms text[])
LANGUAGE plpgsql IMMUTABLE SET search_path = public AS $fn$
DECLARE
  -- A space at the start or end of a phrase marks the edge of a word.
  c_suicide CONSTANT text[] := ${array(L.suicide)};
  c_self_harm CONSTANT text[] := ${array(L.selfHarm)};
  c_danger CONSTANT text[] := ${array(L.danger)};
  c_harm_others CONSTANT text[] := ${array(L.harmOthers)};
  c_hurt_others CONSTANT text[] := ${array(L.hurtOthers)};
  c_everyday CONSTANT text[] := ${array(L.everyday)};
  c_past CONSTANT text[] := ${array(L.past)};
  c_now CONSTANT text[] := ${array(L.now)};
  c_wanting CONSTANT text[] := ${array(L.wanting)};
  v_clean text;
  v_raw text;
  v_s text;
  v_w text;
  v_now boolean;
  v_wanting boolean;
  v_terms text[] := '{}';
BEGIN
  IF p_text IS NULL OR btrim(p_text) = '' THEN
    RETURN QUERY SELECT false, ARRAY[]::text[];
    RETURN;
  END IF;

  v_clean := lower(regexp_replace(normalize(p_text, NFD), '[\\u0300-\\u036f\\u0591-\\u05bd\\u05bf\\u05c1\\u05c2\\u05c4\\u05c5\\u05c7\\u0610-\\u061a\\u0640\\u064b-\\u065f\\u0670\\u093c\\u0981\\u09bc\\u200b-\\u200f\\u00ad\\ufeff\\ufe00-\\ufe0f]', '', 'g'));
  v_clean := regexp_replace(v_clean, '[''\`\\u00b4\\u2018\\u2019\\u201b\\u02b9\\u02bb\\u02bc\\u02bd\\u2032\\uff07]', '', 'g');
  v_clean := translate(v_clean, ${letters(0)}, ${letters(1)});

  FOREACH v_raw IN ARRAY regexp_split_to_array(v_clean, '[.!?\\n\\r\\u061f\\u06d4\\u0964\\u2026\\u3002\\uff01\\uff0e\\uff1f]+') LOOP
    CONTINUE WHEN btrim(v_raw) = '';
    v_s := public.crisis_words(v_raw);
    IF v_s ~ '([^ ])\\1\\1' THEN
      v_s := public.crisis_words(regexp_replace(v_raw, '([^ ])\\1\\1+', '\\1', 'g')) || '|' || public.crisis_words(regexp_replace(v_raw, '([^ ])\\1\\1+', '\\1\\1', 'g'));
    END IF;
    FOREACH v_w IN ARRAY c_everyday LOOP v_s := replace(v_s, v_w, ' | '); END LOOP;

    v_now := NOT EXISTS (SELECT 1 FROM unnest(c_past) w WHERE position(w IN v_s) > 0)
      OR EXISTS (SELECT 1 FROM unnest(c_now) w WHERE position(w IN v_s) > 0);
    v_wanting := v_now OR EXISTS (SELECT 1 FROM unnest(c_wanting) w WHERE position(w IN v_s) > 0);

    v_terms := v_terms || ARRAY(
      SELECT btrim(w) FROM unnest(
        c_suicide
        || CASE WHEN v_wanting THEN c_self_harm ELSE '{}'::text[] END
        || CASE WHEN v_now THEN c_danger ELSE '{}'::text[] END
        || c_harm_others
        || CASE WHEN v_now THEN c_hurt_others ELSE '{}'::text[] END
      ) WITH ORDINALITY AS u(w, n)
      WHERE position(w IN v_s) > 0 ORDER BY n
    );
  END LOOP;

  RETURN QUERY SELECT COALESCE(array_length(v_terms, 1), 0) > 0,
    ARRAY(SELECT w FROM unnest(v_terms) WITH ORDINALITY AS u(w, n) GROUP BY w ORDER BY min(n));
END;
$fn$;
`;
}
