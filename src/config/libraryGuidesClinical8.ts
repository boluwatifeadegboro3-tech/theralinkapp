import type { LibraryGuide } from './libraryGuides';
import type { GuideRewrite } from './libraryGuideRewrites';

/**
 * Batch 8: eating and body image. Eating disorders are serious and treatable;
 * every read points to medical and specialist help, never gives numbers for
 * weight or food, and treats self-help as a companion to treatment, not a
 * replacement for it.
 */

const MEDICAL_URGENT = `Some physical signs need medical help the same day: fainting or feeling faint, chest pain, a racing, pounding or irregular heartbeat, being short of breath, confusion, vomiting blood, severe stomach pain, or feeling very cold and weak. Eating disorders can affect the heart and body even when someone looks well or is not underweight. If any of these happen, contact a doctor urgently or call emergency services. If you feel unsafe or have thoughts of ending your life, please use Get help now.`;

export const CLINICAL_GUIDES_8: LibraryGuide[] = [
  {
    id: 'anorexia-and-restriction',
    category: 'body-image-and-eating',
    subtopic: 'Eating disorders',
    title: 'Restricting food and anorexia',
    summary: 'Cutting back on food can start as a diet or a way to feel in control, and slowly take over. Anorexia is a serious illness, people of every size can be affected, and full recovery is possible with the right help.',
    minutes: 8,
    sections: [
      { heading: 'If you are worried about your health right now', body: MEDICAL_URGENT },
      {
        heading: 'What it is',
        body: `Anorexia nervosa is an eating disorder in which a person restricts how much they eat, often alongside an intense fear of gaining weight and a view of their body that does not match how others see it. Some people also exercise compulsively, or use other ways to try to control their weight.

Restriction exists on a spectrum. Some people meet the full criteria for anorexia; others have what is called atypical anorexia, where they restrict severely and have the same thoughts and physical risks, but are not underweight. Atypical anorexia is just as serious and is often missed, because people assume eating disorders always show on the outside.

Anorexia can affect anyone: any age, gender, size, ethnicity or background. It most often starts in adolescence, but can begin at any time of life.`,
      },
      {
        heading: 'Why it happens',
        body: `There is rarely one cause. Research points to a mix of:
- Genetics: eating disorders run in families, and some temperaments, such as perfectionism and high anxiety, raise risk
- Life events: stress, change, loss, bullying or trauma
- Dieting, which is one of the most common starting points
- Cultural pressure about weight, shape and food
- Activities that focus on body or weight, such as some sports or dance
- A need for control or a way to cope with difficult feelings

Once restriction begins, the starved brain and body change in ways that keep the illness going. Hunger becomes harder to read, thoughts about food become more rigid and frequent, and anxiety about eating grows. This is why willpower alone rarely works, and why it is not anybody's fault.`,
      },
      {
        heading: 'How it can show up',
        body: `Signs can include:
- Skipping meals, eating very small amounts, or cutting out whole groups of food
- Rigid rules and rituals around eating, such as only eating at certain times or in certain ways
- Constant thoughts about food, weight, shape or exercise
- Feeling intensely anxious or guilty after eating
- Exercising even when ill, injured or exhausted
- Frequent body checking, weighing, or avoiding mirrors altogether
- Withdrawing from social events that involve food
- Feeling cold, tired, dizzy, low or irritable
- Changes to periods, sleep, hair, skin or concentration

People with anorexia often feel that the illness is protecting them, or that they are not "ill enough" for help. Both thoughts are part of the illness, not evidence that you are fine.`,
      },
      {
        heading: 'What treatment involves',
        body: `Eating disorders need professional treatment. Start with your GP or a specialist eating disorder service, who can check your physical health and arrange the right support.

Treatment usually involves:
- Medical monitoring, including blood tests and heart checks where needed
- Support from a dietitian to restore regular, adequate eating
- Specialist talking therapy, such as CBT for eating disorders (CBT-ED), the Maudsley Model of Anorexia Treatment for Adults (MANTRA), or specialist supportive clinical management
- For young people, family-based treatment, which involves parents or carers in supporting recovery
- Day programmes or inpatient care when someone is very unwell

The earlier treatment starts, the better the chance of full recovery, but people recover at every stage, including after many years.`,
      },
      {
        heading: 'Things that can help alongside treatment',
        body: `These are not a replacement for professional care, but can support it:

Tell someone. Eating disorders thrive on secrecy. Telling one trusted person, or a helpline, is often the bravest and most important step. The "Eating disorder support plan" exercise in the Toolkit helps you plan who to tell and what to say.

Follow your meal plan, even when it feels wrong. In recovery, hunger and fullness signals are unreliable for a while. Eating regularly, as agreed with your team, helps the brain and body recover.

Plan for hard moments. Meals, social events and certain times of day can be difficult. Plan distraction after meals, support from others, and kind things to say to yourself.

Notice the eating disorder voice. Many people describe a critical voice that tells them not to eat. Noticing it as the illness, rather than as the truth, can help you choose differently.

Reduce body checking. Frequent weighing, pinching, mirror checking or comparing keeps attention on your body and increases worry.

Step back from triggers. Unfollow accounts focused on dieting, weight loss or "clean eating". Avoid calorie-counting apps unless your team advises otherwise.`,
      },
      {
        heading: 'An example',
        body: `Priya, 19, started cutting out snacks during her first term at university, when she felt anxious and far from home. Over months, her rules became stricter. She stopped eating with friends, ran every day even when exhausted, and thought about food constantly. She did not look very thin, so she told herself she was not really ill.

A friend noticed she had stopped coming to meals and gently asked if she was okay. Priya admitted she was struggling. With her friend's support, she saw her GP, who checked her heart and referred her to an eating disorder service. Recovery was hard and took time, with weekly therapy and support from a dietitian. Two years on, Priya eats with friends again and describes having her life back.

This is a composite example.`,
      },
      {
        heading: 'Common myths',
        body: `"You have to be very thin to have anorexia." Many people with severe restriction are not underweight, and they can be just as unwell.

"It is a choice, or about vanity." Anorexia is a serious mental illness with genetic and biological factors, not a lifestyle choice.

"Only young women get eating disorders." People of all genders, ages and backgrounds are affected. Men and older adults are often missed.

"Once you have anorexia, you will always have it." Many people make a full recovery.`,
      },
      {
        heading: 'For family and friends',
        body: `If you are worried about someone:
- Choose a calm, private moment, not during a meal
- Talk about specific changes you have noticed and your care for them
- Avoid comments about weight, size or appearance, even positive ones
- Expect denial or anger; it is common, and does not mean you were wrong to speak
- Encourage them to see a GP, and offer to go with them
- Look after yourself, and seek support for carers

Families are an important part of recovery, especially for young people.`,
      },
      {
        heading: 'When to look for more support',
        body: `Please seek help if you recognise signs of restriction in yourself or someone else. You do not need to be underweight or "sick enough". Speak to your GP, a specialist eating disorder service or an eating disorder helpline.

Anorexia has serious physical risks. If you notice fainting, chest pain, an irregular heartbeat or confusion, seek urgent medical help. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Eating disorder support plan', to: '/tools?tool=ed-support-plan' },
    talkPrompt: 'I am worried that I am restricting food and it is getting out of control.',
    faq: [
      { q: 'Can you have anorexia without being underweight?', a: 'Yes. Atypical anorexia involves the same restriction, thoughts and physical risks without being underweight, and is just as serious.' },
      { q: 'What is the treatment for anorexia?', a: 'Treatment includes medical monitoring, dietetic support and specialist therapy such as CBT-ED or MANTRA for adults, and family-based treatment for young people. Speak to a GP or eating disorder service.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2017, updated 2020). Eating disorders: recognition and treatment (NG69).',
      'Treasure, J., Duarte, T. A. & Schmidt, U. (2020). Eating disorders. The Lancet, 395(10227), 899 to 911.',
      'Sawyer, S. M. et al. (2016). Physical and psychological morbidity in adolescents with atypical anorexia nervosa. Pediatrics, 137(4), e20154080.',
      'Royal College of Psychiatrists (2022). Medical emergencies in eating disorders: guidance on recognition and management (CR233).',
    ],
  },
  {
    id: 'bulimia',
    category: 'body-image-and-eating',
    subtopic: 'Eating disorders',
    title: 'Bulimia: the cycle of bingeing and compensating',
    summary: 'Bulimia often stays hidden for years, wrapped in shame. Understanding the cycle that keeps it going is the first step, and specialist treatment helps most people get free of it.',
    minutes: 8,
    sections: [
      { heading: 'If you are worried about your health right now', body: MEDICAL_URGENT },
      {
        heading: 'What it is',
        body: `Bulimia nervosa is an eating disorder involving repeated episodes of binge eating, eating a large amount of food while feeling out of control, followed by attempts to make up for it. These might include making yourself sick, using laxatives or diuretics, fasting, or exercising excessively. Self-worth is often closely tied to weight and shape.

People with bulimia are often within or above the typical weight range, so the illness can stay hidden for a long time. Many feel intense shame and keep it secret, sometimes for years.`,
      },
      {
        heading: 'The cycle that keeps it going',
        body: `Bulimia is usually kept going by a cycle:
1. Strict dieting or rules about food, often driven by worry about weight or shape
2. Hunger, deprivation and stress build up
3. A binge, often triggered by breaking a food rule, difficult feelings or being alone
4. Guilt, shame and fear about weight
5. Compensating, through vomiting, laxatives, fasting or exercise
6. Renewed determination to diet strictly, which starts the cycle again

Strict dieting is one of the strongest triggers for binges. That is why one of the first goals of treatment is usually to eat regularly, which can feel frightening but breaks the cycle at its root.`,
      },
      {
        heading: 'How it can show up',
        body: `Signs can include:
- Eating large amounts of food in secret, then feeling out of control
- Disappearing after meals, often to the bathroom
- Using laxatives, diuretics or diet pills
- Strict dieting between binges
- Intense focus on weight and shape
- Swollen cheeks or jaw, sore throat, damaged teeth or calluses on knuckles
- Feeling tired, bloated, dizzy or having irregular periods
- Mood swings, low mood, anxiety and shame

Bulimia is linked to depression, anxiety, self-harm and, for some people, drug or alcohol use.`,
      },
      {
        heading: 'Physical risks',
        body: `Repeated vomiting and laxative use can cause serious physical problems, including changes to the body's salts (electrolytes) that can affect the heart. This can happen even when someone otherwise appears well.

Other effects include dental erosion, damage to the throat and stomach, dehydration, and bowel problems. Laxatives do not prevent the body absorbing most food, so they are both risky and ineffective for weight control.

If you are making yourself sick or using laxatives, it is important to tell a doctor, who can check your blood and heart and keep you safe while you recover.`,
      },
      {
        heading: 'What treatment involves',
        body: `The recommended treatment for adults is usually CBT for eating disorders (CBT-ED), often over about 20 sessions. It focuses on:
- Regular eating, to break the diet-binge cycle
- Reducing and stopping compensatory behaviours
- Understanding triggers for binges
- Working on the over-importance of weight and shape
- Handling difficult emotions in other ways
- Preventing relapse

Guided self-help based on CBT is often offered first and helps many people. For young people, family-based treatment may be used. Medical monitoring is part of care where there are physical risks.`,
      },
      {
        heading: 'Things that can help alongside treatment',
        body: `Eat regularly. Aim for three meals and two or three snacks, spaced through the day, without long gaps. This may feel scary at first, but it reduces binges over time. The "Regular eating plan" exercise in the Toolkit helps you plan times, not amounts.

Delay and distract. When you feel the urge to binge or compensate, wait and do something else: call someone, go for a walk, or use a coping skill. Urges often pass.

Notice triggers. Keep a record of when binges happen: times, places, feelings and situations.

Drop the food rules gradually. Rules about "good" and "bad" foods make binges more likely. Your treatment team can help you reintroduce feared foods safely.

Look after your teeth. If you have been vomiting, rinse with water rather than brushing straight away, and tell your dentist.

Be kind to yourself after a setback. Shame fuels the cycle. A slip is a chance to learn, not proof you have failed.`,
      },
      {
        heading: 'An example',
        body: `Tom, 26, started dieting after comments about his weight at school. By his early twenties, he was dieting strictly during the week and bingeing at weekends, then making himself sick. He told no one, and felt deeply ashamed, especially because he thought only women had eating disorders.

After a dentist noticed damage to his teeth and gently asked about it, Tom admitted what was happening. His GP checked his blood and referred him for CBT. Learning to eat regularly was terrifying at first, but over weeks the binges became less frequent. He worked on the shame and perfectionism underneath. A year later, he rarely binges, and no longer compensates.

This is a composite example.`,
      },
      {
        heading: 'Common myths',
        body: `"You can tell if someone has bulimia by looking at them." Most people with bulimia are not underweight, and the illness often stays hidden.

"Purging gets rid of the food." Vomiting and laxatives remove much less than people think, and carry serious risks.

"It is just a phase, or attention seeking." Bulimia is a serious mental illness, and people often go to great lengths to hide it.

"Men do not get bulimia." People of all genders are affected.`,
      },
      {
        heading: 'When to look for more support',
        body: `Please seek help if you recognise yourself here. Talk to your GP, an eating disorder service or a helpline. Tell your doctor if you are vomiting or using laxatives, so they can check your physical health.

Seek urgent help if you have chest pain, palpitations, fainting, severe weakness, or vomiting blood. If you have thoughts of harming yourself or ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Regular eating plan', to: '/tools?tool=regular-eating' },
    talkPrompt: 'I keep bingeing and then trying to make up for it and I feel ashamed.',
    faq: [
      { q: 'What is the treatment for bulimia?', a: 'The main treatment for adults is CBT for eating disorders, focusing on regular eating, stopping compensatory behaviours and working on triggers and self-worth. Guided self-help helps many people.' },
      { q: 'Is bulimia dangerous?', a: 'Yes. Vomiting and laxatives can upset the body\'s salts and affect the heart, even when someone looks well. Tell a doctor so they can check your health.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2017, updated 2020). Eating disorders: recognition and treatment (NG69).',
      'Fairburn, C. G. (2008). Cognitive Behavior Therapy and Eating Disorders. Guilford Press.',
      'Mehler, P. S. & Rylander, M. (2015). Bulimia nervosa: medical complications. Journal of Eating Disorders, 3, 12.',
    ],
  },
  {
    id: 'binge-eating',
    category: 'body-image-and-eating',
    subtopic: 'Eating disorders',
    title: 'Binge eating: when eating feels out of control',
    summary: 'Binge eating disorder is the most common eating disorder, and among the least talked about. It is not about willpower. Regular eating and specialist help work far better than another diet.',
    minutes: 8,
    sections: [
      {
        heading: 'What it is',
        body: `Binge eating disorder involves regular episodes of eating a large amount of food in a short time while feeling unable to stop or control it. Unlike bulimia, people do not usually try to compensate by vomiting or using laxatives.

Binges are often accompanied by:
- Eating much faster than usual
- Eating until uncomfortably full
- Eating large amounts when not physically hungry
- Eating alone because of embarrassment
- Feeling disgusted, guilty or low afterwards

Binge eating disorder affects people of all genders, ages and sizes. It is the most common eating disorder, yet many people never get help, often because of shame or because they are told simply to diet.`,
      },
      {
        heading: 'Why it happens',
        body: `Binge eating usually develops from a mix of factors:
- Dieting and food restriction, which strongly increase the urge to binge
- Using food to cope with stress, sadness, boredom, loneliness or trauma
- Genetic and biological factors
- Weight stigma and shame, which can increase emotional eating
- Experiences of food insecurity

A common pattern is a cycle of restricting, bingeing, feeling ashamed, then restricting again. Diets that cut out foods or skip meals tend to make binges more likely, not less.`,
      },
      {
        heading: 'How it can show up',
        body: `Signs can include:
- Episodes of eating that feel out of control, often in secret
- Hiding food or wrappers
- Eating normally around others, then bingeing alone
- Constantly thinking about food or dieting
- Repeatedly starting and abandoning diets
- Low mood, anxiety and shame about eating
- Avoiding social events or intimacy because of body shame

Binge eating disorder is linked to depression and anxiety, and can affect physical health over time. It is a real illness, not a failure of willpower.`,
      },
      {
        heading: 'What treatment involves',
        body: `Effective treatments include:
- Guided self-help based on CBT, which is often offered first
- CBT for eating disorders (CBT-ED), individually or in groups
- Treatment for co-occurring depression, anxiety or trauma

Treatment focuses on regular eating, understanding triggers, finding other ways to cope with feelings, and reducing shame about eating and body. Weight-loss diets are not recommended as a treatment for binge eating disorder, because restriction tends to keep binges going.

In some countries, medication may be considered alongside therapy. A GP or specialist can talk through options.`,
      },
      {
        heading: 'Things that can help alongside treatment',
        body: `Eat regularly. Three meals and two or three snacks, without long gaps, reduces the physical drive to binge. The "Regular eating plan" exercise in the Toolkit helps you set times.

Stop dieting. Letting go of strict rules about food can feel frightening, but it is one of the most important steps. All foods can fit.

Learn your triggers. Notice when binges happen: times of day, feelings, places, situations. Common triggers include being very hungry, stressed, lonely, bored or tired.

Find other ways to cope with feelings. Make a list of things that soothe or distract you: calling someone, going outside, a shower, music, writing. Try one before eating when you are not hungry.

Ride out urges. Urges to binge rise and fall. Delay for 15 to 20 minutes, do something else, and notice if it passes.

Respond to binges with kindness. Shame and self-criticism make the next binge more likely. After a binge, eat your next planned meal or snack as normal, rather than skipping it.`,
      },
      {
        heading: 'An example',
        body: `Grace, 42, had been on and off diets since her teens. She would stick to strict rules for days, then binge in the evenings when she was alone and exhausted. Each binge left her ashamed, and she would start another diet the next day. Her doctor had told her to lose weight, which made her feel worse.

She found a therapist who specialised in eating disorders. They worked on eating regularly through the day, stopping dieting, and finding other ways to wind down in the evenings. Grace was surprised that eating more regularly reduced her binges. She also worked on years of shame about her body. Binges still happen occasionally, but far less often, and she no longer feels at war with food.

This is a composite example.`,
      },
      {
        heading: 'Weight stigma',
        body: `People with binge eating disorder often face weight stigma: being judged, blamed or treated differently because of their size. This can come from healthcare, media, family and strangers. Stigma increases shame, stress and binge eating, and makes people less likely to seek help.

You deserve respectful, effective care at any size. It is reasonable to ask a health professional to focus on your eating and wellbeing rather than your weight, and to seek someone who takes a weight-inclusive approach.`,
      },
      {
        heading: 'Common myths',
        body: `"Binge eating is just overeating, or lack of willpower." Binge eating disorder is a recognised eating disorder involving loss of control and distress.

"The solution is a stricter diet." Diets tend to increase binge eating. Regular eating and therapy work better.

"Only people in larger bodies binge eat." People of every size can have binge eating disorder.`,
      },
      {
        heading: 'When to look for more support',
        body: `Please seek help if binge eating is causing you distress, or if you feel out of control around food. Speak to your GP, an eating disorder service or an eating disorder helpline.

If you are feeling very low, or have thoughts of harming yourself or ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Regular eating plan', to: '/tools?tool=regular-eating' },
    talkPrompt: 'I binge eat and I feel out of control and ashamed.',
    faq: [
      { q: 'What is binge eating disorder?', a: 'Binge eating disorder involves regular episodes of eating large amounts while feeling out of control, with distress afterwards, without regular vomiting or laxative use. It is the most common eating disorder.' },
      { q: 'Will dieting help binge eating?', a: 'Usually not. Restriction tends to trigger binges. Regular eating and specialist therapy such as CBT are recommended.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2017, updated 2020). Eating disorders: recognition and treatment (NG69).',
      'Hilbert, A. et al. (2019). Meta-analysis of the efficacy of psychological and medical treatments for binge-eating disorder. Journal of Consulting and Clinical Psychology, 87(1), 91 to 105.',
      'Puhl, R. M. et al. (2020). The roles of experienced and internalized weight stigma in healthcare experiences. International Journal of Obesity, 44, 1345 to 1356.',
    ],
  },
  {
    id: 'arfid',
    category: 'body-image-and-eating',
    subtopic: 'Eating disorders',
    title: 'ARFID: when eating is limited by fear, senses or low interest',
    summary: 'Avoidant restrictive food intake disorder is not about weight or shape. Some people avoid food because of textures and tastes, fear of choking or being sick, or little interest in eating. It can be treated.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `Avoidant restrictive food intake disorder, or ARFID, is an eating disorder where someone eats a very limited range or amount of food, leading to problems with health, growth, energy or daily life. Unlike anorexia or bulimia, it is not driven by worries about weight or body shape.

ARFID is more than picky eating. It can lead to weight loss, nutritional deficiencies, reliance on supplements, and significant difficulty in social situations involving food. It affects children and adults, and is more common in autistic people and those with anxiety or ADHD.`,
      },
      {
        heading: 'Why it happens',
        body: `People with ARFID usually avoid food for one or more of these reasons:
- Sensory sensitivity: strong reactions to the taste, texture, smell or appearance of food
- Fear of bad consequences: such as choking, vomiting, pain or allergic reaction, sometimes after a frightening experience
- Low interest in eating: rarely feeling hungry, forgetting to eat, or finding eating a chore

These reasons can overlap. Over time, the range of safe foods can shrink, and anxiety about new foods can grow.`,
      },
      {
        heading: 'How it can show up',
        body: `Signs can include:
- Eating only a small number of foods, often specific brands or preparations
- Strong distress or gagging when faced with new or disliked foods
- Avoiding foods after choking, vomiting or illness
- Eating very slowly, or very small amounts
- Weight loss, faltering growth in children, or tiredness
- Avoiding eating with others, or bringing safe foods everywhere
- Anxiety around meals, restaurants, travel or social events

Adults with ARFID may have struggled since childhood and been told they are just fussy. Many feel embarrassed and avoid social eating.`,
      },
      {
        heading: 'What treatment involves',
        body: `Treatment depends on the reasons behind the avoidance and the person's health. It may include:
- A medical and nutritional check, including any deficiencies
- Support from a dietitian
- CBT for ARFID (CBT-AR), which involves gradual, supported exposure to new foods and to feared sensations
- Occupational therapy or speech and language therapy for sensory or swallowing difficulties
- Treatment for anxiety, or adjustments for autism and sensory needs
- For children, involving parents and carers

The aim is to expand the range and amount of food enough for good health and a fuller life, at a pace that feels manageable. It is not about forcing anyone to love every food.`,
      },
      {
        heading: 'Things that can help alongside treatment',
        body: `Keep safe foods available. Safe foods matter, especially during stressful times. Recovery builds on them rather than taking them away.

Take tiny steps. Exposure works best gradually: looking at a new food, touching it, smelling it, licking it, then tasting a small amount. Repeat over many days.

Make small changes to safe foods. Try a different brand, shape or preparation of a food you already eat. These "food chaining" steps can widen your range.

Reduce pressure. Pressure to eat often increases anxiety. Calm, low-pressure meals help.

Set reminders. If you rarely feel hungry, regular reminders to eat can help.

Plan for social eating. Look at menus in advance, bring safe foods when appropriate, and tell trusted people what helps.

The "Trying a new food" exercise in the Toolkit helps you plan small steps.`,
      },
      {
        heading: 'An example',
        body: `Daniel, 30, had eaten about ten foods since childhood. New foods made him gag, and he avoided restaurants, work lunches and dates. He felt embarrassed and had always been called a fussy eater. Recently, he had felt tired all the time.

His GP found he had low iron and referred him to a dietitian, who recognised ARFID. Daniel, who is autistic, worked with a therapist on gradual exposure, starting with small changes to his safe foods. Over a year, he added several new foods and took supplements to correct his deficiencies. He now feels able to eat out with friends, choosing from menus in advance.

This is a composite example.`,
      },
      {
        heading: 'Common myths',
        body: `"It is just picky eating." ARFID causes real health and life problems and goes beyond typical fussiness.

"They will eat when they are hungry enough." For people with ARFID, anxiety, disgust or low appetite can override hunger.

"Only children have ARFID." Adults can have it too, often from childhood.`,
      },
      {
        heading: 'For parents and carers',
        body: `If your child has a very restricted diet:
- Keep mealtimes calm and pressure-free
- Offer safe foods alongside small amounts of new foods, without insisting they eat them
- Praise any step, such as touching or smelling a food
- Seek help early if growth, weight or energy are affected

ARFID is not caused by parenting, and it is treatable.`,
      },
      {
        heading: 'When to look for more support',
        body: `Seek help if limited eating is affecting your health, energy, weight or social life, or your child's growth. Talk to your GP, who can check for nutritional problems and refer to a dietitian or eating disorder service.

If you have fainting, severe weakness or rapid weight loss, seek urgent medical advice. If you feel unsafe, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Trying a new food', to: '/tools?tool=new-food-steps' },
    talkPrompt: 'I eat a very limited range of foods and it is affecting my life.',
    faq: [
      { q: 'What is the difference between ARFID and picky eating?', a: 'ARFID causes problems with health, weight, nutrition or daily life, and is driven by sensory sensitivity, fear of consequences or low interest in eating, rather than ordinary preferences.' },
      { q: 'Can adults have ARFID?', a: 'Yes. Many adults have had ARFID since childhood. Treatment such as CBT-AR and dietitian support can help.' },
    ],
    references: [
      'Thomas, J. J. & Eddy, K. T. (2019). Cognitive-Behavioral Therapy for Avoidant/Restrictive Food Intake Disorder. Cambridge University Press.',
      'Zimmerman, J. & Fisher, M. (2017). Avoidant/restrictive food intake disorder (ARFID). Current Problems in Pediatric and Adolescent Health Care, 47(4), 95 to 103.',
      'American Psychiatric Association (2022). Diagnostic and Statistical Manual of Mental Disorders (5th ed., text rev.).',
    ],
  },
  {
    id: 'body-dysmorphia',
    category: 'body-image-and-eating',
    subtopic: 'Body image',
    title: 'Body dysmorphia: when a flaw takes over',
    summary: 'Body dysmorphic disorder means being consumed by worry about flaws in your appearance that others barely notice or cannot see. It is more than insecurity, and specialist treatment works.',
    minutes: 8,
    sections: [
      {
        heading: 'What it is',
        body: `Body dysmorphic disorder, or BDD, is a condition in which a person spends a lot of time worrying about flaws in their appearance that are minor or not noticeable to others. The worry causes significant distress and affects daily life.

Common focuses include skin, hair, nose, teeth, face shape, body size or muscle. Some people, often men, are preoccupied with being too small or not muscular enough; this is sometimes called muscle dysmorphia.

BDD is related to obsessive-compulsive disorder. It affects around one to two in every hundred people, of all genders, and usually starts in the teenage years.`,
      },
      {
        heading: 'How it can show up',
        body: `People with BDD often:
- Spend hours a day thinking about their appearance
- Check mirrors constantly, or avoid them completely
- Compare themselves to others or to images
- Try to hide or camouflage the perceived flaw with clothes, make-up, posture or hair
- Seek reassurance about how they look, which rarely helps for long
- Pick at skin, or groom excessively
- Avoid social events, photos, work or relationships
- Seek cosmetic treatments, often without feeling better afterwards
- In muscle dysmorphia, train compulsively or use steroids

BDD is linked to depression, social anxiety and suicidal thoughts. It is a serious condition, not vanity.`,
      },
      {
        heading: 'Why it happens',
        body: `Factors may include:
- Genetics and family history of BDD or OCD
- Differences in how the brain processes visual detail, tending to focus on small features
- Bullying or teasing about appearance
- Childhood adversity or trauma
- Perfectionism and anxiety
- Cultural and social media pressures about appearance

Checking, comparing and hiding are attempts to reduce anxiety, but they keep attention on the perceived flaw and make the worry stronger over time.`,
      },
      {
        heading: 'What treatment involves',
        body: `The recommended treatments for BDD are:
- CBT for BDD, including exposure and response prevention (ERP), which helps people gradually face situations they avoid and reduce checking, comparing and camouflaging
- Medication, usually an SSRI antidepressant, sometimes at higher doses than for depression, especially when BDD is moderate or severe

Cosmetic procedures are not recommended as a treatment for BDD. Most people with BDD who have them do not feel better, and some feel worse or focus on another feature.

Treatment from someone experienced in BDD makes a real difference.`,
      },
      {
        heading: 'Things that can help alongside treatment',
        body: `Notice the cycle. Write down when the worry starts, what you do to cope (checking, hiding, asking for reassurance), and how you feel afterwards. The "Breaking body checking" exercise in the Toolkit helps with this.

Reduce checking gradually. Set limits on mirror time, cover some mirrors, or use mirrors only for practical tasks like brushing teeth.

Cut back reassurance seeking. Asking others how you look gives short relief, but keeps the worry going. Tell people close to you that you are working on this.

Shift attention outward. In social situations, practise focusing on the conversation and surroundings, rather than on how you look.

Step away from comparison. Unfollow accounts that trigger comparison, and limit time with filters and editing apps.

Return to what matters. Gradually re-engage with activities you have been avoiding, even if the worry comes along.`,
      },
      {
        heading: 'An example',
        body: `Jordan, 23, became convinced his skin was scarred and his nose was crooked. He spent hours a day checking mirrors, wore a cap and hood outside, and stopped going to university lectures. He had been to several clinics asking about procedures. His family said they could not see any problem, which made him feel misunderstood.

His GP recognised possible BDD and referred him to a specialist service. Through CBT with ERP, he gradually reduced checking, went out without the cap, and returned to lectures. He also started an antidepressant. The worry did not vanish, but it became quieter, and he got his life back.

This is a composite example.`,
      },
      {
        heading: 'Common myths',
        body: `"It is just vanity or low self-esteem." BDD is a serious condition related to OCD, causing intense distress.

"Cosmetic surgery will fix it." For most people with BDD, cosmetic procedures do not relieve the distress.

"Reassurance will help them see they look fine." Reassurance gives only brief relief and can keep the cycle going.`,
      },
      {
        heading: 'For family and friends',
        body: `If someone you love has BDD:
- Take their distress seriously, even if you cannot see the flaw
- Avoid arguing about their appearance, or giving constant reassurance
- Gently encourage professional help
- Support them in facing avoided situations, at their pace
- Look out for signs of low mood or suicidal thoughts`,
      },
      {
        heading: 'When to look for more support',
        body: `Seek help if worries about your appearance take up a lot of time, cause distress, or stop you doing things. Your GP can refer you to a service experienced in BDD.

BDD is linked to a higher risk of suicidal thoughts. If you are having thoughts of ending your life, please use Get help now straight away.`,
      },
    ],
    tryIt: { label: 'Open Breaking body checking', to: '/tools?tool=body-checking' },
    talkPrompt: 'I cannot stop worrying about a flaw in how I look.',
    faq: [
      { q: 'What is body dysmorphic disorder?', a: 'BDD is a condition where someone is preoccupied with flaws in their appearance that others barely notice or cannot see, causing distress and affecting daily life.' },
      { q: 'How is body dysmorphia treated?', a: 'CBT with exposure and response prevention, and SSRI medication, are the recommended treatments. Cosmetic procedures are not recommended as a treatment.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2005). Obsessive-compulsive disorder and body dysmorphic disorder: treatment (CG31).',
      'Veale, D. et al. (2016). Body dysmorphic disorder in different settings: a systematic review and estimated weighted prevalence. Body Image, 18, 168 to 186.',
      'Phillips, K. A. (2017). Body Dysmorphic Disorder: Advances in Research and Clinical Practice. Oxford University Press.',
      'Harrison, A. et al. (2016). Cognitive behavioural therapy for body dysmorphic disorder: a systematic review and meta-analysis. Clinical Psychology Review, 48, 43 to 51.',
    ],
  },
  {
    id: 'supporting-someone-eating-disorder',
    category: 'body-image-and-eating',
    subtopic: 'Supporting someone',
    title: 'Supporting someone with an eating disorder',
    summary: 'When someone you love has an eating disorder, you can feel frightened, helpless and unsure what to say. Families and friends play a big part in recovery, and you deserve support too.',
    minutes: 7,
    sections: [
      {
        heading: 'Noticing the signs',
        body: `Eating disorders often develop gradually and are hidden. You might notice:
- Changes in eating, such as skipping meals, eating very little, or eating large amounts in secret
- New rules or rituals around food
- Going to the bathroom straight after meals
- Exercising excessively
- Wearing baggy clothes, or frequent body checking
- Withdrawal from friends and activities involving food
- Mood changes, irritability or anxiety, especially around meals
- Physical changes, such as tiredness, dizziness or feeling cold

Weight changes are not always visible. Someone can be very unwell at any size.`,
      },
      {
        heading: 'Starting the conversation',
        body: `Talking about it can feel daunting. It helps to:
- Choose a private, calm time, not during or just before a meal
- Start with care: "I have noticed you seem stressed around food lately, and I am worried about you"
- Focus on specific behaviours and feelings rather than weight or appearance
- Listen more than you talk
- Avoid blame, lecturing or ultimatums
- Be prepared for denial, anger or tears; this is common and does not mean you should not have spoken
- Encourage them to see a GP, and offer practical help, such as booking or going with them

You may need to have several conversations. Keep the door open.`,
      },
      {
        heading: 'What to say and what to avoid',
        body: `Helpful things:
- "I care about you and I am here."
- "This is not your fault."
- "You deserve help, whatever your size."
- "I believe you can recover."

Things to avoid:
- Comments about weight, size or appearance, even compliments
- Talking about diets, "good" and "bad" foods, or your own body worries in front of them
- Forcing them to eat, or monitoring them in a punishing way, unless guided by their treatment team
- Simplistic advice like "just eat"

The eating disorder may make them hear comments differently. Keeping conversations about feelings rather than food helps.`,
      },
      {
        heading: 'Supporting recovery',
        body: `Recovery can be long and uneven. Ways to help:
- Learn about the specific eating disorder
- Follow advice from their treatment team, especially around meals
- Keep mealtimes calm, regular and pleasant, with conversation about other things
- Separate the person from the illness: "That sounds like the eating disorder talking"
- Notice and value who they are beyond the eating disorder
- Be patient with setbacks, which are common
- Keep including them in life, plans and conversations

For young people, family-based treatment involves parents directly in supporting eating. For adults, the role of family and friends depends on the person's wishes, but support is still valuable.`,
      },
      {
        heading: 'Physical risks to watch for',
        body: `Eating disorders can cause serious physical problems. Seek urgent medical help if the person:
- Faints or collapses
- Has chest pain, palpitations or an irregular heartbeat
- Is very weak, confused or very cold
- Is vomiting blood
- Talks about ending their life

If you are worried about immediate safety, call emergency services.`,
      },
      {
        heading: 'An example',
        body: `Helen noticed her daughter, 16, had stopped eating breakfast, was exercising every evening and seemed anxious at dinner. She worried she would make things worse by saying something. She chose a quiet moment, told her daughter she loved her and was worried, and suggested seeing their GP together. Her daughter was angry and denied anything was wrong, but agreed to go.

The GP referred them to an eating disorder service, which offered family-based treatment. Helen and her partner learned how to support meals calmly and firmly. It was the hardest year of their lives, with many setbacks. Helen joined a carers support group, which helped her keep going. Her daughter is now recovering well.

This is a composite example.`,
      },
      {
        heading: 'Looking after yourself',
        body: `Supporting someone with an eating disorder is exhausting and emotional. You may feel fear, guilt, anger, grief or helplessness. These feelings are normal.

Look after yourself by:
- Talking to others, such as friends, family or support groups for carers
- Getting your own counselling if you need it
- Keeping up activities that restore you
- Sharing the caring role where possible
- Remembering that you did not cause the eating disorder, and you cannot cure it alone

Many eating disorder organisations offer helplines and groups for families and friends.`,
      },
      {
        heading: 'When to look for more support',
        body: `Encourage the person to see a GP or eating disorder service as early as possible. If they are under 18, you can seek help on their behalf.

Seek urgent medical help for fainting, chest pain, palpitations, confusion or severe weakness. If they talk about ending their life, contact emergency services or use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Eating disorder support plan', to: '/tools?tool=ed-support-plan' },
    talkPrompt: 'Someone I love may have an eating disorder and I do not know how to help.',
    faq: [
      { q: 'How do I talk to someone about an eating disorder?', a: 'Choose a calm, private time, start with care, focus on behaviours and feelings rather than weight, listen, expect denial, and encourage them to see a GP.' },
      { q: 'What should I not say to someone with an eating disorder?', a: 'Avoid comments about weight or appearance, diet talk, labelling foods good or bad, and simplistic advice like "just eat".' },
    ],
    references: [
      'Treasure, J., Smith, G. & Crane, A. (2017). Skills-based Caring for a Loved One with an Eating Disorder (2nd ed.). Routledge.',
      'Lock, J. & Le Grange, D. (2015). Treatment Manual for Anorexia Nervosa: A Family-Based Approach (2nd ed.). Guilford Press.',
      'National Institute for Health and Care Excellence (2017, updated 2020). Eating disorders: recognition and treatment (NG69).',
    ],
  },
];

export const EATING_REWRITES: Record<string, GuideRewrite> = {
  'body-image': {
    subtopic: 'Body image',
    summary: 'Body image is how you see, think and feel about your body. You do not have to love your body to live peacefully with it. Small changes in what you do and pay attention to can ease the constant critique.',
    sections: [
      {
        heading: 'What body image is',
        body: `Body image is more than how you look. It includes how you see your body, what you believe about it, how you feel about it, and how those thoughts and feelings affect what you do.

Many people experience negative body image at some point. It can show up as constant self-criticism, comparing, avoiding photos or mirrors, hiding your body, or feeling unable to do things until you look different. For some people, it becomes so strong that it affects mood, relationships and daily life.

Body image is shaped by many things: comments from family and peers, bullying, media and social media, cultural ideals, illness, disability, pregnancy, ageing and life changes. It can change over time, and it can improve.`,
      },
      {
        heading: 'Why it matters',
        body: `Negative body image is linked to low mood, anxiety, social withdrawal and, for some people, eating disorders. It can stop you doing things you value: swimming, going out, dating, wearing clothes you like, or being in photos with people you love.

Many people believe they will feel better about their body once it changes. Often, though, the worry simply moves to another feature. Working on how you relate to your body tends to bring more lasting relief.`,
      },
      {
        heading: 'Body neutrality and body respect',
        body: `You might have heard of body positivity, the idea of loving your body. For many people, that feels out of reach. Body neutrality and body respect offer alternatives:
- Body neutrality focuses less on how your body looks, and more on what it does and how you live
- Body respect means treating your body with care, whatever you think of its appearance: feeding it, resting it, moving it in ways you enjoy, and speaking about it without contempt

You do not have to feel good about your body to treat it well. Often, treating it well comes first and the feelings follow slowly.`,
      },
      {
        heading: 'Things to try',
        body: `Notice the critic. When you criticise your body, notice the words. Would you say them to a friend? Try rephrasing in a neutral way: "my stomach is soft" rather than "my stomach is disgusting".

Reduce body checking. Checking in mirrors, pinching, weighing or comparing keeps attention on your body and increases worry. Cut back gradually. The "Breaking body checking" exercise in the Toolkit can help.

Stop avoiding. Avoiding photos, mirrors, swimming or social events keeps fear going. Choose one small thing to do again.

Change your feed. Unfollow accounts that leave you feeling worse, and follow accounts showing a range of bodies, or that are not about bodies at all.

Appreciate what your body does. Notice what it lets you do: walk, hug, taste, laugh, rest.

Wear clothes that fit now. Clothes that are too tight or kept for "when I change" can trigger daily criticism.

Limit body talk. Step out of conversations about diets, weight or others' bodies when you can.`,
      },
      {
        heading: 'An example',
        body: `Ana, 35, had avoided photos for years and turned down beach holidays because she hated how she looked in swimwear. Every morning began with criticising herself in the mirror.

She started small: covering the full-length mirror in her bedroom, unfollowing fitness influencers, and writing down one thing her body let her do each day. She bought clothes that fitted. Months later, she agreed to a family photo and went swimming with her children for the first time in years. She did not suddenly love her body, but she stopped letting it decide how she lived.

This is a composite example.`,
      },
      {
        heading: 'When body image becomes something more',
        body: `Sometimes body image worries are part of a wider difficulty. Consider seeking help if:
- You spend a lot of time each day worrying about your appearance
- You check, hide or seek reassurance a great deal
- You are restricting food, bingeing, making yourself sick or exercising compulsively
- Worries about your body are stopping you working, studying or seeing people

These may be signs of an eating disorder or body dysmorphic disorder, which are treatable with specialist help.`,
      },
      {
        heading: 'Common myths',
        body: `"I will feel better when my body changes." Body image is about how we relate to our bodies, and often does not improve with appearance changes alone.

"Body image is only a problem for young women." People of all ages, genders and sizes can struggle with body image.

"You have to love your body." Neutrality and respect are valid, and often more achievable.`,
      },
      {
        heading: 'When to look for more support',
        body: `Talk to your GP or a therapist if body image is affecting your mood, eating or daily life. If you think you may have an eating disorder or body dysmorphic disorder, seek specialist help. If you feel unsafe, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Tylka, T. L. & Wood-Barcalow, N. L. (2015). What is and what is not positive body image? Body Image, 14, 118 to 129.',
      'Cash, T. F. (2008). The Body Image Workbook (2nd ed.). New Harbinger.',
    ],
  },
  'eating-and-emotions': {
    subtopic: 'Food and feelings',
    summary: 'Everyone eats for comfort sometimes. When food becomes the main way to cope with feelings, it can leave you feeling stuck. Understanding the pattern, without shame, opens up other options.',
    sections: [
      {
        heading: 'What emotional eating is',
        body: `Emotional eating means eating in response to feelings rather than physical hunger. It is extremely common. Food is comforting, it is often available, and many of us learned early on that food could soothe, reward or celebrate.

Eating for comfort sometimes is a normal part of life. It becomes a problem when it is the main way you cope with feelings, when it leaves you feeling out of control or ashamed, or when it is part of a cycle with dieting.`,
      },
      {
        heading: 'Why it happens',
        body: `Food affects the brain's reward system and can bring quick relief from stress, sadness, boredom, loneliness or tiredness. It can also be a way to fill time, avoid difficult tasks, or feel a sense of control.

Dieting and restriction make emotional eating more likely. When the body is underfed, cravings grow stronger, and stressful moments are more likely to trigger eating. Strict food rules also mean that eating a "forbidden" food can lead to feeling you have blown it, and then eating more.

Shame makes the cycle worse. Feeling bad about eating can increase stress, which can lead to more emotional eating.`,
      },
      {
        heading: 'How it can show up',
        body: `You might notice:
- Reaching for food when stressed, sad, bored or lonely, even when not hungry
- Eating quickly, or without really tasting the food
- Craving particular comfort foods
- Eating in secret, or feeling ashamed afterwards
- Cycles of strict dieting followed by eating a lot
- Using food to wind down at the end of the day

If eating often feels out of control, or you eat large amounts in a short time with distress afterwards, it may be binge eating disorder, which is worth talking to a professional about.`,
      },
      {
        heading: 'Things to try',
        body: `Eat regularly. Regular meals and snacks reduce physical hunger, which makes emotional eating harder to resist. The "Regular eating plan" exercise in the Toolkit can help.

Pause and name it. Before eating outside planned times, pause and ask: am I physically hungry? What am I feeling? What do I need?

Expand your coping options. Make a list of things that help with different feelings: calling a friend when lonely, a walk when restless, a bath when stressed, rest when tired. Try one, and see if you still want to eat.

Drop the rules. Allowing all foods, without labelling them good or bad, often reduces the urge to overeat them.

Eat with attention. When you do eat for comfort, try to sit down and enjoy it, rather than eating quickly or in secret.

Respond with kindness. If you eat emotionally, notice it without punishing yourself, and return to regular eating at your next meal.`,
      },
      {
        heading: 'An example',
        body: `Leon, 38, found himself eating biscuits and crisps every evening after stressful days at work. He would tell himself he would be "good" tomorrow, skip breakfast, then feel ravenous and stressed by evening.

He started eating breakfast and an afternoon snack, which reduced his evening hunger. When he got home, he took ten minutes to change and walk around the block before deciding whether to eat. Some evenings he still ate for comfort, and he let himself enjoy it without guilt. Over time, evening eating became less automatic, and he felt calmer.

This is a composite example.`,
      },
      {
        heading: 'Common myths',
        body: `"Emotional eating is a lack of willpower." It is a learned way of coping, often made stronger by dieting and stress.

"The answer is stricter rules." Rules and restriction often increase emotional eating.

"You should never eat for comfort." Eating for comfort sometimes is normal. The aim is to have other options too.`,
      },
      {
        heading: 'When to look for more support',
        body: `Seek help if emotional eating feels out of control, causes significant distress, or is part of a binge-restrict cycle. A GP, dietitian or therapist experienced in eating difficulties can help. If you feel very low or unsafe, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Macht, M. (2008). How emotions affect eating: a five-way model. Appetite, 50(1), 1 to 11.',
      'Polivy, J. & Herman, C. P. (1985). Dieting and binging: a causal analysis. American Psychologist, 40(2), 193 to 201.',
    ],
  },
};

/** Extra depth, inserted before each read's support section. */
const MORE: Record<string, { heading: string; body: string }[]> = {
  bulimia: [
    {
      heading: 'Telling someone',
      body: `Shame is one of the biggest barriers to getting help for bulimia. Many people keep it secret for years, fearing judgement or disgust. In reality, eating disorder professionals have heard it all before and will not be shocked.

It can help to:
- Write down what you want to say, or show someone a written note
- Start with one trusted person, a GP or a helpline
- Be honest about vomiting or laxative use, so your doctor can keep you safe
- Remember that telling someone is a sign of strength, not weakness

Recovery is much harder alone. Letting someone in often brings huge relief.`,
    },
  ],
  'binge-eating': [
    {
      heading: 'Binge eating and difficult feelings',
      body: `For many people, binges are closely linked to emotions. Food can numb painful feelings, fill emptiness or provide comfort when nothing else seems to. People who have experienced trauma, chronic stress or loneliness are more likely to binge eat.

Understanding what a binge does for you, rather than only trying to stop it, can be powerful. Ask yourself:
- What was happening before the binge?
- What was I feeling?
- What did the binge give me, even briefly: relief, comfort, escape, numbness?
- What else could meet that need, even a little?

Therapy can help with the feelings underneath, so food is not the only way to cope.`,
    },
    {
      heading: 'Physical health without dieting',
      body: `You may have been told to lose weight, or worry about your health. It is possible to look after your physical health without dieting, which tends to make binge eating worse.

Helpful steps include regular eating, moving your body in ways you enjoy, sleep, managing stress, and regular health checks. Many health professionals now take a weight-inclusive approach, focusing on behaviours and wellbeing rather than numbers on a scale. It is reasonable to ask for this.`,
    },
  ],
  arfid: [
    {
      heading: 'ARFID, autism and sensory needs',
      body: `ARFID is particularly common in autistic people, and in people with ADHD or sensory processing differences. For many, strong sensory reactions to texture, taste, smell or temperature are at the heart of it.

A neuro-affirming approach respects these sensory differences. The aim is not to make someone eat like everyone else, but to make sure they have enough nutrition and variety to stay well, and to reduce distress around eating. This might include accepting a small range of safe foods, using supplements, and adapting environments to reduce sensory overload at meals.

If you are autistic, it can help to find a dietitian or therapist experienced in autism.`,
    },
    {
      heading: 'Fear of choking or being sick',
      body: `Some people develop ARFID after choking, vomiting, or a frightening illness. Afterwards, they may avoid solid foods, certain textures, or eating altogether, because the fear feels overwhelming.

Treatment usually involves gradual exposure: starting with foods that feel slightly less safe and building up, while learning that swallowing and eating can be safe. A speech and language therapist can check swallowing if there is any physical concern. Anxiety management, such as slowing your breathing before meals, can help alongside exposure.`,
    },
  ],
  'body-dysmorphia': [
    {
      heading: 'Muscle dysmorphia',
      body: `Muscle dysmorphia is a form of BDD where someone believes they are too small or not muscular enough, even when they are well built. It is more common in men, and in gym and bodybuilding communities.

Signs include compulsive training, distress when missing workouts, rigid eating to build muscle, constant comparison, avoiding situations where the body is seen, and use of steroids or other performance-enhancing drugs. Steroids carry serious health risks, including heart problems, mood changes and dependence.

Muscle dysmorphia is treatable with the same approaches as BDD, and a GP can help with any physical health concerns.`,
    },
    {
      heading: 'Social media, filters and BDD',
      body: `Filters, editing apps and endless images of idealised faces and bodies can intensify appearance worries for anyone, and particularly for people with BDD. Some people now seek cosmetic procedures to look like their filtered selfies.

It can help to limit time on image-focused apps, avoid editing your photos, unfollow accounts that trigger comparison, and notice how you feel after scrolling. Remember that most images online are curated, edited or filtered.`,
    },
  ],
  'supporting-someone-eating-disorder': [
    {
      heading: 'When they are an adult',
      body: `Supporting an adult with an eating disorder can feel especially hard, because you cannot make decisions for them. They may refuse help, or ask you not to tell anyone.

You can still:
- Keep expressing care and concern, without nagging
- Share information about services, and offer to help them get there
- Set boundaries about behaviours that affect you
- Include them in normal life, and value them beyond the illness
- Seek urgent help if their physical health is at serious risk

If you are worried that someone's life is in danger, you can contact their GP or emergency services, even if they are an adult.`,
    },
    {
      heading: 'Siblings and children',
      body: `Eating disorders affect the whole family, including brothers, sisters and children. They may feel worried, neglected, angry or confused, and sometimes guilty about their feelings.

It helps to explain what is happening in age-appropriate words, make time for them individually, keep their routines as normal as possible, and let them know their feelings are okay. Some eating disorder organisations offer support specifically for siblings and young carers.`,
    },
  ],
};

for (const guide of CLINICAL_GUIDES_8) {
  const extra = MORE[guide.id];
  if (!extra) continue;
  const at = guide.sections.findIndex((s) => s.heading === 'When to look for more support');
  guide.sections.splice(at < 0 ? guide.sections.length : at, 0, ...extra);
}

const MORE_REWRITES: Record<string, { heading: string; body: string }[]> = {
  'body-image': [
    {
      heading: 'Body image across life',
      body: `Body image can shift at different stages of life. Puberty, pregnancy and birth, illness, disability, injury, menopause and ageing can all bring changes that are hard to adjust to. People who have experienced weight stigma, racism, or discrimination related to gender or disability may face extra pressure about how their bodies are judged.

It can help to acknowledge what has changed, allow yourself to grieve if needed, and focus on how you want to treat your body now. Talking with others who share similar experiences can reduce isolation.`,
    },
    {
      heading: 'Talking about bodies with children',
      body: `Children learn about bodies from the adults around them. To support healthy body image in children:
- Avoid commenting on their weight or shape, or comparing them with others
- Avoid criticising your own body in front of them
- Talk about what bodies can do, rather than how they look
- Avoid labelling foods as good or bad
- Encourage movement for fun rather than to change their body
- Talk about how images in media are often edited

If a child is worried about their body or eating, take it seriously and seek advice.`,
    },
  ],
  'eating-and-emotions': [
    {
      heading: 'Hunger and fullness signals',
      body: `Dieting, stress and emotional eating can make it harder to notice hunger and fullness. Some people only notice hunger when it is extreme, or stop noticing fullness at all.

Regular eating helps these signals return over time. You can also practise checking in with your body before, during and after eating: How hungry am I? How does my stomach feel? Am I satisfied? There are no right answers; the aim is simply to notice. Over time, this can help you respond to what your body needs as well as what your feelings need.`,
    },
    {
      heading: 'Emotional eating and the people around you',
      body: `Food is often part of family, culture and celebration, which can make it hard to change habits. Others may encourage you to eat, comment on what you eat, or bring diet talk into conversations.

It can help to explain to people close to you what you are working on, ask them to avoid comments about your food or body, and step out of diet conversations. Eating with others in a relaxed way can also be part of healing your relationship with food.`,
    },
  ],
};

for (const [id, rewrite] of Object.entries(EATING_REWRITES)) {
  const extra = MORE_REWRITES[id];
  if (!extra) continue;
  const at = rewrite.sections.findIndex((s) => s.heading === 'When to look for more support');
  rewrite.sections.splice(at < 0 ? rewrite.sections.length : at, 0, ...extra);
}
