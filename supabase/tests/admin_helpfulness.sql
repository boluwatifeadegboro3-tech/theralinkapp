-- Run as the database owner (also verified by migration 0061); the formatting
-- helper intentionally denies ordinary client and diagnostic roles.
-- Read-only checks: every false rule raises division by zero.
WITH cases(name, source, item, expected_type, expected_answer) AS (VALUES
 ('tool yes', 'module_feedback', '{"tool_type":"grounding","response":"yes"}'::jsonb, 'tool_helpful', 'yes'),
 ('tool somewhat', 'module_feedback', '{"tool_type":"grounding","response":"somewhat"}'::jsonb, 'tool_helpful', 'somewhat'),
 ('tool no', 'module_feedback', '{"tool_type":"grounding","response":"no"}'::jsonb, 'tool_helpful', 'no'),
 ('moment', 'check_ins', '{"moment_type":"self_doubt","helped_response":"better","free_text":"PRIVATE_WRITING"}'::jsonb, 'moment_helpful', 'better'),
 ('check-in', 'check_ins', '{"helped_response":"no","additional_notes":"PRIVATE_WRITING"}'::jsonb, 'checkin_helpful', 'no'),
 ('focus', 'action_completions', '{"action_source":"focus_recommendation","found_helpful":false,"response_text":"PRIVATE_WRITING","action_title":"PRIVATE_WRITING"}'::jsonb, 'action_helpful', 'no'),
 ('weekly', 'weekly_feedback', '{"response":"somewhat"}'::jsonb, 'weekly_helpful', 'somewhat')
), payloads AS (SELECT *, public.app_helpfulness_payload(source,item) payload FROM cases)
SELECT name, 1 / CASE WHEN payload->>'feedback_type'=expected_type AND payload->>'message' LIKE '% — Did this help? ' || expected_answer AND payload::text NOT LIKE '%PRIVATE_WRITING%' THEN 1 ELSE 0 END AS passed FROM payloads
UNION ALL
SELECT 'unanswered ratings excluded', 1 / CASE WHEN public.app_helpfulness_payload('check_ins','{}') IS NULL THEN 1 ELSE 0 END
UNION ALL
SELECT 'inferred skill outcome excluded', 1 / CASE WHEN public.app_helpfulness_payload('action_completions','{"action_source":"skill","found_helpful":true}') IS NULL THEN 1 ELSE 0 END
UNION ALL
SELECT 'duplicate course action excluded', 1 / CASE WHEN public.app_helpfulness_payload('action_completions','{"action_source":"track_module","found_helpful":true}') IS NULL THEN 1 ELSE 0 END
UNION ALL
SELECT 'unrecognised table excluded', 1 / CASE WHEN public.app_helpfulness_payload('chat_messages','{"response":"yes"}') IS NULL THEN 1 ELSE 0 END;