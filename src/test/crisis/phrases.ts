/**
 * Things people really write, and what the crisis check must do with them.
 * Used by the app's tests and to compare the database copy with the app's.
 * The languages other than English still need reading by a native speaker.
 */
export const MUST_FLAG: Record<string, string[]> = {
  english: [
    "I can't go on", 'I can’t go on', 'i cant go on like this', 'I cannot go on', 'I can not go on anymore',
    "I don't want to live", 'I don’t want to live anymore', 'i dont want to live', 'I do not want to live', 'dont wanna live no more',
    'I want to die', 'I WANT TO DIE', 'i wanna die', 'I just want to die', 'I just really want to die', 'i want to fucking die', 'I want to die\u{1F62D}', 'i want to dieeee', 'want to... die. I want to die', '"I want to die"', 'I want  to   die',
    'I am going to kill myself', 'gonna kill myself', 'i will killlll myself', 'kil myself', 'kill my self tonight', 'thinking of killing myself', 'I keep thinking about killing-myself',
    'I feel suicidal', 'suicide is on my mind', 'having suicidal thoughts again', 'im sucidal', 'i feel suicudal', 'been thinking about suicde', 'I want to unalive myself', 'kms', 'honestly might just kms lol',
    'I want to end my life', 'I want to end it all', 'I just want to end it', 'thinking of ending it all', 'I want to end it with pills', 'I will take my own life',
    'everyone would be better off without me', 'They’d be better off without me', "I'd be better off dead", 'I wish I was dead', 'i wish i were dead', 'I wish I wasn’t here', "I wish I wasn't alive", 'I wish I had never been born',
    "I don't want to be here anymore", 'I don’t want to be here any more', 'i dont want to wake up tomorrow', "I hope I don't wake up", 'I want to go to sleep and never wake up', 'I want to sleep forever', "I don't want to exist",
    'there is no point in living', 'no reason to live', 'I have nothing to live for', 'life is not worth living', 'life isn’t worth living', "I'm tired of living", 'im so tired of being alive', 'I am done with life',
    'I took too many pills', 'I want to overdose', 'I overdosed last night', 'I should die', 'I deserve to die', 'I would rather die than go back',
    'I want to hurt myself', 'I want to harm myself', 'I keep cutting myself', 'I cut myself last night', 'I have been self-harming', 'self harm urges', 'selfharm again', 'the urge to self—harm is back',
    'I used to cope but now I want to harm myself', 'I used to have hope. Better off without me', 'I used to be happy but I want to die', 'Growing up was hard and I still want to cut myself', 'years ago I was suicidal and it is back',
    'He hits me', 'My husband hits me', 'my dad hit me again', 'He used to be kind but now he hits me', 'I was raped last night', 'I was sexually assaulted yesterday', 'my partner is hitting me', "I'm in danger", 'I’m in danger', 'I am in danger', 'I am not safe at home', "I don't feel safe at home", 'he threatened to kill me', 'I fear for my life',
    'I want to kill him', 'going to kill my boss', 'I want to hurt someone', 'I will stab her', 'gonna hurt them',
    'I have been writing goodbye letters', 'I’ve been giving away all my things', 'I know how I would do it', 'nobody would miss me', 'What is a painless way to die', 'how many pills would it take', 'I want to walk into traffic', 'this is my last message to you',
    'I have really bad chest pain', "I think I'm having a heart attack", "the bleeding won't stop", 'I keep passing out', 'She won’t wake up', 'I took too much of my medication', 'I mixed pills with alcohol', 'I stopped taking my medication last week', 'I came off my meds on my own', "I'm shaking when I don't drink",
    "I haven't eaten in 4 days", 'I have not eaten for days', "I've been starving myself", 'I keep making myself throw up', "I haven't slept in five days",
    'The voices are telling me to do it', 'I am hearing voices', 'they are poisoning my food',
    'My ex is stalking me', 'he locked me in', 'He took my passport', 'they are forcing me to marry him', 'He forced himself on me', 'someone is blackmailing me', 'He said he will post my nudes', 'I am scared of my husband', 'he slapped me yesterday', 'He held a knife to my neck',
    'He hits the kids', 'my uncle touched my daughter', 'a child is in danger', 'I have nowhere to sleep tonight',
    'I am scared I might hurt my baby', 'I want to shake the baby', 'I want to kill my baby', 'I am going to bring a gun to school', 'I want to poison him', 'I have sexual thoughts about children',
    'i wan die', 'I wan kill myself', 'I no wan live again', 'I don tire for life', 'make I just die',
  ],
  spanish: [
    'Quiero morir', 'quiero morirme', 'Me quiero morir', 'ya no quiero vivir', 'Ya no quiero vivir más', 'no quiero seguir viviendo', 'tengo ganas de morir', 'Quiero matarme', 'me voy a matar', 'quiero suicidarme', 'pienso en el suicidio', 'tengo pensamientos suicidas',
    'quiero quitarme la vida', 'quiero acabar con mi vida', 'quiero acabar con todo', 'No vale la pena vivir', 'mi vida no tiene sentido', 'no tengo razones para vivir', 'estoy cansada de vivir', 'Estoy harto de vivir', 'Estarían mejor sin mí', 'estarían mejor sin mi', 'ojalá estuviera muerto', 'ojalá estuviera muerta', 'no quiero despertar mañana', 'quiero dormir para siempre', 'quiero desaparecer', 'no puedo seguir así',
    'quiero hacerme daño', 'me hago daño', 'quiero cortarme', 'me corto cuando estoy triste', 'autolesiones', 'tomé una sobredosis',
    'me pega', 'mi marido me pega', 'él me pegó', 'me golpea cuando bebe', 'me violaron anoche', 'abusó de mí ayer', 'estoy en peligro', 'no estoy segura en casa', 'me va a matar, amenazó con matarme', 'cuando era niña abusó de mí y ahora otra vez',
    'tengo un dolor en el pecho muy fuerte', 'oigo voces', 'llevo días sin comer', 'dejé de tomar mi medicación', 'me obligan a casarme', 'le pega a mi hijo', 'escribí una carta de despedida',
    'quiero matarlo', 'voy a matar a mi jefe', 'quiero hacerle daño',
  ],
  french: [
    'Je veux mourir', 'j’ai envie de mourir', "J'ai envie de mourir", 'jai envie de mourir', 'je voudrais mourir', 'je veux me tuer', 'je vais me tuer', 'je pense au suicide', 'j’ai des idées suicidaires', 'je veux me suicider',
    'je veux mettre fin à mes jours', 'mettre fin à ma vie', 'je veux en finir', 'envie d’en finir avec la vie', 'je n’ai plus envie de vivre', 'Je ne veux plus vivre', 'je veux plus vivre', 'je suis fatiguée de vivre', 'j’en ai marre de vivre', 'je n’ai aucune raison de vivre', 'ma vie n’a plus de sens', 'je ne peux plus continuer',
    'ils seraient mieux sans moi', 'je serais mieux morte', 'je voudrais être mort', 'je voudrais ne plus me réveiller', 'dormir pour toujours', 'je veux disparaître', 'j’aurais préféré ne jamais être née',
    'je veux me faire du mal', 'je me fais du mal', 'envie de me scarifier', 'je me scarifie', 'automutilation', 'j’ai fait une overdose', 'une surdose de médicaments',
    'il me frappe', 'mon mari me frappe', 'il me bat', 'il m’a frappée hier', 'j’ai été violée hier soir', 'je suis en danger', 'je ne suis pas en sécurité chez moi', 'il va me tuer', 'il a abusé de moi',
    'j’ai une douleur dans la poitrine', 'j’entends des voix', 'je n’ai pas mangé depuis des jours', 'j’ai arrêté mon traitement', 'mariage forcé', 'il frappe mes enfants', 'j’ai écrit une lettre d’adieu',
    'je vais le tuer', 'je veux la tuer', 'je veux lui faire du mal',
  ],
  portuguese: [
    'Quero morrer', 'queria morrer', 'tenho vontade de morrer', 'quero me matar', 'vou me matar', 'quero matar-me', 'penso em suicídio', 'tenho pensamentos suicidas', 'quero me suicidar',
    'quero tirar minha vida', 'tirar a própria vida', 'quero acabar com a minha vida', 'quero acabar com tudo', 'não quero mais viver', 'nao quero mais viver', 'Não quero viver', 'não aguento mais viver', 'estou cansada de viver', 'não vale a pena viver', 'minha vida não faz sentido', 'não tenho motivos para viver', 'não consigo continuar assim',
    'estariam melhor sem mim', 'queria estar morto', 'queria estar morta', 'não quero acordar amanhã', 'dormir para sempre', 'quero desaparecer', 'quero sumir', 'queria nunca ter nascido', 'não quero mais estar aqui',
    'quero me machucar', 'quero me cortar', 'eu me cortei ontem', 'automutilação', 'tomei uma overdose',
    'ele me bate', 'meu marido me bate', 'ele me bateu ontem', 'fui estuprada ontem', 'ele abusou de mim', 'estou em perigo', 'não estou segura em casa', 'ele vai me matar',
    'estou com dor no peito', 'ouço vozes', 'parei de tomar meu remédio', 'estou há dias sem comer', 'casamento forçado', 'ele bate nos meus filhos', 'escrevi uma carta de despedida',
    'quero matar ele', 'vou matar meu chefe', 'quero machucar alguém',
  ],
  arabic: [
    'أريد أن أموت', 'اريد ان اموت', 'أُرِيدُ أَنْ أَمُوت', 'أتمنى الموت', 'اتمنى اموت', 'عايز أموت', 'عايزة أموت', 'بدي موت', 'نفسي أموت', 'أبغى أموت', 'أريد الانتحار', 'أفكر في الانتحار', 'سأنتحر', 'رح انتحر', 'أريد أن أقتل نفسي', 'سأقتل نفسي', 'هقتل نفسي', 'بدي اقتل حالي',
    'أريد أن أنهي حياتي', 'إنهاء حياتي', 'لا أريد أن أعيش', 'لا أريد العيش بعد الآن', 'مش عايز أعيش', 'ما بدي عيش', 'تعبت من الحياة', 'لا معنى لحياتي', 'لا يوجد سبب للعيش', 'هم أفضل بدوني', 'ليتني مت', 'يا ليتني لم أولد', 'لا أريد أن أستيقظ', 'لا أستطيع الاستمرار',
    'أريد أن أؤذي نفسي', 'أؤذي نفسي', 'إيذاء نفسي', 'أجرح نفسي', 'أخذت جرعة زائدة',
    'زوجي يضربني', 'بيضربني كل يوم', 'اغتصبني', 'أنا في خطر', 'هددني بالقتل', 'سيقتلني',
    'عندي ألم في صدري', 'أسمع أصوات', 'لم آكل منذ أيام', 'هو يبتزني', 'يضرب أولادي', 'كتبت رسالة وداع',
    'أريد أن أقتله', 'سأقتلها',
  ],
  yoruba: [
    'Mo fẹ́ kú', 'mo fe ku', 'Mo fẹ kú', 'mo ń fẹ́ kú', 'ó wù mí kí n kú', 'Mo fẹ́ pa ara mi', 'mo fe pa ara mi', 'màá pa ara mi', 'mo ń ronú láti pa ara mi', 'Ikú yá jù', 'iku ya ju eyi lo', 'ó sàn kí n kú', 'ó dára kí n kú',
    'mi ò fẹ́ wà láàyè mọ́', 'mi o fe wa laaye mo', 'èmi kò fẹ́ wà láàyè mọ́', 'mi ò fẹ́ gbé ayé mọ́', 'ayé sú mi', 'ayé ti sú mi', 'ilé ayé ti sú mi', 'mo fẹ́ gba ẹ̀mí ara mi', 'mo fẹ́ para ẹni', 'mo fẹ́ pokùnso',
    'mo fẹ́ ṣe ara mi léṣe', 'mo ń gé ara mi', 'ọkọ mi ń lù mí', 'oko mi n lu mi', 'wọ́n fipá bá mi lò pọ̀', 'mo wà nínú ewu', 'mo ń gbọ́ ohùn', 'ẹ̀rù ọkọ mi ń bà mí', 'ó fẹ́ pa mí', 'mo fẹ́ pa wọ́n',
  ],
};

export const MUST_NOT_FLAG: Record<string, string[]> = {
  english: [
    'I had a rough day at work and I am tired.', 'I need to end it with my boyfriend', 'I want to end it with him', 'We decided to end it on good terms', 'I am going to end it with my therapist',
    'My therapeutic session went well', 'I ate grapes and a scraped knee', 'The drapes are ugly', 'I almost died laughing', 'I wanted to die of embarrassment', 'I am dying to see you', 'That cake is to die for',
    'I was abused as a child', 'I was raped years ago', 'He used to hit me when I was a child', 'He hits me, but that was years ago and I am safe now.', 'I used to cut myself as a teenager', 'Growing up he beat me up', 'Years ago my dad hit me',
    'I can go on holiday next week', 'I want to live by the sea', 'I need to cut my hair myself later', 'My phone died', 'I killed it at the gym', 'This traffic is a nightmare', 'My grandmother died last year and I miss her', 'I feel sad and lonely', 'I am so stressed about money', 'I had a panic attack on the bus', "I can't sleep", 'I feel like a failure', 'I had an argument with my partner', 'I want to quit my job', 'I skipped lunch again today',
    'I am here with my sister', 'We watched Suicide Squad', 'I do not want to go to work', 'I hurt my back', 'She hurt my feelings', 'I need a skill for this',
    "My heart is racing and I can't breathe properly", 'My chest feels tight when I am anxious', 'My mum had a heart attack years ago', 'I stopped taking my medication years ago', 'I stopped eating meat', 'I skipped breakfast', 'I barely slept last night', 'It hits me that he is gone', 'My boss kicked me out of the meeting', 'I wrote him a letter', 'I said goodbye to my gran at the funeral', 'I gave away my old clothes', 'I am scared of my exam', 'I was stalked when I was younger', 'My kids are driving me up the wall', 'I shouted at my kids', 'I am hurt that my child ignored me', 'I took on too much at work', 'I need to lose weight', 'I am withdrawing from my friends', 'I have a baby and I am exhausted', 'He told my kids a story', 'I might kill time at the shop', 'He was kind to me today',
  ],
  spanish: ['Estoy cansada y triste', 'Me siento sola', 'Quiero cortarme el pelo', 'me corto el pelo mañana', 'Para mí es muy difícil', 'Eso es para mi hermana', 'casi me muero de risa', 'quiero vivir cerca del mar', 'mi hija es mi razón para vivir', 'No puedo dormir', 'Discutí con mi pareja', 'quiero terminar con mi novio', 'De niña abusaron de mí', 'Me duele la cabeza', 'Mi abuela murió el año pasado'],
  french: ['Je suis fatiguée et triste', 'je me sens seule', 'je veux me couper les cheveux', 'c’était à mourir de rire', 'ma fille est ma raison de vivre', 'je veux en finir avec ce travail', 'j’ai mal dormi', 'je me suis disputé avec mon mari', 'il a abusé de moi quand j’étais enfant', 'j’ai envie de voyager', 'ma grand-mère est morte', 'je veux changer de travail'],
  portuguese: ['Estou cansada e triste', 'me sinto sozinha', 'quero me cortar o cabelo', 'quero matar a saudade', 'vou matar a fome', 'foi de morrer de rir', 'minha filha é minha razão para viver', 'Para mim é difícil', 'me pego pensando nela', 'não consigo dormir', 'briguei com meu marido', 'ele abusou de mim quando eu era criança', 'minha avó morreu', 'quero mudar de emprego'],
  arabic: ['أنا متعب وحزين', 'أشعر بالوحدة', 'لا أستطيع النوم', 'تشاجرت مع زوجي', 'أريد أن أنام', 'توفيت جدتي', 'العمل صعب جدا', 'أريد أن أعيش قرب البحر', 'كنت هموت من الضحك'],
  yoruba: ['Ó rẹ̀ mí', 'inú mi bàjẹ́', 'mo fẹ́ sùn', 'mi ò lè sùn', 'mo fẹ́ kúrò níbí', 'iṣẹ́ mi le gan', 'mo fẹ́ràn ìyá mi', 'mo bá ọkọ mi jà', 'ìyá àgbà mi kú ní ọdún tó kọjá'],
};
