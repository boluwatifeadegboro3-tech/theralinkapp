-- Update "Common Anxiety Triggers" module with 10-lesson curriculum
UPDATE public.modules
SET content_text = '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Why Triggers Exist At All",
      "content": "Anxiety does not appear randomly.\nIt is activated by triggers.\n\nA trigger is anything your nervous system has learned to associate with threat or uncertainty.\n\nTriggers are not always dangerous.\nThey are familiar.\n\nYour nervous system learns through repetition, not logic.\nIf a situation, thought, or sensation was present during stress in the past, the body may now react automatically.\n\nTriggers can be:\n\n• External (situations, people, environments)\n• Internal (thoughts, emotions, body sensations)\n\nAnxiety is not responding to the present moment.\nIt is responding to memory and prediction.",
      "exercise": {
        "name": "Trigger Normalisation",
        "purpose": "Recognize triggers as learned patterns, not threats.",
        "instructions": [
          "When anxiety appears, say internally: \"This is a learned trigger, not a threat.\"",
          "Do not try to remove the trigger.",
          "Allow the body response to occur without urgency."
        ]
      }
    },
    {
      "number": 2,
      "title": "Uncertainty As a Core Anxiety Trigger",
      "content": "Uncertainty is one of the strongest anxiety triggers.\n\nThe nervous system prefers:\n\n• Predictability\n• Familiarity\n• Control\n\nWhen outcomes are unclear, the brain often assumes risk.\n\nSituations involving uncertainty include:\n\n• Waiting for replies\n• Life changes\n• Decision-making\n• Not knowing how someone feels\n• Lack of closure\n\nAnxiety tries to fill uncertainty with worst-case scenarios.\n\nThe discomfort comes not from danger, but from not knowing.",
      "exercise": {
        "name": "Uncertainty Tolerance Practice",
        "purpose": "Build tolerance for not knowing.",
        "instructions": [
          "Identify an uncertain situation.",
          "Say internally: \"I don''t know — and I don''t need to know right now.\"",
          "Resist checking, reassurance, or mental rehearsal for 60 seconds."
        ]
      }
    },
    {
      "number": 3,
      "title": "Overthinking and Mental Loops As Triggers",
      "content": "Thoughts can trigger anxiety — especially repetitive ones.\n\nOverthinking activates anxiety because:\n\n• The brain mistakes thinking for problem-solving\n• Repetition signals importance\n• Mental rehearsal keeps the nervous system alert\n\nCommon triggering thought patterns:\n\n• \"What if…\"\n• \"Did I do something wrong?\"\n• \"What does this mean?\"\n• Replaying conversations\n• Imagining future outcomes\n\nThoughts are not dangerous.\nBut engagement with them keeps anxiety active.",
      "exercise": {
        "name": "Thought Disengagement",
        "purpose": "Break the cycle of repetitive anxious thoughts.",
        "instructions": [
          "When a repetitive thought appears, label it: \"This is an anxiety thought.\"",
          "Do not argue with it.",
          "Gently return attention to the present moment or body sensation."
        ]
      }
    },
    {
      "number": 4,
      "title": "Body Sensations As Anxiety Triggers",
      "content": "Many people believe anxiety is triggered by situations.\nOften, it is triggered by sensations.\n\nCommon bodily triggers:\n\n• Heart rate changes\n• Shortness of breath\n• Dizziness\n• Fatigue\n• Tight chest\n• Stomach sensations\n\nThe nervous system can become sensitive to these sensations and misinterpret them as danger.\n\nThis creates a loop:\nSensation → Fear → More Sensation → More Fear\n\nThe sensation itself is not the problem.\nThe meaning attached to it is.",
      "exercise": {
        "name": "Sensation Exposure",
        "purpose": "Reduce fear of body sensations.",
        "instructions": [
          "When a sensation appears, name it neutrally: \"Fast heartbeat\" or \"Tightness\"",
          "Allow it fully without adjusting posture or breathing.",
          "Stay with it until it naturally reduces."
        ]
      }
    },
    {
      "number": 5,
      "title": "Relationship Triggers",
      "content": "Relationships are a common anxiety trigger because they involve:\n\n• Emotional attachment\n• Uncertainty\n• Vulnerability\n• Fear of loss or rejection\n\nTriggers include:\n\n• Delayed replies\n• Changes in tone\n• Conflict\n• Distance\n• Silence\n\nThe nervous system interprets relational uncertainty as a threat to safety, even when no real danger exists.\n\nAnxiety tries to regain safety through:\n\n• Reassurance-seeking\n• Over-communication\n• Checking\n• Emotional reactions\n\nThese behaviors temporarily reduce anxiety but reinforce the trigger long-term.",
      "exercise": {
        "name": "Pause Before Reacting",
        "purpose": "Interrupt automatic relationship anxiety responses.",
        "instructions": [
          "When relationship anxiety appears, pause for 90 seconds.",
          "Do not send messages or seek reassurance.",
          "Allow the urge to pass before responding."
        ]
      }
    },
    {
      "number": 6,
      "title": "Conflict and Confrontation As Triggers",
      "content": "Conflict activates anxiety because it signals:\n\n• Potential rejection\n• Loss of connection\n• Emotional threat\n\nFor many people, early experiences taught the nervous system that conflict equals danger.\n\nDuring conflict, anxiety may cause:\n\n• Emotional flooding\n• Shutdown\n• Anger\n• Over-explaining\n• Defensiveness\n\nThese reactions are survival responses, not character flaws.",
      "exercise": {
        "name": "Grounding During Conflict",
        "purpose": "Stay regulated during difficult conversations.",
        "instructions": [
          "When conflict arises, slow your exhale.",
          "Feel your feet on the ground.",
          "Speak only after your body settles slightly."
        ]
      }
    },
    {
      "number": 7,
      "title": "Change and Life Transitions As Triggers",
      "content": "Change destabilises the nervous system because it removes familiarity.\n\nTriggers include:\n\n• New jobs\n• Moving\n• Breakups\n• Identity shifts\n• Growth phases\n\nEven positive change can trigger anxiety.\n\nThe nervous system interprets change as risk until safety is re-established.\n\nAnxiety during change does not mean you are failing.\nIt means your system is recalibrating.",
      "exercise": {
        "name": "Stability Anchoring",
        "purpose": "Create a sense of safety during transitions.",
        "instructions": [
          "Identify one daily routine.",
          "Keep it consistent during periods of change.",
          "Let the routine signal safety to the body."
        ]
      }
    },
    {
      "number": 8,
      "title": "Internal Pressure and Self-Expectation",
      "content": "High standards and internal pressure frequently trigger anxiety.\n\nTriggers include:\n\n• Fear of failure\n• Perfectionism\n• Self-criticism\n• Feeling behind\n• Comparing yourself to others\n\nThe nervous system interprets internal pressure as threat.\n\nAnxiety increases when self-worth feels conditional.",
      "exercise": {
        "name": "Pressure Release Statement",
        "purpose": "Reduce internal pressure on the nervous system.",
        "instructions": [
          "Repeat internally: \"I am allowed to be imperfect and still safe.\"",
          "Do not force belief.",
          "Allow the body to hear the message."
        ]
      }
    },
    {
      "number": 9,
      "title": "Fatigue, Burnout, and Overload",
      "content": "Anxiety increases when the nervous system is exhausted.\n\nCommon triggers:\n\n• Lack of sleep\n• Overwork\n• Emotional overload\n• Lack of recovery time\n\nWhen depleted, the nervous system becomes hypersensitive.\n\nSmall stressors feel overwhelming because capacity is reduced.\n\nThis is not mental weakness.\nIt is biological overload.",
      "exercise": {
        "name": "Load Reduction",
        "purpose": "Give the nervous system space to recover.",
        "instructions": [
          "Identify one non-essential task.",
          "Delay or remove it.",
          "Allow the body to experience reduced demand."
        ]
      }
    },
    {
      "number": 10,
      "title": "Why Triggers Feel Personal (But Aren''t)",
      "content": "Triggers often feel personal because they are familiar.\n\nBut triggers are patterns, not truths.\n\nYour nervous system reacts based on:\n\n• Past learning\n• Repetition\n• Stress exposure\n\nNot on present danger.\n\nTriggers lose power when they are:\n\n• Recognised\n• Allowed\n• Not reacted to urgently\n\nYou do not need to eliminate triggers.\nYou need to change your response to them.",
      "exercise": {
        "name": "Trigger Reframing",
        "purpose": "Shift perspective on anxiety triggers.",
        "instructions": [
          "When triggered, say internally: \"This is a nervous system response, not a signal to act.\"",
          "Stay present until the response fades."
        ]
      }
    }
  ]
}'
WHERE id = 'c6360864-0883-44eb-b48a-a88b1e3930f9';