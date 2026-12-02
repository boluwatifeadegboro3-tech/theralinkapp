-- Review of Today's focus steps (focus_action_library), applied by id.
--
-- 1. "Write..." steps open a new journal entry with the step's question
--    filled in, instead of the journal list.
-- 2. Steps open the exact tool they describe, not a directory.
-- 3. Gentler, accurate wording: no claims stated as fact, breath holds are
--    optional, no telling-off titles.
-- Only these rows change; nothing is added or removed.

UPDATE public.focus_action_library SET route = '/journal/new?prompt=What%20I%20want%20to%20bring%20to%20my%20next%20session' WHERE id = '12c5b729-114e-4da1-a29f-7ae72da206b8';
UPDATE public.focus_action_library SET route = '/journal/new?prompt=One%20task%20I%20finished%20today' WHERE id = '38878c96-784c-40ea-b8bf-bd18e1e1b714';
UPDATE public.focus_action_library SET route = '/journal/new?prompt=The%20anxious%20thought%2C%20and%20whether%20it%20is%20completely%20true' WHERE id = '48b08060-1141-4738-abae-116f5eb9c740';
UPDATE public.focus_action_library SET route = '/journal/new?prompt=What%20I%20want%20from%20this%20conversation' WHERE id = '5518bb09-2e6a-4c4f-922e-2102159bb081';
UPDATE public.focus_action_library SET route = '/journal/new?prompt=What%20I%20would%20like%20to%20say%20%28I%20don%27t%20have%20to%20send%20it%29' WHERE id = 'e041292d-0a8f-44f8-873d-2211b82566c2';
UPDATE public.focus_action_library SET route = '/journal/new?prompt=One%20thing%20I%20need%2C%20and%20one%20small%20way%20to%20give%20myself%20some%20of%20it' WHERE id = 'c0f4aeda-15ea-49d9-907d-587d2346cd9c';
UPDATE public.focus_action_library SET route = '/journal/new?prompt=Who%20or%20what%20helped%20me%20get%20through%20this%20week' WHERE id = '3b256151-ca3d-4f7c-9a60-13c3015bb9f4';
UPDATE public.focus_action_library SET route = '/journal/new?prompt=One%20moment%20today%20that%20felt%20even%20slightly%20okay' WHERE id = 'b3cb9c2d-808e-42d0-a8ef-1acc710f6940';
UPDATE public.focus_action_library SET route = '/journal/new?prompt=One%20small%20thing%20I%20did%20today' WHERE id = '4d5b7f81-8449-424f-9820-1791a5ed564c';
UPDATE public.focus_action_library SET route = '/journal/new?prompt=One%20thing%20that%20went%20better%20than%20expected' WHERE id = '2231be89-c077-4791-aab2-ed2f99d0fbe8';
UPDATE public.focus_action_library SET route = '/journal/new?prompt=What%20I%27m%20worried%20about%20for%20tomorrow' WHERE id = '15a47d45-059c-4614-805d-0b5c42f70175';
UPDATE public.focus_action_library SET route = '/journal/new?prompt=One%20good%20interaction%20this%20week%2C%20and%20what%20made%20it%20feel%20good' WHERE id = 'f53586ff-b123-4e27-b440-2a444239c703';
UPDATE public.focus_action_library SET route = '/journal/new?prompt=Three%20facts%20about%20the%20situation%20%28not%20assumptions%29' WHERE id = 'e1a7e94e-4aaf-4be8-8d85-0f5f6491b70a';
UPDATE public.focus_action_library SET route = '/journal/new?prompt=How%20today%20has%20actually%20landed' WHERE id = '5107894d-dc10-4554-8693-a4a19801dc6b';
UPDATE public.focus_action_library SET route = '/journal/new?prompt=Everything%20on%20my%20mind%20right%20now' WHERE id = '5d06be13-9b20-4977-a377-b153cdf16662';

UPDATE public.focus_action_library SET route = '/tools?tool=safe-place' WHERE id = '2ba37410-7d31-479e-8ee1-5353fa026d2c';
UPDATE public.focus_action_library SET route = '/thera' WHERE id = '6ef33f67-2d0b-4998-b72a-73d46093e395';
UPDATE public.focus_action_library SET route = '/tools?tool=worry-time' WHERE id = '253c9361-9765-4457-809a-c57dfc83663d';
UPDATE public.focus_action_library SET route = '/tools?tool=reach-out' WHERE id = '516e5da4-0e4d-4111-90d0-b3af3b981ed7';

UPDATE public.focus_action_library SET body = 'Name what you are feeling in one word: anger, fear, sadness, envy. Putting a name to a feeling can make it easier to hold.' WHERE id = 'eb7f82ad-3b04-474d-b1f9-b3b01674ea22';
UPDATE public.focus_action_library SET body = 'Nights can feel harder. Give yourself thirty screen-free minutes and a quiet, low-light end to the day.' WHERE id = '57cc9d2e-48f9-4d50-b8a3-3c74fa15697d';
UPDATE public.focus_action_library SET body = 'Run cold water over the inside of your wrists for thirty seconds. Many people find the cold steadies them quickly.' WHERE id = '676f5fe6-001a-42c2-afa7-e1a1ba29f5b0';
UPDATE public.focus_action_library SET body = 'In bed, breathe in for four, hold for seven, out for eight. Repeat four times. If holding feels uncomfortable, skip the hold and just breathe out slowly.' WHERE id = '2bf3363a-0576-4a83-8369-f7b136a7c111';
UPDATE public.focus_action_library SET body = 'Breathe in for four, hold for four, out for four, hold for four. Repeat for two minutes. Skip the holds if they feel uncomfortable.' WHERE id = '61df02dd-70fd-429d-84ba-edba822a9521';
UPDATE public.focus_action_library SET body = 'Open your curtains or blinds this morning and let some daylight in. Morning light can help your mood and your sleep later.' WHERE id = 'd5f5fc30-125d-4723-9f22-14f11ca86f84';
UPDATE public.focus_action_library SET title = 'Wait before you reply', body = 'If a message has stirred you up, wait until you feel calmer before replying. Most things can wait an hour.' WHERE id = 'b2e4e36d-5ce0-4191-b285-5ed038111a93';
UPDATE public.focus_action_library SET body = 'Step outside for five minutes and listen to what is around you. Let your body settle before you do anything else.' WHERE id = '31b87bf6-2c0c-4c96-9600-f1d1330f2603';
UPDATE public.focus_action_library SET body = 'Give yourself twenty minutes to feel what you are feeling, without needing to fix it. Grief often eases a little when it is allowed some room.' WHERE id = 'da736bac-aa95-4981-8398-3ec30b4ef356';
UPDATE public.focus_action_library SET body = 'Write the mental list down, everything on it. Seeing it on paper usually makes it easier to think.' WHERE id = '5d06be13-9b20-4977-a377-b153cdf16662';

-- Near-duplicate "message someone" steps: keep them distinct in purpose.
UPDATE public.focus_action_library SET title = 'Send a two-line hello', body = 'Send a short, light message to someone you like. It does not need to be deep, just a hello.' WHERE id = 'ac557a65-1848-4b68-8c16-474cd35ac3bf';
