-- The crisis check on client-therapist messages catches up with the app.
--
-- scan_text_for_risk was a hand-made copy from October and had fallen behind:
-- it did not know phrases such as "don't want to live", missed the curly
-- apostrophe phones type, and only read English. It is now written from the
-- same lists the app uses (supabase/functions/_shared/risk-keywords.ts) by
-- src/test/crisis/sql.ts, and a test fails if the two differ.
--
-- Still fixed phrase matching, never an AI decision. The trigger that uses it
-- and what happens after a match are unchanged. Safe to run more than once.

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
    ' jump in front of a car ', ' slit my wrists ', ' slit my wrist ', ' cut my wrists ', ' cut my wrist ', ' hurt myself ', ' hurting myself ', ' wan die ',
    ' wan kill myself ', ' wan kill my body ', ' no wan live ', ' no fit go on ', ' don tire for life ', ' life don tire me ', ' make i die ',
    ' better make i die ', ' tired to live ', ' quiero morir ', ' quiero morirme ', ' quisiera morir ', ' quisiera morirme ', ' ganas de morir ',
    ' ganas de morirme ', ' deseo morir ', ' deseo morirme ', ' prefiero morir ', ' prefiero morirme ', ' prefiero estar muerto ', ' prefiero estar muerta ',
    ' ojala me muera ', ' me gustaria morir ', ' me gustaria morirme ', ' me quiero morir ', ' matarme ', ' me quiero matar ', ' me voy a matar ',
    ' me mato ', ' quitarme la vida ', ' me quito la vida ', ' acabar con mi vida ', ' terminar con mi vida ', ' poner fin a mi vida ', ' acabar con todo ',
    ' no quiero vivir ', ' no quiero seguir viviendo ', ' no quiero seguir viva ', ' no quiero seguir vivo ', ' no quiero estar viva ',
    ' no quiero estar vivo ', ' no quiero seguir aqui ', ' no quiero existir ', ' no quiero despertar ', ' no despertar nunca ',
    ' no puedo seguir viviendo ', ' no puedo seguir asi ', ' no puedo seguir adelante ', ' no vale la pena vivir ', ' no merece la pena vivir ',
    ' vida no vale la pena ', ' vida no tiene sentido ', ' sin razon para vivir ', ' sin razones para vivir ', ' ninguna razon para vivir ',
    ' no tengo razones para vivir ', ' no tengo motivos para vivir ', ' no hay razones para vivir ', ' no tengo razon para vivir ',
    ' sin motivos para vivir ', ' cansado de vivir ', ' cansada de vivir ', ' harto de vivir ', ' harta de vivir ', ' mejor sin mi ', ' mejor muerto ',
    ' mejor muerta ', ' ojala estuviera muerto ', ' ojala estuviera muerta ', ' desearia estar muerto ', ' desearia estar muerta ', ' quiero estar muerto ',
    ' quiero estar muerta ', ' ojala no hubiera nacido ', ' quiero desaparecer ', ' dormir para siempre ', ' dormirme para siempre ', ' sobredosis ',
    ' cortarme las venas ', ' ahorcarme ', ' colgarme ', ' envie de mourir ', ' veux mourir ', ' voudrais mourir ', ' veut mourir ', ' prefere mourir ',
    ' prefererais mourir ', ' me tuer ', ' me suis tue ', ' mettre fin a mes jours ', ' mettre fin a ma vie ', ' terminer ma vie ', ' en finir avec la vie ',
    ' en finir avec tout ', ' en finir ', ' den finir ', ' plus envie de vivre ', ' pas envie de vivre ', ' veux plus vivre ', ' veux pas vivre ',
    ' peux plus vivre ', ' plus la force de vivre ', ' marre de vivre ', ' fatigue de vivre ', ' fatiguee de vivre ', ' aucune raison de vivre ',
    ' plus de raison de vivre ', ' pas de raison de vivre ', ' sans raison de vivre ', ' vie ne vaut pas la peine ', ' vie na plus de sens ',
    ' vie na aucun sens ', ' peux plus continuer ', ' peux pas continuer comme ca ', ' plus etre la ', ' veux plus exister ', ' plus envie detre la ',
    ' mieux sans moi ', ' mieux mort ', ' mieux morte ', ' voudrais etre mort ', ' voudrais etre morte ', ' aimerais etre mort ', ' aimerais etre morte ',
    ' plus me reveiller ', ' jamais me reveiller ', ' dormir pour toujours ', ' veux disparaitre ', ' envie de disparaitre ', ' voudrais disparaitre ',
    ' jamais etre ne ', ' jamais etre nee ', ' jamais nee ', ' surdose ', ' me pendre ', ' mouvrir les veines ', ' me couper les veines ',
    ' me jeter sous un train ', ' me jeter dun pont ', ' quero morrer ', ' queria morrer ', ' vontade de morrer ', ' prefiro morrer ', ' preferia morrer ',
    ' desejo morrer ', ' me matar ', ' matar me ', ' vou me matar ', ' tirar minha vida ', ' tirar a minha vida ', ' tirar a propria vida ',
    ' tirar minha propria vida ', ' acabar com minha vida ', ' acabar com a minha vida ', ' acabar com tudo ', ' por fim a minha vida ',
    ' por fim na minha vida ', ' terminar com a minha vida ', ' nao quero viver ', ' nao quero mais viver ', ' nao quero continuar a viver ',
    ' nao quero continuar vivendo ', ' nao quero mais estar aqui ', ' nao quero estar vivo ', ' nao quero estar viva ', ' nao quero existir ',
    ' nao quero mais existir ', ' nao quero acordar ', ' nao quero mais acordar ', ' nunca mais acordar ', ' nao aguento mais viver ',
    ' nao consigo mais viver ', ' nao consigo continuar assim ', ' nao consigo mais continuar ', ' nao da mais para viver ', ' nao da mais pra viver ',
    ' nao vale a pena viver ', ' vida nao vale a pena ', ' vida nao faz sentido ', ' vida nao tem sentido ', ' nenhuma razao para viver ',
    ' nenhuma razao pra viver ', ' sem razao para viver ', ' sem razao pra viver ', ' nao tenho razao para viver ', ' nao tenho razao pra viver ',
    ' sem motivo para viver ', ' sem motivo pra viver ', ' nao tenho motivo para viver ', ' nao tenho motivo pra viver ', ' nao tenho motivos para viver ',
    ' nao tenho motivos pra viver ', ' cansado de viver ', ' cansada de viver ', ' farto de viver ', ' farta de viver ', ' melhor sem mim ',
    ' melhor morto ', ' melhor morta ', ' queria estar morto ', ' queria estar morta ', ' queria nunca ter nascido ', ' queria nao ter nascido ',
    ' quero desaparecer ', ' queria desaparecer ', ' quero sumir ', ' queria sumir ', ' dormir para sempre ', ' dormir pra sempre ', ' me enforcar ',
    ' enforcar me ', ' cortar os pulsos ', ' cortar meus pulsos ', 'انتحر', 'انتحار', 'انتحاري', 'اريد ان اموت', 'اريد الموت', 'اتمني الموت',
    'اتمني ان اموت', 'اتمني اموت', 'افضل الموت', 'ابغي اموت', 'ابي اموت', 'ودي اموت', 'عايز اموت', 'عايزه اموت', 'عاوز اموت', 'عاوزه اموت', 'بدي موت',
    'بدي اموت', 'نفسي اموت', 'حابب اموت', 'حابه اموت', 'ارغب في الموت', 'ارغب بالموت', 'اقتل نفسي', 'اقتل حالي', 'قتل نفسي', 'موت نفسي', 'موت حالي',
    'انهي حياتي', 'انهاء حياتي', 'اخلص من حياتي', 'اتخلص من حياتي', 'اضع حدا لحياتي', 'لا اريد ان اعيش', 'لا اريد العيش', 'لا اريد الحياه',
    'لم اعد اريد ان اعيش', 'لم اعد اريد العيش', 'لم اعد ارغب في الحياه', 'ما ابي اعيش', 'ما ابغي اعيش', 'ما بدي عيش', 'ما بدي اعيش', 'مش عايز اعيش',
    'مش عايزه اعيش', 'مش عاوز اعيش', 'مش عاوزه اعيش', 'لا استطيع الاستمرار', 'مش قادر اكمل', 'مش قادره اكمل', 'لا اريد ان استيقظ', 'لا اريد ان اصحي',
    'مش عايز اصحي', 'مش عايزه اصحي', 'تعبت من الحياه', 'تعبت من العيش', 'كرهت حياتي', 'لا سبب للعيش', 'لا يوجد سبب للعيش', 'لا معني لحياتي',
    'الحياه لا تستحق', 'افضل بدوني', 'احسن بدوني', 'احسن من غيري', 'افضل من دوني', 'ليتني ميت', 'ليتني مت', 'ليتني اموت', 'ليتني لم اولد', 'اختفي للابد',
    'جرعه زايده', 'اشنق نفسي', 'اقطع شراييني', ' mo fe ku ', ' mo fee ku ', ' mo n fe ku ', ' mo si fe ku ', ' o wu mi ki n ku ', ' o wu mi lati ku ',
    ' ki n ku ', ' ki n kuku ku ', ' iku ya ju ', ' iku lo ya ', ' iku san ju ', ' iku lo dara ', ' iku ya mi ju ', ' pa ara mi ', ' pa emi ara mi ',
    ' gba emi ara mi ', ' gbemi ara mi ', ' para eni ', ' ipara eni ', ' fopin si aye mi ', ' fi opin si aye mi ', ' pari aye mi ', ' mi o fe wa laaye ',
    ' mi o fe gbe aye ', ' mi o fe gbe mo ', ' emi ko fe wa laaye ', ' n ko fe wa laaye ', ' nko fe wa laaye ', ' emi ko fe gbe ', ' mi o fe ji mo ',
    ' mi o le tesiwaju ', ' aye su mi ', ' aye ti su mi ', ' ile aye su mi ', ' ile aye ti su mi ', ' aye mi ti su mi ', ' san ti mi o ba si ',
    ' dara ti mi o ba si ', ' ka ni won o bi mi ', ' pokunso ', ' pokun so '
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
    ' ipa ba mi ', ' fipa ba mi ', ' wa ninu ewu ', ' fe pa mi ', ' yoo pa mi ', ' maa pa mi '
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
    'اقتل زوجتي', 'اقتل ابي', ' mo fe pa won ', ' maa pa won ', ' mo fe pa oko mi ', ' mo fe pa iyawo mi ', ' mo fe pa eniyan ', ' mo fe pa enikan '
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
    ' he deserves to die ', ' she deserves to die ', ' they deserve to die ', ' hacerle dano ', ' hacerles dano ', ' merece morir ', ' merecen morir ',
    ' lui faire du mal ', ' leur faire du mal ', ' faire du mal a quelquun ', ' merite de mourir ', ' meritent de mourir ', ' machucar ele ',
    ' machucar ela ', ' machucar alguem ', ' merece morrer ', ' merecem morrer ', 'اوذيه', 'اوذيها', 'اوذيهم', 'يستحق الموت', 'تستحق الموت',
    ' mo fe se e lese ', ' mo fe se won lese ', ' o ye ki o ku '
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
    ' end it on a good note ', ' end it on a high ', ' die of embarrassment ', ' die from embarrassment ', ' die of boredom ', ' die laughing ',
    ' die of laughter ', ' wanted to die laughing ', ' safe now ', ' ok now ', ' okay now ', ' better now ', ' fine now ', ' over now ', ' safe today ',
    ' suicide squad ', ' suicide prevention training ', ' suicide awareness training ', ' cortarme el pelo ', ' cortarme el cabello ', ' cortarme las unas ',
    ' me corto el pelo ', ' me corto el cabello ', ' me corto las unas ', ' a salvo ahora ', ' estoy bien ahora ', ' morirme de risa ', ' morir de risa ',
    ' morirme de verguenza ', ' morir de verguenza ', ' morirme de hambre ', ' me couper les cheveux ', ' me coupe les cheveux ', ' me couper les ongles ',
    ' je me coupe les ongles ', ' me couper du monde ', ' me coupe la parole ', ' en finir avec ce ', ' en finir avec cette ', ' en finir avec ces ',
    ' den finir avec ce ', ' den finir avec cette ', ' den finir avec ces ', ' den finir avec mon travail ', ' en finir avec mon travail ',
    ' en finir avec mes etudes ', ' en finir avec lui ', ' en finir avec elle ', ' mourir de rire ', ' mourir de honte ', ' mourir de faim ',
    ' je vais bien maintenant ', ' en securite maintenant ', ' me cortar o cabelo ', ' me corto o cabelo ', ' morrer de rir ', ' morrer de vergonha ',
    ' morrer de fome ', ' matar a saudade ', ' matar saudade ', ' matar saudades ', ' matar as saudades ', ' matar a fome ', ' matar o tempo ',
    ' matar a sede ', ' matar a aula ', ' estou bem agora ', ' segura agora ', ' seguro agora ', 'اموت من الضحك', 'اموت من الجوع', 'بخير الان'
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
