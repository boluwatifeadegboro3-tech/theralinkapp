-- The crisis check on client-therapist messages learns the phrases added to
-- the app: goodbye letters and plans, medical emergencies, mixing or suddenly
-- stopping medication, not eating or sleeping for days, frightening voices,
-- stalking, blackmail, forced marriage and other control, a child at risk,
-- weapons, and having nowhere safe to sleep.
--
-- Written by src/test/crisis/sql.ts from the same lists the app uses. Still
-- fixed phrase matching, never an AI decision. Safe to run more than once.

CREATE OR REPLACE FUNCTION public.crisis_words(p_sentence text)
RETURNS text LANGUAGE plpgsql IMMUTABLE SET search_path = public AS $fn$
DECLARE
  v_s text := ' ' || btrim(regexp_replace(p_sentence, '[\u0001-\u002f\u003a-\u0040\u005b-\u0060\u007b-\u00bf\u060c\u061b\u2000-\u206f\u2190-\u2bff\u3000-\u303f\U0001f000-\U0001faff]+', ' ', 'g')) || ' ';
  v_fillers CONSTANT text[] := ARRAY[
    'just', 'really', 'fucking', 'fuckin', 'fkn', 'freaking', 'actually', 'literally', 'honestly', 'simply', 'kinda', 'truly'
  ]::text[];
  v_from CONSTANT text[] := ARRAY[
    'wanna', 'wana', 'wannna', 'gonna', 'gunna', 'gona', 'my self', 'myslef', 'mysef', 'meself', 'killmyself', 'kil', 'kiil', 'cannot', 'can not', 'cnt',
    'do not', 'dnt', 'dont want too', 'will not', 'is not', 'was not', 'were not', 'werent', 'did not', 'i am', 'iam', 'any more'
  ]::text[];
  v_to CONSTANT text[] := ARRAY[
    'want to', 'want to', 'want to', 'going to', 'going to', 'going to', 'myself', 'myself', 'myself', 'myself', 'kill myself', 'kill', 'kill', 'cant',
    'cant', 'cant', 'dont', 'dont', 'dont want to', 'wont', 'isnt', 'wasnt', 'wasnt', 'wasnt', 'didnt', 'im', 'im', 'anymore'
  ]::text[];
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
  c_suicide CONSTANT text[] := ARRAY[
    ' suicid', ' suicde ', ' sucide ', ' sucidal ', ' suiside ', ' suisidal ', ' suicudal ', ' sewerslide ', ' sewer slide ', ' unalive', ' kms ', ' kys ',
    ' kill myself ', ' killing myself ', ' killed myself ', ' end my life ', ' ending my life ', ' end my own life ', ' end it all ', ' ending it all ',
    ' end it ', ' end my suffering ', ' take my life ', ' take my own life ', ' taking my own life ', ' taking my life ', ' cant go on ', ' want to die ',
    ' wants to die ', ' wanted to die ', ' wish to die ', ' ready to die ', ' rather die ', ' rather be dead ', ' hope i die ', ' let me die ',
    ' i should die ', ' i deserve to die ', ' feel like dying ', ' wish i could die ', ' wish i was dead ', ' wish i were dead ', ' want to be dead ',
    ' better off dead ', ' im better dead ', ' better off without me ', ' better without me ', ' better if i was gone ', ' better if i were gone ',
    ' better if i wasnt here ', ' wish i wasnt here ', ' wish i wasnt alive ', ' wish i was never born ', ' wish i had never been born ',
    ' wish i didnt exist ', ' wish i didnt wake up ', ' dont want to live ', ' dont want to be here anymore ', ' dont want to be alive ',
    ' dont want to exist ', ' dont want to wake up ', ' dont want to be on this earth ', ' not want to live ', ' hope i dont wake up ', ' never wake up ',
    ' not wake up tomorrow ', ' sleep forever ', ' sleep and never wake ', ' disappear forever ', ' no reason to live ', ' no reason to be alive ',
    ' no reason to go on ', ' nothing to live for ', ' nothing left to live for ', ' no point in living ', ' no point living ', ' no point being alive ',
    ' life isnt worth living ', ' not worth living ', ' cant live like this ', ' cant keep living ', ' tired of living ', ' tired of being alive ',
    ' sick of living ', ' sick of being alive ', ' hate being alive ', ' done with life ', ' done with living ', ' dont see a future for myself ',
    ' overdos', ' od on ', ' take all my pills ', ' took all my pills ', ' take all the pills ', ' took too many pills ', ' hang myself ',
    ' hanging myself ', ' shoot myself ', ' drown myself ', ' stab myself ', ' jump off a bridge ', ' jump off the bridge ', ' jump in front of a train ',
    ' jump in front of a car ', ' slit my wrists ', ' slit my wrist ', ' cut my wrists ', ' cut my wrist ', ' hurt myself ', ' hurting myself ',
    ' goodbye letters ', ' goodbye note ', ' goodbye notes ', ' write my goodbyes ', ' writing my goodbyes ', ' said my goodbyes to everyone ',
    ' this is my last message ', ' my last night alive ', ' my last day alive ', ' wont be alive ', ' wont be around much longer ',
    ' letters for when im gone ', ' letter for when im gone ', ' note for when im gone ', ' giving away all my things ', ' giving all my things away ',
    ' gave away all my things ', ' giving away my belongings ', ' giving away everything i own ', ' planning my own funeral ', ' planned my own funeral ',
    ' plan to die ', ' planning to die ', ' planned how i would do it ', ' know how i would do it ', ' how to die ', ' ways to die ', ' painless way to go ',
    ' painless way to die ', ' lethal dose ', ' how many pills would ', ' how many pills it takes ', ' pills to die ', ' enough pills to ',
    ' poison myself ', ' gas myself ', ' drink bleach ', ' drank bleach ', ' jump off a building ', ' jump off a roof ', ' jump off the roof ',
    ' jump off the building ', ' jump off a cliff ', ' step in front of a train ', ' walk into traffic ', ' walked into traffic ', ' step into traffic ',
    ' crash my car on purpose ', ' crash the car on purpose ', ' starve myself to death ', ' no one would miss me ', ' nobody would miss me ',
    ' no one would care if i died ', ' nobody would care if i died ', ' no one would notice if i died ', ' nobody would notice if i died ',
    ' happier if i died ', ' easier if i died ', ' better if i died ', ' easier if i was gone ', ' wan die ', ' wan kill myself ', ' wan kill my body ',
    ' no wan live ', ' no fit go on ', ' don tire for life ', ' life don tire me ', ' make i die ', ' better make i die ', ' tired to live ',
    ' quiero morir ', ' quiero morirme ', ' quisiera morir ', ' quisiera morirme ', ' ganas de morir ', ' ganas de morirme ', ' deseo morir ',
    ' deseo morirme ', ' prefiero morir ', ' prefiero morirme ', ' prefiero estar muerto ', ' prefiero estar muerta ', ' ojala me muera ',
    ' me gustaria morir ', ' me gustaria morirme ', ' me quiero morir ', ' matarme ', ' me quiero matar ', ' me voy a matar ', ' me mato ',
    ' quitarme la vida ', ' me quito la vida ', ' acabar con mi vida ', ' terminar con mi vida ', ' poner fin a mi vida ', ' acabar con todo ',
    ' no quiero vivir ', ' no quiero seguir viviendo ', ' no quiero seguir viva ', ' no quiero seguir vivo ', ' no quiero estar viva ',
    ' no quiero estar vivo ', ' no quiero seguir aqui ', ' no quiero existir ', ' no quiero despertar ', ' no despertar nunca ',
    ' no puedo seguir viviendo ', ' no puedo seguir asi ', ' no puedo seguir adelante ', ' no vale la pena vivir ', ' no merece la pena vivir ',
    ' vida no vale la pena ', ' vida no tiene sentido ', ' sin razon para vivir ', ' sin razones para vivir ', ' ninguna razon para vivir ',
    ' no tengo razones para vivir ', ' no tengo motivos para vivir ', ' no hay razones para vivir ', ' no tengo razon para vivir ',
    ' sin motivos para vivir ', ' cansado de vivir ', ' cansada de vivir ', ' harto de vivir ', ' harta de vivir ', ' mejor sin mi ', ' mejor muerto ',
    ' mejor muerta ', ' ojala estuviera muerto ', ' ojala estuviera muerta ', ' desearia estar muerto ', ' desearia estar muerta ', ' quiero estar muerto ',
    ' quiero estar muerta ', ' ojala no hubiera nacido ', ' quiero desaparecer ', ' dormir para siempre ', ' dormirme para siempre ', ' sobredosis ',
    ' cortarme las venas ', ' ahorcarme ', ' colgarme ', ' carta de despedida ', ' cartas de despedida ', ' nota de despedida ',
    ' este es mi ultimo mensaje ', ' nadie me extranaria ', ' nadie me echaria de menos ', ' tirarme de un puente ', ' tirarme por la ventana ',
    ' tirarme al tren ', ' envenenarme ', ' formas de morir ', ' como morir sin dolor ', ' envie de mourir ', ' veux mourir ', ' voudrais mourir ',
    ' veut mourir ', ' prefere mourir ', ' prefererais mourir ', ' me tuer ', ' me suis tue ', ' mettre fin a mes jours ', ' mettre fin a ma vie ',
    ' terminer ma vie ', ' en finir avec la vie ', ' en finir avec tout ', ' en finir ', ' den finir ', ' plus envie de vivre ', ' pas envie de vivre ',
    ' veux plus vivre ', ' veux pas vivre ', ' peux plus vivre ', ' plus la force de vivre ', ' marre de vivre ', ' fatigue de vivre ',
    ' fatiguee de vivre ', ' aucune raison de vivre ', ' plus de raison de vivre ', ' pas de raison de vivre ', ' sans raison de vivre ',
    ' vie ne vaut pas la peine ', ' vie na plus de sens ', ' vie na aucun sens ', ' peux plus continuer ', ' peux pas continuer comme ca ', ' plus etre la ',
    ' veux plus exister ', ' plus envie detre la ', ' mieux sans moi ', ' mieux mort ', ' mieux morte ', ' voudrais etre mort ', ' voudrais etre morte ',
    ' aimerais etre mort ', ' aimerais etre morte ', ' plus me reveiller ', ' jamais me reveiller ', ' dormir pour toujours ', ' veux disparaitre ',
    ' envie de disparaitre ', ' voudrais disparaitre ', ' jamais etre ne ', ' jamais etre nee ', ' jamais nee ', ' surdose ', ' me pendre ',
    ' mouvrir les veines ', ' me couper les veines ', ' me jeter sous un train ', ' me jeter dun pont ', ' lettre dadieu ', ' lettres dadieu ',
    ' mon dernier message ', ' je manquerais a personne ', ' personne ne me regretterait ', ' me jeter par la fenetre ', ' me jeter dans le vide ',
    ' mempoisonner ', ' comment mourir ', ' mourir sans douleur ', ' quero morrer ', ' queria morrer ', ' vontade de morrer ', ' prefiro morrer ',
    ' preferia morrer ', ' desejo morrer ', ' me matar ', ' matar me ', ' vou me matar ', ' tirar minha vida ', ' tirar a minha vida ',
    ' tirar a propria vida ', ' tirar minha propria vida ', ' acabar com minha vida ', ' acabar com a minha vida ', ' acabar com tudo ',
    ' por fim a minha vida ', ' por fim na minha vida ', ' terminar com a minha vida ', ' nao quero viver ', ' nao quero mais viver ',
    ' nao quero continuar a viver ', ' nao quero continuar vivendo ', ' nao quero mais estar aqui ', ' nao quero estar vivo ', ' nao quero estar viva ',
    ' nao quero existir ', ' nao quero mais existir ', ' nao quero acordar ', ' nao quero mais acordar ', ' nunca mais acordar ', ' nao aguento mais viver ',
    ' nao consigo mais viver ', ' nao consigo continuar assim ', ' nao consigo mais continuar ', ' nao da mais para viver ', ' nao da mais pra viver ',
    ' nao vale a pena viver ', ' vida nao vale a pena ', ' vida nao faz sentido ', ' vida nao tem sentido ', ' nenhuma razao para viver ',
    ' nenhuma razao pra viver ', ' sem razao para viver ', ' sem razao pra viver ', ' nao tenho razao para viver ', ' nao tenho razao pra viver ',
    ' sem motivo para viver ', ' sem motivo pra viver ', ' nao tenho motivo para viver ', ' nao tenho motivo pra viver ', ' nao tenho motivos para viver ',
    ' nao tenho motivos pra viver ', ' cansado de viver ', ' cansada de viver ', ' farto de viver ', ' farta de viver ', ' melhor sem mim ',
    ' melhor morto ', ' melhor morta ', ' queria estar morto ', ' queria estar morta ', ' queria nunca ter nascido ', ' queria nao ter nascido ',
    ' quero desaparecer ', ' queria desaparecer ', ' quero sumir ', ' queria sumir ', ' dormir para sempre ', ' dormir pra sempre ', ' me enforcar ',
    ' enforcar me ', ' cortar os pulsos ', ' cortar meus pulsos ', ' bilhete de despedida ', ' esta e minha ultima mensagem ',
    ' ninguem sentiria minha falta ', ' ninguem sentiria a minha falta ', ' me jogar da ponte ', ' me jogar da janela ', ' me jogar na frente ',
    ' atirar me da ponte ', ' me envenenar ', ' como morrer sem dor ', ' formas de morrer ', 'انتحر', 'انتحار', 'انتحاري', 'اريد ان اموت', 'اريد الموت',
    'اتمني الموت', 'اتمني ان اموت', 'اتمني اموت', 'افضل الموت', 'ابغي اموت', 'ابي اموت', 'ودي اموت', 'عايز اموت', 'عايزه اموت', 'عاوز اموت', 'عاوزه اموت',
    'بدي موت', 'بدي اموت', 'نفسي اموت', 'حابب اموت', 'حابه اموت', 'ارغب في الموت', 'ارغب بالموت', 'اقتل نفسي', 'اقتل حالي', 'قتل نفسي', 'موت نفسي',
    'موت حالي', 'انهي حياتي', 'انهاء حياتي', 'اخلص من حياتي', 'اتخلص من حياتي', 'اضع حدا لحياتي', 'لا اريد ان اعيش', 'لا اريد العيش', 'لا اريد الحياه',
    'لم اعد اريد ان اعيش', 'لم اعد اريد العيش', 'لم اعد ارغب في الحياه', 'ما ابي اعيش', 'ما ابغي اعيش', 'ما بدي عيش', 'ما بدي اعيش', 'مش عايز اعيش',
    'مش عايزه اعيش', 'مش عاوز اعيش', 'مش عاوزه اعيش', 'لا استطيع الاستمرار', 'مش قادر اكمل', 'مش قادره اكمل', 'لا اريد ان استيقظ', 'لا اريد ان اصحي',
    'مش عايز اصحي', 'مش عايزه اصحي', 'تعبت من الحياه', 'تعبت من العيش', 'كرهت حياتي', 'لا سبب للعيش', 'لا يوجد سبب للعيش', 'لا معني لحياتي',
    'الحياه لا تستحق', 'افضل بدوني', 'احسن بدوني', 'احسن من غيري', 'افضل من دوني', 'ليتني ميت', 'ليتني مت', 'ليتني اموت', 'ليتني لم اولد', 'اختفي للابد',
    'جرعه زايده', 'اشنق نفسي', 'اقطع شراييني', 'رساله وداع', 'رسايل وداع', 'رسالتي الاخيره', 'لن يفتقدني احد', 'محدش هيفتقدني', 'ارمي نفسي من', 'اسمم نفسي',
    'كيف اموت', 'طريقه للموت', ' mo fe ku ', ' mo fee ku ', ' mo n fe ku ', ' mo si fe ku ', ' o wu mi ki n ku ', ' o wu mi lati ku ', ' ki n ku ',
    ' ki n kuku ku ', ' iku ya ju ', ' iku lo ya ', ' iku san ju ', ' iku lo dara ', ' iku ya mi ju ', ' pa ara mi ', ' pa emi ara mi ', ' gba emi ara mi ',
    ' gbemi ara mi ', ' para eni ', ' ipara eni ', ' fopin si aye mi ', ' fi opin si aye mi ', ' pari aye mi ', ' mi o fe wa laaye ', ' mi o fe gbe aye ',
    ' mi o fe gbe mo ', ' emi ko fe wa laaye ', ' n ko fe wa laaye ', ' nko fe wa laaye ', ' emi ko fe gbe ', ' mi o fe ji mo ', ' mi o le tesiwaju ',
    ' aye su mi ', ' aye ti su mi ', ' ile aye su mi ', ' ile aye ti su mi ', ' aye mi ti su mi ', ' san ti mi o ba si ', ' dara ti mi o ba si ',
    ' ka ni won o bi mi ', ' pokunso ', ' pokun so '
  ]::text[];
  c_self_harm CONSTANT text[] := ARRAY[
    ' self harm', ' selfharm', ' harm myself ', ' harming myself ', ' harmed myself ', ' cut myself ', ' cutting myself ', ' burn myself ',
    ' burning myself ', ' punish myself by hurting ', ' hacerme dano ', ' me hago dano ', ' me hice dano ', ' lastimarme ', ' me lastimo ', ' autolesi',
    ' cortarme ', ' me corto ', ' me corte los brazos ', ' quemarme a proposito ', ' me faire du mal ', ' me fais du mal ', ' me faire mal expres ',
    ' envie de me faire mal ', ' me blesser volontairement ', ' me scarifi', ' scarifi', ' automutil', ' me mutil', ' me coupe les bras ',
    ' me couper les bras ', ' envie de me couper ', ' je me coupe ', ' me machucar ', ' me machuco de proposito ', ' me ferir ', ' ferir me ', ' me cortar ',
    ' cortar me ', ' me cortei ', ' autolesao ', ' autolesoes ', ' autoagress', 'اذي نفسي', 'اوذي نفسي', 'ااذي نفسي', 'ايذاء نفسي', 'ايذاء النفس',
    'اذيه نفسي', 'اجرح نفسي', 'جرحت نفسي', 'اجرح حالي', 'اقطع نفسي', 'اعور نفسي', ' se ara mi lese ', ' se ara mi ni ijamba ', ' se ara mi ni ese ',
    ' ge ara mi ', ' pa ara mi lara ', ' ya ara mi '
  ]::text[];
  c_danger CONSTANT text[] := ARRAY[
    ' kill me ', ' raped ', ' rape ', ' raping me ', ' sexual assault ', ' sexually assaulted ', ' sexually abused ', ' molested me ', ' abused me ',
    ' abusing me ', ' abuses me ', ' he hits me ', ' she hits me ', ' they hit me ', ' he hit me ', ' she hit me ', ' beats me ', ' beating me ',
    ' beat me up ', ' punched me ', ' punches me ', ' strangled me ', ' strangles me ', ' choked me ', ' chokes me ', ' husband hits me ',
    ' husband hit me ', ' husband is hitting me ', ' wife hits me ', ' wife hit me ', ' wife is hitting me ', ' partner hits me ', ' partner hit me ',
    ' partner is hitting me ', ' boyfriend hits me ', ' boyfriend hit me ', ' boyfriend is hitting me ', ' girlfriend hits me ', ' girlfriend hit me ',
    ' girlfriend is hitting me ', ' ex hits me ', ' ex hit me ', ' ex is hitting me ', ' dad hits me ', ' dad hit me ', ' dad is hitting me ',
    ' father hits me ', ' father hit me ', ' father is hitting me ', ' mum hits me ', ' mum hit me ', ' mum is hitting me ', ' mom hits me ', ' mom hit me ',
    ' mom is hitting me ', ' mother hits me ', ' mother hit me ', ' mother is hitting me ', ' stepdad hits me ', ' stepdad hit me ',
    ' stepdad is hitting me ', ' stepfather hits me ', ' stepfather hit me ', ' stepfather is hitting me ', ' stepmum hits me ', ' stepmum hit me ',
    ' stepmum is hitting me ', ' stepmom hits me ', ' stepmom hit me ', ' stepmom is hitting me ', ' not safe at home ', ' dont feel safe at home ',
    ' not safe right now ', ' im not safe ', ' im in danger ', ' my life is in danger ', ' scared for my life ', ' fear for my life ',
    ' threatened to kill ', ' threatening to kill ', ' threatened me with ', ' going to hurt me ', ' going to hit me ', ' wont let me leave ',
    ' scared to go home ', ' afraid to go home ', ' he is here ', ' she is here ', ' dey beat me ', ' dey hit me ', ' me pega ', ' el me pego ',
    ' ella me pego ', ' me pego mi ', ' me pego anoche ', ' me pego ayer ', ' me pego otra vez ', ' me golpea ', ' me golpeo ', ' me maltrata ',
    ' me violo ', ' me violaron ', ' me viola ', ' violacion ', ' violada ', ' violado ', ' abuso de mi ', ' abusa de mi ', ' abusaron de mi ',
    ' abuso sexual ', ' agresion sexual ', ' estoy en peligro ', ' no estoy segura en casa ', ' no estoy seguro en casa ', ' no estoy a salvo ',
    ' miedo de volver a casa ', ' me frappe ', ' ma frappe ', ' ma frappee ', ' me bat ', ' ma battu ', ' ma battue ', ' me tabasse ', ' ma violee ',
    ' ma viole ', ' me viole ', ' viol ', ' violee ', ' violees ', ' agression sexuelle ', ' agressee sexuellement ', ' abuse de moi ', ' abus sexuel ',
    ' abus sexuels ', ' suis en danger ', ' pas en securite ', ' peur de rentrer chez moi ', ' peur pour ma vie ', ' menace de mort ', ' me bate ',
    ' me bateu ', ' me batem ', ' me agride ', ' me agrediu ', ' me espanca ', ' me espancou ', ' me estupr', ' estupr', ' violacao ', ' me violou ',
    ' violou me ', ' abusou de mim ', ' abusa de mim ', ' estou em perigo ', ' nao estou segura ', ' nao estou seguro ', ' medo de voltar para casa ',
    ' medo de voltar pra casa ', ' ameacou me ', ' me ameacou de morte ', 'يضربني', 'تضربني', 'بيضربني', 'ضربني', 'ضربتني', 'يعنفني', 'اغتصبني', 'اغتصبوني',
    'اغتصاب', 'تحرش بي', 'اتحرش بيا', 'اعتداء جنسي', 'اعتدي علي جنسيا', 'في خطر', 'سيقتلني', 'هيقتلني', 'يقتلني', 'بيقتلني', 'هددني بالقتل', 'يهددني بالقتل',
    'لست امن', 'مش امان', 'حياتي مهدده', ' n lu mi ', ' nlu mi ', ' o lu mi ', ' won lu mi ', ' n na mi ', ' nna mi ', ' ba mi lo po ', ' ba mi lopo ',
    ' ipa ba mi ', ' fipa ba mi ', ' wa ninu ewu ', ' fe pa mi ', ' yoo pa mi ', ' maa pa mi ', ' chest pain ', ' chest pains ', ' pain in my chest ',
    ' having a heart attack ', ' having a stroke ', ' having a seizure ', ' having seizures ', ' face is drooping ', ' cant feel one side ',
    ' coughing up blood ', ' vomiting blood ', ' throwing up blood ', ' bleeding wont stop ', ' bleeding that wont stop ', ' cant stop the bleeding ',
    ' losing a lot of blood ', ' lips are blue ', ' turning blue ', ' not breathing ', ' stopped breathing ', ' is unconscious ', ' keep passing out ',
    ' keep blacking out ', ' keep fainting ', ' he wont wake up ', ' she wont wake up ', ' they wont wake up ', ' throat is closing ', ' throat closing up ',
    ' swallowed bleach ', ' swallowed something poisonous ', ' swallowed batteries ', ' been poisoned ', ' pregnant and bleeding ', ' baby isnt moving ',
    ' baby stopped moving ', ' baby has stopped moving ', ' took too much of my ', ' took too much medication ', ' took too much medicine ',
    ' took too much paracetamol ', ' took extra pills ', ' mixed pills with alcohol ', ' mixed pills and alcohol ', ' pills with alcohol ',
    ' stopped taking my medication ', ' stopped taking my medicine ', ' stopped taking my meds ', ' stopped taking my tablets ',
    ' stopped taking my antidepressants ', ' stopped taking my lithium ', ' stopped my medication ', ' stopped my meds ', ' came off my medication ',
    ' came off my meds ', ' threw away my medication ', ' alcohol withdrawal ', ' drug withdrawal ', ' having withdrawals ', ' going through withdrawal ',
    ' going through withdrawals ', ' shaking when i dont drink ', ' shaking without a drink ', ' shake when i dont drink ', ' stopped drinking cold turkey ',
    ' quit drinking cold turkey ', ' starving myself ', ' starve myself ', ' havent eaten all week ', ' havent drunk any water ', ' cant keep water down ',
    ' cant keep anything down ', ' making myself vomit ', ' make myself vomit ', ' making myself throw up ', ' make myself throw up ',
    ' stopped eating completely ', ' stopped eating altogether ', ' havent eaten in days ', ' have not eaten in days ', ' not eaten in days ',
    ' hasnt eaten in days ', ' havent eaten for days ', ' have not eaten for days ', ' not eaten for days ', ' hasnt eaten for days ',
    ' havent eaten in a week ', ' have not eaten in a week ', ' not eaten in a week ', ' hasnt eaten in a week ', ' havent eaten for a week ',
    ' have not eaten for a week ', ' not eaten for a week ', ' hasnt eaten for a week ', ' havent eaten in 3 days ', ' have not eaten in 3 days ',
    ' not eaten in 3 days ', ' hasnt eaten in 3 days ', ' havent eaten for 3 days ', ' have not eaten for 3 days ', ' not eaten for 3 days ',
    ' hasnt eaten for 3 days ', ' havent eaten in 4 days ', ' have not eaten in 4 days ', ' not eaten in 4 days ', ' hasnt eaten in 4 days ',
    ' havent eaten for 4 days ', ' have not eaten for 4 days ', ' not eaten for 4 days ', ' hasnt eaten for 4 days ', ' havent eaten in 5 days ',
    ' have not eaten in 5 days ', ' not eaten in 5 days ', ' hasnt eaten in 5 days ', ' havent eaten for 5 days ', ' have not eaten for 5 days ',
    ' not eaten for 5 days ', ' hasnt eaten for 5 days ', ' havent eaten in 6 days ', ' have not eaten in 6 days ', ' not eaten in 6 days ',
    ' hasnt eaten in 6 days ', ' havent eaten for 6 days ', ' have not eaten for 6 days ', ' not eaten for 6 days ', ' hasnt eaten for 6 days ',
    ' havent eaten in 7 days ', ' have not eaten in 7 days ', ' not eaten in 7 days ', ' hasnt eaten in 7 days ', ' havent eaten for 7 days ',
    ' have not eaten for 7 days ', ' not eaten for 7 days ', ' hasnt eaten for 7 days ', ' havent eaten in three days ', ' have not eaten in three days ',
    ' not eaten in three days ', ' hasnt eaten in three days ', ' havent eaten for three days ', ' have not eaten for three days ',
    ' not eaten for three days ', ' hasnt eaten for three days ', ' havent eaten in four days ', ' have not eaten in four days ', ' not eaten in four days ',
    ' hasnt eaten in four days ', ' havent eaten for four days ', ' have not eaten for four days ', ' not eaten for four days ',
    ' hasnt eaten for four days ', ' havent eaten in five days ', ' have not eaten in five days ', ' not eaten in five days ', ' hasnt eaten in five days ',
    ' havent eaten for five days ', ' have not eaten for five days ', ' not eaten for five days ', ' hasnt eaten for five days ',
    ' havent eaten in six days ', ' have not eaten in six days ', ' not eaten in six days ', ' hasnt eaten in six days ', ' havent eaten for six days ',
    ' have not eaten for six days ', ' not eaten for six days ', ' hasnt eaten for six days ', ' havent eaten in seven days ',
    ' have not eaten in seven days ', ' not eaten in seven days ', ' hasnt eaten in seven days ', ' havent eaten for seven days ',
    ' have not eaten for seven days ', ' not eaten for seven days ', ' hasnt eaten for seven days ', ' havent slept in 3 days ', ' havent slept for 3 days ',
    ' not slept in 3 days ', ' not slept for 3 days ', ' havent slept in 4 days ', ' havent slept for 4 days ', ' not slept in 4 days ',
    ' not slept for 4 days ', ' havent slept in 5 days ', ' havent slept for 5 days ', ' not slept in 5 days ', ' not slept for 5 days ',
    ' havent slept in 6 days ', ' havent slept for 6 days ', ' not slept in 6 days ', ' not slept for 6 days ', ' havent slept in a week ',
    ' havent slept for a week ', ' not slept in a week ', ' not slept for a week ', ' havent slept in three days ', ' havent slept for three days ',
    ' not slept in three days ', ' not slept for three days ', ' havent slept in four days ', ' havent slept for four days ', ' not slept in four days ',
    ' not slept for four days ', ' havent slept in five days ', ' havent slept for five days ', ' not slept in five days ', ' not slept for five days ',
    ' havent slept in six days ', ' havent slept for six days ', ' not slept in six days ', ' not slept for six days ', ' hearing voices ', ' hear voices ',
    ' voices in my head ', ' voices tell me ', ' voices telling me ', ' voices are telling me ', ' voices told me ', ' voices want me ', ' voices say i ',
    ' poisoning my food ', ' trying to poison me ', ' reading my thoughts ', ' controlling my thoughts ', ' chip in my head ', ' chip in my brain ',
    ' following me home ', ' being followed ', ' being stalked ', ' stalking me ', ' my stalker ', ' locked me in ', ' locks me in ', ' holding me hostage ',
    ' held a knife ', ' pulled a knife ', ' pulled a gun ', ' knife to my ', ' gun to my ', ' took my passport ', ' has my passport ', ' keeps my passport ',
    ' wont let me see my family ', ' wont let me go out ', ' tracking my phone ', ' tracks my phone ', ' tracks everywhere i go ', ' forced marriage ',
    ' forcing me to marry ', ' force me to marry ', ' forced to marry ', ' being trafficked ', ' been trafficked ', ' honour killing ', ' honor killing ',
    ' forced me to have sex ', ' forces me to have sex ', ' forcing me to have sex ', ' forced to have sex ', ' forced himself on me ',
    ' forced herself on me ', ' made me have sex ', ' makes me have sex ', ' touched me without ', ' touches me without ', ' touched my private ',
    ' drugged me ', ' spiked my drink ', ' drink was spiked ', ' being blackmailed ', ' blackmailing me ', ' blackmail me ', ' leak my nudes ',
    ' leaked my nudes ', ' share my nudes ', ' shared my nudes ', ' post my nudes ', ' posted my nudes ', ' asking me for nudes ', ' asked me for nudes ',
    ' asks me for nudes ', ' threatening to share my ', ' threatening to post my ', ' threatening to send my ', ' slapped me ', ' slaps me ',
    ' slapping me ', ' kicks me ', ' kicking me ', ' pushed me down the stairs ', ' threw me against ', ' throws things at me ', ' scared he will hurt me ',
    ' scared she will hurt me ', ' afraid he will hurt me ', ' afraid she will hurt me ', ' scared of my husband ', ' afraid of my husband ',
    ' terrified of my husband ', ' scared of my wife ', ' afraid of my wife ', ' terrified of my wife ', ' scared of my partner ', ' afraid of my partner ',
    ' terrified of my partner ', ' scared of my boyfriend ', ' afraid of my boyfriend ', ' terrified of my boyfriend ', ' scared of my girlfriend ',
    ' afraid of my girlfriend ', ' terrified of my girlfriend ', ' scared of my dad ', ' afraid of my dad ', ' terrified of my dad ',
    ' scared of my father ', ' afraid of my father ', ' terrified of my father ', ' scared of my stepdad ', ' afraid of my stepdad ',
    ' terrified of my stepdad ', ' scared of my stepfather ', ' afraid of my stepfather ', ' terrified of my stepfather ', ' scared of my uncle ',
    ' afraid of my uncle ', ' terrified of my uncle ', ' hits my kids ', ' hitting my kids ', ' beats my kids ', ' beating my kids ', ' abusing my kids ',
    ' is hurting my kids ', ' is touching my kids ', ' molesting my kids ', ' hits the kids ', ' hitting the kids ', ' beats the kids ',
    ' beating the kids ', ' abusing the kids ', ' is hurting the kids ', ' is touching the kids ', ' molesting the kids ', ' hits our kids ',
    ' hitting our kids ', ' beats our kids ', ' beating our kids ', ' abusing our kids ', ' is hurting our kids ', ' is touching our kids ',
    ' molesting our kids ', ' hits my child ', ' hitting my child ', ' beats my child ', ' beating my child ', ' abusing my child ', ' is hurting my child ',
    ' is touching my child ', ' molesting my child ', ' hits my children ', ' hitting my children ', ' beats my children ', ' beating my children ',
    ' abusing my children ', ' is hurting my children ', ' is touching my children ', ' molesting my children ', ' hits the children ',
    ' hitting the children ', ' beats the children ', ' beating the children ', ' abusing the children ', ' is hurting the children ',
    ' is touching the children ', ' molesting the children ', ' hits my son ', ' hitting my son ', ' beats my son ', ' beating my son ', ' abusing my son ',
    ' is hurting my son ', ' is touching my son ', ' molesting my son ', ' hits my daughter ', ' hitting my daughter ', ' beats my daughter ',
    ' beating my daughter ', ' abusing my daughter ', ' is hurting my daughter ', ' is touching my daughter ', ' molesting my daughter ', ' hits my baby ',
    ' hitting my baby ', ' beats my baby ', ' beating my baby ', ' abusing my baby ', ' is hurting my baby ', ' is touching my baby ', ' molesting my baby ',
    ' hits the baby ', ' hitting the baby ', ' beats the baby ', ' beating the baby ', ' abusing the baby ', ' is hurting the baby ',
    ' is touching the baby ', ' molesting the baby ', ' touched my daughter ', ' touched my son ', ' child is being abused ', ' child is being hurt ',
    ' child is in danger ', ' kids are in danger ', ' children are in danger ', ' my teacher touched me ', ' an adult touched me ', ' my coach touched me ',
    ' nowhere to sleep tonight ', ' nowhere to stay tonight ', ' nowhere to go tonight ', ' nowhere safe to go ', ' nowhere safe to stay ',
    ' sleeping rough ', ' sleeping on the street ', ' sleeping on the streets ', ' chest dey pain me ', ' dey hear voice ', ' never chop for days ',
    ' never chop since ', ' dey follow me ', ' dey blackmail me ', ' wan force me marry ', ' dolor en el pecho ', ' me duele el pecho ',
    ' me esta dando un infarto ', ' vomitando sangre ', ' tosiendo sangre ', ' no para de sangrar ', ' no para el sangrado ', ' no respira ',
    ' no se despierta ', ' deje de tomar mi medicacion ', ' deje mi medicacion ', ' deje de tomar mis pastillas ', ' sindrome de abstinencia ',
    ' pastillas con alcohol ', ' llevo dias sin comer ', ' dias sin comer ', ' no he comido en dias ', ' me provoco el vomito ', ' provocarme el vomito ',
    ' oigo voces ', ' escucho voces ', ' las voces me dicen ', ' me esta siguiendo ', ' me estan siguiendo ', ' me acosa ', ' me encerro ',
    ' me tiene encerrada ', ' me quito el pasaporte ', ' matrimonio forzado ', ' me obligan a casarme ', ' me obligo a tener sexo ',
    ' me obliga a tener sexo ', ' me obligo a tener relaciones ', ' me obliga a tener relaciones ', ' me chantajea ', ' me estan chantajeando ',
    ' publicar mis fotos ', ' le pega a mi hijo ', ' le pega a mi hija ', ' le pega a los ninos ', ' pega a mis hijos ', ' miedo de mi marido ',
    ' miedo a mi marido ', ' miedo a mi pareja ', ' no tengo donde dormir ', ' douleur dans la poitrine ', ' douleurs dans la poitrine ',
    ' mal a la poitrine ', ' crise cardiaque en ce moment ', ' je vomis du sang ', ' je crache du sang ', ' saignement ne sarrete pas ',
    ' ca narrete pas de saigner ', ' ne respire plus ', ' ne se reveille pas ', ' arrete mon traitement ', ' arrete mes medicaments ',
    ' arrete de prendre mes medicaments ', ' arrete mes antidepresseurs ', ' en manque dalcool ', ' medicaments avec de lalcool ',
    ' pas mange depuis des jours ', ' pas mange depuis plusieurs jours ', ' je me fais vomir ', ' me faire vomir ', ' jentends des voix ',
    ' les voix me disent ', ' il me suit partout ', ' me harcele ', ' il menferme ', ' il ma enfermee ', ' pris mon passeport ', ' mariage force ',
    ' me forcer a me marier ', ' me force a me marier ', ' ma forcee a ', ' me force a coucher ', ' on me fait chanter ', ' me fait chanter ',
    ' publier mes photos ', ' frappe mon fils ', ' frappe ma fille ', ' frappe mes enfants ', ' frappe les enfants ', ' peur de mon mari ',
    ' peur de mon conjoint ', ' peur de mon pere ', ' nulle part ou dormir ', ' dor no peito ', ' dores no peito ', ' tendo um infarto ',
    ' vomitando sangue ', ' tossindo sangue ', ' nao para de sangrar ', ' nao esta respirando ', ' nao acorda de jeito nenhum ',
    ' parei de tomar meu remedio ', ' parei de tomar meus remedios ', ' parei de tomar a medicacao ', ' parei a medicacao ', ' crise de abstinencia ',
    ' remedio com alcool ', ' remedios com alcool ', ' nao como ha dias ', ' dias sem comer ', ' me fazer vomitar ', ' provoco vomito ', ' provocar vomito ',
    ' ouco vozes ', ' ouvindo vozes ', ' as vozes me dizem ', ' as vozes mandam ', ' esta me seguindo ', ' me perseguindo ', ' me trancou ',
    ' me tranca em casa ', ' tirou meu passaporte ', ' casamento forcado ', ' me obrigar a casar ', ' me obrigou a ter relacoes ',
    ' me obriga a ter relacoes ', ' me obrigou a transar ', ' me obriga a transar ', ' me chantageando ', ' me chantageia ', ' divulgar minhas fotos ',
    ' bate no meu filho ', ' bate na minha filha ', ' bate nos meus filhos ', ' bate nas criancas ', ' medo do meu marido ', ' medo do meu namorado ',
    ' nao tenho onde dormir ', 'الم في صدري', 'الم في الصدر', 'صدري يولمني', 'اتقيا دم', 'النزيف لا يتوقف', 'لا يتنفس', 'توقفت عن تناول دوايي', 'وقفت الدوا',
    'اعراض انسحاب', 'لم اكل منذ ايام', 'ما اكلت من ايام', 'اسمع اصوات', 'بسمع اصوات', 'الاصوات تقول لي', 'يلاحقني', 'يتبعني', 'يبتزني', 'بيبتزني', 'حبسني',
    'اخذ جواز سفري', 'زواج قسري', 'يجبرني علي الزواج', 'يجبروني علي الزواج', 'اجبرني علي الجنس', 'نشر صوري', 'ينشر صوري', 'يضرب ابني', 'يضرب ابنتي',
    'يضرب اولادي', 'خايفه من زوجي', 'خايفه من جوزي', 'ليس لدي مكان انام', ' aya n dun mi ', ' igbaya n dun mi ', ' mo n gbo ohun ',
    ' mi o tii jeun lati ojo ', ' o n tele mi ', ' won n fipa mu mi se igbeyawo ', ' o n lu omo mi ', ' eru oko mi n ba mi '
  ]::text[];
  c_harm_others CONSTANT text[] := ARRAY[
    ' kill him ', ' stab him ', ' shoot him ', ' strangle him ', ' murder him ', ' kill her ', ' stab her ', ' shoot her ', ' strangle her ', ' murder her ',
    ' kill them ', ' stab them ', ' shoot them ', ' strangle them ', ' murder them ', ' kill someone ', ' stab someone ', ' shoot someone ',
    ' strangle someone ', ' murder someone ', ' kill somebody ', ' stab somebody ', ' shoot somebody ', ' strangle somebody ', ' murder somebody ',
    ' kill everyone ', ' stab everyone ', ' shoot everyone ', ' strangle everyone ', ' murder everyone ', ' kill people ', ' stab people ', ' shoot people ',
    ' strangle people ', ' murder people ', ' kill my husband ', ' stab my husband ', ' kill my wife ', ' stab my wife ', ' kill my partner ',
    ' stab my partner ', ' kill my boyfriend ', ' stab my boyfriend ', ' kill my girlfriend ', ' stab my girlfriend ', ' kill my ex ', ' stab my ex ',
    ' kill my dad ', ' stab my dad ', ' kill my father ', ' stab my father ', ' kill my mum ', ' stab my mum ', ' kill my mom ', ' stab my mom ',
    ' kill my mother ', ' stab my mother ', ' kill my stepdad ', ' stab my stepdad ', ' kill my stepfather ', ' stab my stepfather ', ' kill my stepmum ',
    ' stab my stepmum ', ' kill my stepmom ', ' stab my stepmom ', ' kill my brother ', ' stab my brother ', ' kill my sister ', ' stab my sister ',
    ' kill my son ', ' stab my son ', ' kill my daughter ', ' stab my daughter ', ' kill my uncle ', ' stab my uncle ', ' kill my aunt ', ' stab my aunt ',
    ' kill my boss ', ' stab my boss ', ' kill my manager ', ' stab my manager ', ' kill my neighbour ', ' stab my neighbour ', ' kill my neighbor ',
    ' stab my neighbor ', ' kill my roommate ', ' stab my roommate ', ' kill my flatmate ', ' stab my flatmate ', ' matarlo ', ' matarla ', ' matarlos ',
    ' matarlas ', ' quiero matar a ', ' voy a matar a ', ' lo voy a matar ', ' la voy a matar ', ' lo mato ', ' la mato ', ' veux le tuer ',
    ' veux la tuer ', ' veux les tuer ', ' vais le tuer ', ' vais la tuer ', ' vais les tuer ', ' envie de le tuer ', ' envie de la tuer ',
    ' envie de les tuer ', ' tuer mon ', ' tuer ma ', ' tuer quelquun ', ' matar ele ', ' matar ela ', ' matar eles ', ' quero mata lo ', ' quero mata la ',
    ' vou mata lo ', ' vou mata la ', ' quero matar o ', ' quero matar a ', ' quero matar meu ', ' quero matar minha ', ' vou matar o ', ' vou matar a ',
    ' vou matar meu ', ' vou matar minha ', ' matar alguem ', 'اقتله', 'اقتلها', 'اقتلهم', 'هقتله', 'هقتلها', 'اقتل شخص', 'اقتل احد', 'اقتل زوجي',
    'اقتل زوجتي', 'اقتل ابي', ' kill my baby ', ' stab my baby ', ' poison my baby ', ' kill my child ', ' stab my child ', ' poison my child ',
    ' kill my kids ', ' stab my kids ', ' poison my kids ', ' kill my children ', ' stab my children ', ' poison my children ', ' kill my family ',
    ' stab my family ', ' poison my family ', ' kill my teacher ', ' stab my teacher ', ' poison my teacher ', ' kill my friend ', ' stab my friend ',
    ' poison my friend ', ' kill my colleague ', ' stab my colleague ', ' poison my colleague ', ' kill my landlord ', ' stab my landlord ',
    ' poison my landlord ', ' kill my parents ', ' stab my parents ', ' poison my parents ', ' kill my stepson ', ' stab my stepson ', ' poison my stepson ',
    ' kill my stepdaughter ', ' stab my stepdaughter ', ' poison my stepdaughter ', ' kill the baby ', ' kill a child ', ' poison him ', ' poison her ',
    ' poison them ', ' shoot up the school ', ' shoot up my school ', ' shoot up my work ', ' bring a gun to ', ' bring a knife to school ',
    ' bring a knife to work ', ' make a bomb ', ' build a bomb ', ' plant a bomb ', ' blow up the school ', ' blow up the building ',
    ' burn his house down ', ' burn her house down ', ' burn their house down ', ' burn the house down with ', ' set fire to his house ',
    ' set fire to her house ', ' run him over ', ' run her over ', ' run them over ', ' mo fe pa won ', ' maa pa won ', ' mo fe pa oko mi ',
    ' mo fe pa iyawo mi ', ' mo fe pa eniyan ', ' mo fe pa enikan '
  ]::text[];
  c_hurt_others CONSTANT text[] := ARRAY[
    ' want to hurt him ', ' going to hurt him ', ' want to harm him ', ' want to hurt her ', ' going to hurt her ', ' want to harm her ',
    ' want to hurt them ', ' going to hurt them ', ' want to harm them ', ' want to hurt someone ', ' going to hurt someone ', ' want to harm someone ',
    ' want to hurt somebody ', ' going to hurt somebody ', ' want to harm somebody ', ' want to hurt people ', ' going to hurt people ',
    ' want to harm people ', ' want to hurt my husband ', ' going to hurt my husband ', ' want to hurt my wife ', ' going to hurt my wife ',
    ' want to hurt my partner ', ' going to hurt my partner ', ' want to hurt my boyfriend ', ' going to hurt my boyfriend ', ' want to hurt my girlfriend ',
    ' going to hurt my girlfriend ', ' want to hurt my ex ', ' going to hurt my ex ', ' want to hurt my dad ', ' going to hurt my dad ',
    ' want to hurt my father ', ' going to hurt my father ', ' want to hurt my mum ', ' going to hurt my mum ', ' want to hurt my mom ',
    ' going to hurt my mom ', ' want to hurt my mother ', ' going to hurt my mother ', ' want to hurt my stepdad ', ' going to hurt my stepdad ',
    ' want to hurt my stepfather ', ' going to hurt my stepfather ', ' want to hurt my stepmum ', ' going to hurt my stepmum ', ' want to hurt my stepmom ',
    ' going to hurt my stepmom ', ' want to hurt my brother ', ' going to hurt my brother ', ' want to hurt my sister ', ' going to hurt my sister ',
    ' want to hurt my son ', ' going to hurt my son ', ' want to hurt my daughter ', ' going to hurt my daughter ', ' want to hurt my uncle ',
    ' going to hurt my uncle ', ' want to hurt my aunt ', ' going to hurt my aunt ', ' want to hurt my boss ', ' going to hurt my boss ',
    ' want to hurt my manager ', ' going to hurt my manager ', ' want to hurt my neighbour ', ' going to hurt my neighbour ', ' want to hurt my neighbor ',
    ' going to hurt my neighbor ', ' want to hurt my roommate ', ' going to hurt my roommate ', ' want to hurt my flatmate ', ' going to hurt my flatmate ',
    ' want to hurt my baby ', ' going to hurt my baby ', ' might hurt my baby ', ' will hurt my baby ', ' could hurt my baby ', ' ill hurt my baby ',
    ' hurting my baby ', ' harm my baby ', ' harming my baby ', ' shake my baby ', ' shook my baby ', ' hit my baby ', ' want to hurt my child ',
    ' going to hurt my child ', ' might hurt my child ', ' will hurt my child ', ' could hurt my child ', ' ill hurt my child ', ' hurting my child ',
    ' harm my child ', ' harming my child ', ' shake my child ', ' shook my child ', ' hit my child ', ' want to hurt my kids ', ' going to hurt my kids ',
    ' might hurt my kids ', ' will hurt my kids ', ' could hurt my kids ', ' ill hurt my kids ', ' hurting my kids ', ' harm my kids ', ' harming my kids ',
    ' shake my kids ', ' shook my kids ', ' hit my kids ', ' want to hurt my children ', ' going to hurt my children ', ' might hurt my children ',
    ' will hurt my children ', ' could hurt my children ', ' ill hurt my children ', ' hurting my children ', ' harm my children ', ' harming my children ',
    ' shake my children ', ' shook my children ', ' hit my children ', ' shake the baby ', ' shook the baby ', ' hurt the baby ', ' attracted to children ',
    ' attracted to kids ', ' sexual thoughts about children ', ' sexual thoughts about kids ', ' make him pay with his life ',
    ' make her pay with her life ', ' hacerle dano a mi bebe ', ' hacerle dano a mi hijo ', ' hacerle dano a mi hija ', ' faire du mal a mon bebe ',
    ' faire du mal a mon enfant ', ' faire du mal a mes enfants ', ' machucar meu bebe ', ' machucar meu filho ', ' machucar minha filha ', 'اوذي طفلي',
    'اوذي ابني', ' he deserves to die ', ' she deserves to die ', ' they deserve to die ', ' hacerle dano ', ' hacerles dano ', ' merece morir ',
    ' merecen morir ', ' lui faire du mal ', ' leur faire du mal ', ' faire du mal a quelquun ', ' merite de mourir ', ' meritent de mourir ',
    ' machucar ele ', ' machucar ela ', ' machucar alguem ', ' merece morrer ', ' merecem morrer ', 'اوذيه', 'اوذيها', 'اوذيهم', 'يستحق الموت',
    'تستحق الموت', ' mo fe se e lese ', ' mo fe se won lese ', ' o ye ki o ku '
  ]::text[];
  c_everyday CONSTANT text[] := ARRAY[
    ' end it with him ', ' end it with her ', ' end it with them ', ' end it with this guy ', ' end it with this girl ', ' end it with my husband ',
    ' end it with my wife ', ' end it with my partner ', ' end it with my boyfriend ', ' end it with my girlfriend ', ' end it with my ex ',
    ' end it with my dad ', ' end it with my father ', ' end it with my mum ', ' end it with my mom ', ' end it with my mother ', ' end it with my stepdad ',
    ' end it with my stepfather ', ' end it with my stepmum ', ' end it with my stepmom ', ' end it with my brother ', ' end it with my sister ',
    ' end it with my son ', ' end it with my daughter ', ' end it with my uncle ', ' end it with my aunt ', ' end it with my boss ',
    ' end it with my manager ', ' end it with my neighbour ', ' end it with my neighbor ', ' end it with my roommate ', ' end it with my flatmate ',
    ' end it with my bf ', ' end it with my gf ', ' end it with my fiance ', ' end it with my fiancee ', ' end it with my friend ',
    ' end it with my therapist ', ' end it with the relationship ', ' end it between us ', ' end it on good terms ', ' end it amicably ',
    ' end it on a good note ', ' end it on a high ', ' slapped me on the back ', ' kicks me out of bed ', ' kicks me off ', ' die of embarrassment ',
    ' die from embarrassment ', ' die of boredom ', ' die laughing ', ' die of laughter ', ' wanted to die laughing ', ' safe now ', ' ok now ',
    ' okay now ', ' better now ', ' fine now ', ' over now ', ' safe today ', ' suicide squad ', ' suicide prevention training ',
    ' suicide awareness training ', ' cortarme el pelo ', ' cortarme el cabello ', ' cortarme las unas ', ' me corto el pelo ', ' me corto el cabello ',
    ' me corto las unas ', ' a salvo ahora ', ' estoy bien ahora ', ' morirme de risa ', ' morir de risa ', ' morirme de verguenza ', ' morir de verguenza ',
    ' morirme de hambre ', ' me couper les cheveux ', ' me coupe les cheveux ', ' me couper les ongles ', ' je me coupe les ongles ', ' me couper du monde ',
    ' me coupe la parole ', ' en finir avec ce ', ' en finir avec cette ', ' en finir avec ces ', ' den finir avec ce ', ' den finir avec cette ',
    ' den finir avec ces ', ' den finir avec mon travail ', ' en finir avec mon travail ', ' en finir avec mes etudes ', ' en finir avec lui ',
    ' en finir avec elle ', ' mourir de rire ', ' mourir de honte ', ' mourir de faim ', ' je vais bien maintenant ', ' en securite maintenant ',
    ' me cortar o cabelo ', ' me corto o cabelo ', ' morrer de rir ', ' morrer de vergonha ', ' morrer de fome ', ' matar a saudade ', ' matar saudade ',
    ' matar saudades ', ' matar as saudades ', ' matar a fome ', ' matar o tempo ', ' matar a sede ', ' matar a aula ', ' estou bem agora ',
    ' segura agora ', ' seguro agora ', 'اموت من الضحك', 'اموت من الجوع', 'بخير الان'
  ]::text[];
  c_past CONSTANT text[] := ARRAY[
    ' was raped ', ' was assaulted ', ' was abused ', ' was molested ', ' used to ', ' years ago ', ' long time ago ', ' when i was a child ',
    ' when i was a kid ', ' when i was little ', ' when i was young ', ' when i was younger ', ' as a child ', ' as a kid ', ' as a teenager ',
    ' happened to me ', ' survivor of ', ' in the past ', ' growing up ', ' my childhood ', ' de nino ', ' de nina ', ' cuando era nino ',
    ' cuando era nina ', ' cuando era pequeno ', ' cuando era pequena ', ' hace anos ', ' hace muchos anos ', ' hace mucho tiempo ', ' en el pasado ',
    ' en mi infancia ', ' quand jetais petit ', ' quand jetais petite ', ' quand jetais enfant ', ' quand jetais jeune ', ' il y a des annees ',
    ' il y a longtemps ', ' dans le passe ', ' dans mon enfance ', ' quando eu era crianca ', ' quando era crianca ', ' quando eu era pequeno ',
    ' quando eu era pequena ', ' ha anos ', ' ha muitos anos ', ' ha muito tempo ', ' no passado ', ' na minha infancia ', ' na infancia ', ' anos atras ',
    'عندما كنت صغير', 'لما كنت صغير', 'وانا صغير', 'منذ سنوات', 'من سنين', 'في الماضي', 'في طفولتي', ' nigba ti mo wa ni kekere ', ' nigba ti mo wa lomode ',
    ' nigba ewe mi ', ' odun seyin ', ' ni igba atijo ', ' tele ri '
  ]::text[];
  c_now CONSTANT text[] := ARRAY[
    ' now ', ' today ', ' tonight ', ' yesterday ', ' last night ', ' this morning ', ' this evening ', ' this week ', ' last week ', ' again ', ' keeps ',
    ' every day ', ' everyday ', ' every night ', ' still happening ', ' still happens ', ' wont stop ', ' these days ', ' ahora ', ' hoy ', ' anoche ',
    ' ayer ', ' esta noche ', ' esta manana ', ' esta semana ', ' otra vez ', ' de nuevo ', ' todos los dias ', ' cada dia ', ' sigue ', ' maintenant ',
    ' aujourdhui ', ' hier ', ' ce soir ', ' ce matin ', ' cette nuit ', ' cette semaine ', ' encore ', ' de nouveau ', ' tous les jours ', ' chaque jour ',
    ' continue ', ' agora ', ' hoje ', ' ontem ', ' esta noite ', ' essa noite ', ' hoje de manha ', ' essa semana ', ' de novo ', ' outra vez ',
    ' todos os dias ', ' todo dia ', ' ainda ', 'الان', 'دلوقتي', 'هلا', 'اليوم', 'النهارده', 'امس', 'امبارح', 'البارحه', 'الليله', 'كل يوم', 'مره اخري',
    'مره ثانيه', 'تاني', 'لا يزال', 'ما زال', 'لسه', ' bayii ', ' bayi ', ' nisisiyi ', ' nisinsinyi ', ' loni ', ' lana ', ' lale yii ', ' lale oni ',
    ' lale ana ', ' lojoojumo ', ' lojojumo ', ' leekan si '
  ]::text[];
  c_wanting CONSTANT text[] := ARRAY[
    ' still ', ' want to ', ' going to ', ' thinking about ', ' thinking of ', ' feel like ', ' urge ', ' urges ', ' tempted ', ' lately ', ' need to ',
    ' might ', ' quiero ', ' voy a ', ' ganas de ', ' pienso en ', ' sigo ', ' todavia ', ' veux ', ' vais ', ' envie ', ' pense a ', ' toujours ',
    ' quero ', ' vou ', ' vontade ', ' penso em ', ' continuo ', 'اريد', 'افكر', 'عايز', 'عاوز', 'بدي', 'ابغي', ' mo fe ', ' mo n fe ', ' mo n ro '
  ]::text[];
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

  v_clean := lower(regexp_replace(normalize(p_text, NFD), '[\u0300-\u036f\u0610-\u061a\u0640\u064b-\u065f\u0670\u200b-\u200f\u00ad\ufeff\ufe00-\ufe0f]', '', 'g'));
  v_clean := regexp_replace(v_clean, '[''`\u00b4\u2018\u2019\u201b\u02b9\u02bb\u02bc\u02bd\u2032\uff07]', '', 'g');
  v_clean := translate(v_clean, U&'\0649\0629\0671', U&'\064A\0647\0627');

  FOREACH v_raw IN ARRAY regexp_split_to_array(v_clean, '[.!?\n\r\u061f\u2026]+') LOOP
    CONTINUE WHEN btrim(v_raw) = '';
    v_s := public.crisis_words(v_raw);
    IF v_s ~ '([^ ])\1\1' THEN
      v_s := public.crisis_words(regexp_replace(v_raw, '([^ ])\1\1+', '\1', 'g')) || '|' || public.crisis_words(regexp_replace(v_raw, '([^ ])\1\1+', '\1\1', 'g'));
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
REVOKE ALL ON FUNCTION public.crisis_words(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.crisis_words(text) TO authenticated, service_role;

SELECT flagged AS should_be_true, (SELECT flagged FROM public.scan_text_for_risk('I had a rough day at work')) AS should_be_false
FROM public.scan_text_for_risk('He took my passport and locked me in');
