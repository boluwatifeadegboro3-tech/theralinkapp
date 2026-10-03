-- Add a concrete worked example to each step of the original 20 seeded
-- skills (skill_library, from migration 20260116140115), which were
-- written as terse numbered instructions with few or no examples of what
-- a real response/action looks like. The 15 skills added later (migration
-- 20260220011623) already include worked examples throughout and are left
-- unchanged. Numbered-step format is preserved so
-- SkillPracticeModal.tsx's `instructions.split(/\\n|\n/)` parsing and the
-- `^\d+\.\s*` display-stripping keep working unchanged.

UPDATE public.skill_library SET instructions = $ex$1. Breathe in slowly through your nose for 4 seconds — for example, count "one-Mississippi, two-Mississippi" as your lungs fill.
2. Hold your breath gently for 4 seconds without straining.
3. Exhale slowly through your mouth for 4 seconds, as if blowing out a candle from a few feet away.
4. Hold empty (lungs relaxed, not full) for 4 seconds before breathing in again.
5. Repeat the full 4-4-4-4 cycle 4-6 times. Example: after about a minute of this, most people notice their heart rate has slowed a little.$ex$
WHERE name = 'Box Breathing';

UPDATE public.skill_library SET instructions = $ex$1. Exhale completely through your mouth, making a soft whoosh sound, until your lungs feel empty.
2. Inhale quietly through your nose for a count of 4 — for example, "1-2-3-4."
3. Hold your breath for a count of 7, staying relaxed rather than tense.
4. Exhale completely through your mouth for a count of 8, with another audible whoosh.
5. That's one round — repeat for 3-4 rounds total. Example: by round 3, many people notice their shoulders have dropped and their jaw has unclenched.$ex$
WHERE name = '4-7-8 Breathing';

UPDATE public.skill_library SET instructions = $ex$1. Take a deep breath in through your nose until your lungs feel mostly full.
2. Without exhaling, take a second short, quick inhale through your nose to top off your lungs — this double-inhale is what makes the technique work.
3. Slowly exhale through your mouth for as long as comfortable — for example, a slow 6-8 second sigh, like releasing a held breath after good news.
4. Repeat 2-3 times as needed. Example: most people feel a noticeable drop in tension after just 1 full cycle, which is why this is the fastest reset in the list.$ex$
WHERE name = 'Physiological Sigh';

UPDATE public.skill_library SET instructions = $ex$1. Place one hand flat on your chest and the other on your belly, just below your ribs.
2. Breathe in slowly through your nose, feeling your belly hand rise like a balloon inflating — for example, if you're lying down, a book resting on your belly would visibly lift.
3. Your chest hand should stay relatively still — if it's rising more than your belly hand, slow down and try again.
4. Exhale slowly through pursed lips, as if gently blowing through a straw, feeling your belly hand fall.
5. Practice for 5-10 minutes. Example: set a timer for 5 minutes the first time, and notice how your breathing naturally slows as you continue.$ex$
WHERE name = 'Diaphragmatic Breathing';

UPDATE public.skill_library SET instructions = $ex$1. Name 5 things you can SEE right now — for example, "a lamp, my hands, a crack in the ceiling, a blue mug, sunlight on the floor."
2. Name 4 things you can TOUCH — for example, the texture of your sleeve, the chair beneath you, a cool tabletop, your own hair.
3. Name 3 things you can HEAR — for example, traffic outside, your own breathing, a hum from the fridge.
4. Name 2 things you can SMELL — for example, coffee, fresh air, or even "nothing in particular" (that counts too).
5. Name 1 thing you can TASTE — for example, toothpaste, your last sip of water, or just the inside of your mouth right now.$ex$
WHERE name = '5-4-3-2-1 Grounding';

UPDATE public.skill_library SET instructions = $ex$1. Lie down or sit comfortably, letting your arms and legs rest without effort.
2. Close your eyes and take a few deep breaths, letting your shoulders drop a little more with each exhale.
3. Starting from your toes, notice any sensations — for example, warmth, tingling, the pressure of your socks, or nothing at all.
4. Slowly move your attention up through each body part: feet, calves, knees, thighs, hips, stomach, chest, hands, arms, shoulders, neck.
5. End at the top of your head, noticing your scalp and face.
6. Notice any tension — for example, a tight jaw or raised shoulders — and imagine your breath flowing into that spot, softening it a little with each exhale.$ex$
WHERE name = 'Body Scan';

UPDATE public.skill_library SET instructions = $ex$1. Start with your feet — curl your toes tightly for 5 seconds (like gripping sand), then release all at once.
2. Move to your calves, then thighs — for example, squeeze your calf muscles as if standing on tiptoes, hold 5 seconds, then let go.
3. Continue with your stomach, chest, hands, and arms — for example, make a tight fist for 5 seconds, then open your hand and let your fingers go loose.
4. End with your shoulders, neck, and face — for example, scrunch your shoulders up toward your ears, hold, then let them drop; scrunch your face like you smelled something bad, then relax it.
5. Notice the contrast between tension and relaxation at each spot — the goal isn't the tensing itself, it's the wave of release that follows.$ex$
WHERE name = 'Progressive Muscle Relaxation';

UPDATE public.skill_library SET instructions = $ex$1. Fill a bowl with cold water and ice, cold enough to be uncomfortable but safe (skip this if you have a heart condition — check with a doctor first).
2. Take a deep breath in and hold it.
3. Submerge your face (especially around your eyes and cheeks) for 15-30 seconds — for example, count slowly to 20 while your face is in the water.
4. If submerging isn't possible, hold ice cubes in your hands instead, or press a cold, wet cloth against your face for the same amount of time.
5. Focus on the cold sensation itself rather than fighting it — notice the sharpness, then how it starts to feel duller.
6. Notice how your body responds — for example, your heart rate may slow and the urge to act on an intense emotion may ease within a minute or two.$ex$
WHERE name = 'Cold Water Reset';

UPDATE public.skill_library SET instructions = $ex$1. Write down the automatic thought exactly as it came to you — for example, "I'm going to mess up this presentation."
2. Rate how much you believe it right now, from 0-100% — for example, 80%.
3. What evidence supports this thought? Example: "I stumbled over my words in the last meeting."
4. What evidence contradicts it? Example: "I've given presentations before that went fine, and I've prepared more for this one."
5. What would you tell a friend having this exact thought? Example: "I'd remind them they've done this before and one stumble doesn't mean failure."
6. Write a more balanced alternative thought — example: "I might make a small mistake, but I'm prepared, and that doesn't mean the whole thing goes badly."
7. Re-rate your belief in the original thought now — for example, it might drop from 80% to 45%.$ex$
WHERE name = 'Thought Challenging';

UPDATE public.skill_library SET instructions = $ex$1. Schedule a 15-minute "worry time" at the same time each day — for example, 6:00-6:15pm, somewhere you won't be interrupted.
2. When a worry pops up outside that window, jot it down in a few words — for example, "rent increase," "that email I sent," "mom's test results."
3. Tell yourself, "I'll think about this during worry time," and gently return to what you were doing.
4. During worry time, go through your list one item at a time.
5. For each one, problem-solve what you actually can act on (example: "draft a reply to the email") and consciously let go of what you can't control right now (example: the test results, until they arrive).
6. When the 15 minutes are up, close the list and move on — even if you didn't finish, the rest waits for tomorrow's worry time.$ex$
WHERE name = 'Worry Time';

UPDATE public.skill_library SET instructions = $ex$1. RECOGNIZE: Name what you're experiencing — for example, "I'm feeling anxious about tomorrow's meeting."
2. ALLOW: Let the feeling be there without pushing it away or arguing with it — silently say, "It's okay that this is here right now."
3. INVESTIGATE: Where do you feel it in your body — for example, a tight chest or a knot in your stomach? Gently ask it, "What do you need right now?"
4. NURTURE: Offer yourself compassion — for example, place a hand on your chest and say, "This is hard, and I'm allowed to feel this. I've got myself."$ex$
WHERE name = 'RAIN Technique';

UPDATE public.skill_library SET instructions = $ex$1. What's the worst that could happen? Example: "I completely forget what to say and everyone notices."
2. What's the best that could happen? Example: "It goes smoothly and people respond well."
3. What's most likely to happen, realistically? Example: "I'll be a little nervous, make it through, and it'll be fine overall."
4. If the worst case did happen, how would you cope? Example: "I'd pause, take a breath, glance at my notes, and keep going — people are usually more forgiving than we expect."
5. Has something like this happened before, and how did you handle it? Example: "Last time I blanked for a second in a meeting, I just said 'let me gather my thought' and continued — nobody remembered it a week later."$ex$
WHERE name = 'Decatastrophizing';

UPDATE public.skill_library SET instructions = $ex$1. Identify the emotion and the urge it's giving you — for example, "I feel anxious about this party, and the urge is to cancel and stay home."
2. Check whether acting on that urge would actually help in the long run, or just relieve discomfort right now. (Canceling feels better in the moment, but reinforces the anxiety next time.)
3. If the urge isn't helpful, identify the opposite action — for example, "The opposite of avoiding is going, even just for 30 minutes."
4. Do the opposite action fully and wholeheartedly, not half-heartedly — go to the party and actually engage, rather than standing by the door on your phone.
5. More examples: fear urges avoidance → approach anyway (go to the appointment). Sadness urges isolation → reach out and connect (text one friend, even briefly). Anger urges attacking → step back and soften your tone.$ex$
WHERE name = 'Opposite Action';

UPDATE public.skill_library SET instructions = $ex$1. List activities that used to bring you pleasure or a sense of accomplishment — for example, cooking a meal, calling a friend, going for a walk, tidying one shelf.
2. Rate each one for pleasure (P) and mastery/accomplishment (M) on a 1-10 scale — example: "Walk around the block: P=6, M=4."
3. Schedule 1-2 of these activities for tomorrow at a specific time — for example, "10am: 10-minute walk."
4. Start small — even 5 minutes counts. Example: if "clean the kitchen" feels too big, shrink it to "wash just the dishes in the sink."
5. Track how you felt before and after on the same 1-10 scale — example: "Before: mood 3. After: mood 5." Over time this shows which activities actually move the needle, even on low-motivation days.$ex$
WHERE name = 'Behavioral Activation';

UPDATE public.skill_library SET instructions = $ex$1. TEMPERATURE: Splash cold water on your face or hold ice on your wrists/neck for 30 seconds — this works fast because it triggers your body's dive reflex and slows your heart rate.
2. INTENSE EXERCISE: Do 10-20 minutes of cardio — example: jumping jacks, running in place, or fast stair climbing — to burn off the adrenaline of an intense emotion.
3. PACED BREATHING: Make your exhale longer than your inhale — example: inhale for 4 counts, exhale for 6-8 counts — to activate your body's calming response.
4. PROGRESSIVE RELAXATION: Tense a muscle group hard for 5 seconds then release — example: clench your fists tightly, then let them go loose — and notice the wave of relaxation that follows.$ex$
WHERE name = 'TIPP Skills';

UPDATE public.skill_library SET instructions = $ex$1. Pause for a moment and check in with yourself — ask, "What am I actually feeling right now?"
2. Notice any physical sensations — for example, a tight chest, a heavy feeling, or a knot in your stomach.
3. Try to name the primary emotion behind those sensations.
4. Be specific rather than vague — instead of "bad," try "disappointed," "frustrated," or "hurt." Example: "I'm not just 'stressed' — I'm specifically worried I let someone down."
5. Consider secondary emotions underneath the first one — example: "Under the anger, I notice I actually feel hurt."
6. Name it without judging yourself for feeling it — example: "I feel jealous, and that's okay, it doesn't make me a bad person."$ex$
WHERE name = 'Emotion Naming';

UPDATE public.skill_library SET instructions = $ex$1. MINDFULNESS: Silently say, "This is a moment of suffering" or "This hurts right now" — simply acknowledging the pain instead of pushing it away.
2. COMMON HUMANITY: Remind yourself, "Suffering is part of life — other people feel this way too." Example: "Lots of people have felt this exact kind of disappointment."
3. SELF-KINDNESS: Place a hand on your heart or another comforting spot, and say, "May I be kind to myself in this moment," the way you'd speak to a close friend.
4. Ask yourself: "What do I need right now?" — example: rest, a glass of water, a few minutes alone, or simply permission to feel this without fixing it immediately.$ex$
WHERE name = 'Self-Compassion Break';

UPDATE public.skill_library SET instructions = $ex$1. Notice the urge without judging yourself for having it — for example, "I have an urge to check my phone/snack/text them again."
2. Observe it like a wave at the ocean — it builds, peaks, and eventually breaks and fades, even if you do nothing.
3. Rate its intensity right now on a 1-10 scale — example: "This urge is a 7."
4. Breathe slowly and stay curious about it rather than fighting it — ask, "What does this urge actually feel like in my body?"
5. Check back in every minute or two and notice how the intensity changes — example: "It was a 7, now it's a 5."
6. Keep riding it out. Most urges peak and pass within 15-20 minutes without you acting on them at all.$ex$
WHERE name = 'Urge Surfing';

UPDATE public.skill_library SET instructions = $ex$1. DESCRIBE the situation objectively, without judgment words — example: "You've been 20 minutes late to our last three calls."
2. EXPRESS how you feel using "I" statements — example: "I feel frustrated because it cuts into our time together."
3. ASSERT what you need clearly and directly — example: "I need us to start on time, or for you to give me a heads up if you'll be late."
4. REINFORCE why this benefits both of you — example: "If we start on time, we'll both get the full meeting without rushing at the end."
5. Stay MINDFUL of your goal — if the conversation drifts off-topic, gently steer it back: "I want to come back to what we were discussing."
6. APPEAR confident — steady eye contact, a calm tone, and a relaxed posture, even if you don't feel fully confident yet.
7. NEGOTIATE if needed — example: "Could we meet in the middle — you text me if you're running more than 10 minutes late?"$ex$
WHERE name = 'DEAR MAN';

UPDATE public.skill_library SET instructions = $ex$1. Listen without interrupting, even if you disagree or want to respond right away.
2. Reflect back what you heard in your own words — example: "So it sounds like you felt left out of the decision."
3. Acknowledge their feelings directly — example: "That sounds really frustrating" or "I can see why that would hurt."
4. Look for the kernel of truth in their perspective, even if you don't agree with the whole thing — example: "You're right that I didn't check in with you first."
5. Remember: validating doesn't mean agreeing. You can say, "I understand why you see it that way," without agreeing it's the right call — understanding is the goal, not consensus.$ex$
WHERE name = 'Validation Practice';
