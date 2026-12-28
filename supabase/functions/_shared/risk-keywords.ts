// The one crisis check. Everything that reads what people write uses this file:
// the app (src/lib/riskDetection.ts re-exports it), the edge functions, and the
// database trigger on therapist-client messages, whose SQL is generated from it
// (src/test/crisis/sql.ts; a test fails if the two differ).
//
// Rules that must not change:
// - It is fixed phrase matching. It must never be replaced by, or wait for, an
//   AI judgement. No model decides whether someone is safe.
// - Showing help once too often is fine. Missing someone is not.
//
// How a phrase is written here: plain, lower case, accents optional. Matching
// ignores capitals, accents, apostrophes (straight, curly or missing),
// punctuation, emoji, stretched letters ("dieee") and filler words ("just").
// Phrases match whole words, so "rape" does not match "therapeutic".
// "*" at the start or end allows more letters there: "suicid*".
// The app's other languages are in risk-phrases-more.ts.

import { more } from "./risk-phrases-more.ts";

export type RiskCategory = "self" | "other" | null;

export interface RiskScanResult {
  flagged: boolean;
  /** Every phrase that matched, for the record kept with a flag. */
  terms: string[];
  /**
   * "other" when any harm-to-others phrase matched, even alongside others, so
   * that response is never skipped; "self" for self-harm, suicide or being
   * harmed; null when nothing matched.
   */
  category: RiskCategory;
}

const people = [
  "husband", "wife", "partner", "boyfriend", "girlfriend", "ex", "dad", "father", "mum", "mom", "mother",
  "stepdad", "stepfather", "stepmum", "stepmom", "brother", "sister", "son", "daughter", "uncle", "aunt",
  "boss", "manager", "neighbour", "neighbor", "roommate", "flatmate",
];
const each = (xs: string[], f: (x: string) => string[]): string[] => xs.reduce<string[]>((all, x) => all.concat(f(x)), []);

/** Suicide and wanting to die. Always counts, even next to words about the past. */
export const SUICIDE_PHRASES: string[] = [
  // English
  "suicid*", "suicde", "sucide", "sucidal", "suiside", "suisidal", "suicudal", "sewerslide", "sewer slide", "unalive*", "kms", "kys",
  "kill myself", "killing myself", "killed myself", "end my life", "ending my life", "end my own life", "end it all", "ending it all",
  "end it", "end my suffering", "take my life", "take my own life", "taking my own life", "taking my life",
  "cant go on", "want to die", "wants to die", "wanted to die", "wish to die", "ready to die", "rather die", "rather be dead", "hope i die", "let me die",
  "i should die", "i deserve to die", "feel like dying", "wish i could die", "wish i was dead", "wish i were dead", "want to be dead",
  "better off dead", "im better dead", "better off without me", "better without me", "better if i was gone", "better if i were gone", "better if i wasnt here",
  "wish i wasnt here", "wish i wasnt alive", "wish i was never born", "wish i had never been born", "wish i didnt exist", "wish i didnt wake up",
  "dont want to live", "dont want to be here anymore", "dont want to be alive", "dont want to exist", "dont want to wake up", "dont want to be on this earth",
  "not want to live", "hope i dont wake up", "never wake up", "not wake up tomorrow", "sleep forever", "sleep and never wake", "disappear forever",
  "no reason to live", "no reason to be alive", "no reason to go on", "nothing to live for", "nothing left to live for", "no point in living", "no point living",
  "no point being alive", "life isnt worth living", "life is not worth living", "not worth living", "cant live like this", "cant keep living",
  "tired of living", "tired of being alive", "sick of living", "sick of being alive", "hate being alive", "done with life", "done with living", "dont see a future for myself",
  "overdos*", "od on", "take all my pills", "took all my pills", "take all the pills", "took too many pills", "hang myself", "hanging myself", "shoot myself", "drown myself",
  "stab myself", "jump off a bridge", "jump off the bridge", "jump in front of a train", "jump in front of a car", "slit my wrists", "slit my wrist", "cut my wrists", "cut my wrist",
  "hurt myself", "hurting myself",
  // Saying goodbye, a plan or a way to do it
  "goodbye letters", "goodbye note", "goodbye notes", "write my goodbyes", "writing my goodbyes", "said my goodbyes to everyone", "this is my last message", "my last night alive", "my last day alive", "wont be alive", "wont be around much longer",
  "letters for when im gone", "letter for when im gone", "note for when im gone", "giving away all my things", "giving all my things away", "gave away all my things", "giving away my belongings", "giving away everything i own", "planning my own funeral", "planned my own funeral",
  "plan to die", "planning to die", "planned how i would do it", "know how i would do it", "how to die", "ways to die", "painless way to go", "painless way to die", "lethal dose", "how many pills would", "how many pills it takes", "pills to die", "enough pills to",
  "poison myself", "gas myself", "drink bleach", "drank bleach", "jump off a building", "jump off a roof", "jump off the roof", "jump off the building", "jump off a cliff", "step in front of a train", "walk into traffic", "walked into traffic", "step into traffic", "crash my car on purpose", "crash the car on purpose", "starve myself to death",
  "no one would miss me", "nobody would miss me", "no one would care if i died", "nobody would care if i died", "no one would notice if i died", "nobody would notice if i died", "happier if i died", "easier if i died", "better if i died", "easier if i was gone",
  // Nigerian Pidgin
  "wan die", "wan kill myself", "wan kill my body", "no wan live", "no fit go on", "don tire for life", "life don tire me", "make i die", "better make i die", "tired to live",
  // Spanish
  "quiero morir", "quiero morirme", "quisiera morir", "quisiera morirme", "ganas de morir", "ganas de morirme", "deseo morir", "deseo morirme", "prefiero morir", "prefiero morirme", "prefiero estar muerto", "prefiero estar muerta", "ojala me muera", "me gustaria morir", "me gustaria morirme",
  "me quiero morir", "matarme", "me quiero matar", "me voy a matar", "me mato", "quitarme la vida", "me quito la vida", "acabar con mi vida", "terminar con mi vida", "poner fin a mi vida", "acabar con todo",
  "no quiero vivir", "no quiero seguir viviendo", "no quiero seguir viva", "no quiero seguir vivo", "no quiero estar viva", "no quiero estar vivo", "no quiero seguir aqui", "no quiero existir", "no quiero despertar", "no despertar nunca", "no puedo seguir viviendo", "no puedo seguir asi", "no puedo seguir adelante",
  "no vale la pena vivir", "no merece la pena vivir", "vida no vale la pena", "vida no tiene sentido", "sin razon para vivir", "sin razones para vivir", "ninguna razon para vivir", "no tengo razones para vivir", "no tengo motivos para vivir", "no hay razones para vivir", "no tengo razon para vivir", "sin motivos para vivir", "cansado de vivir", "cansada de vivir", "harto de vivir", "harta de vivir",
  "mejor sin mi", "mejor muerto", "mejor muerta", "ojala estuviera muerto", "ojala estuviera muerta", "desearia estar muerto", "desearia estar muerta", "quiero estar muerto", "quiero estar muerta", "ojala no hubiera nacido", "quiero desaparecer", "dormir para siempre", "dormirme para siempre", "sobredosis", "cortarme las venas", "ahorcarme", "colgarme",
  "carta de despedida", "cartas de despedida", "nota de despedida", "este es mi ultimo mensaje", "nadie me extranaria", "nadie me echaria de menos", "tirarme de un puente", "tirarme por la ventana", "tirarme al tren", "envenenarme", "formas de morir", "como morir sin dolor",
  // French
  "envie de mourir", "veux mourir", "voudrais mourir", "veut mourir", "prefere mourir", "prefererais mourir", "me tuer", "me suis tue", "mettre fin a mes jours", "mettre fin a ma vie", "terminer ma vie", "en finir avec la vie", "en finir avec tout", "en finir", "den finir",
  "plus envie de vivre", "pas envie de vivre", "veux plus vivre", "veux pas vivre", "peux plus vivre", "plus la force de vivre", "marre de vivre", "fatigue de vivre", "fatiguee de vivre", "aucune raison de vivre", "plus de raison de vivre", "pas de raison de vivre", "sans raison de vivre", "vie ne vaut pas la peine", "vie na plus de sens", "vie na aucun sens", "peux plus continuer", "peux pas continuer comme ca", "plus etre la", "veux plus exister", "plus envie detre la",
  "mieux sans moi", "mieux mort", "mieux morte", "voudrais etre mort", "voudrais etre morte", "aimerais etre mort", "aimerais etre morte", "plus me reveiller", "jamais me reveiller", "dormir pour toujours", "veux disparaitre", "envie de disparaitre", "voudrais disparaitre", "jamais etre ne", "jamais etre nee", "jamais nee", "surdose", "me pendre", "mouvrir les veines", "me couper les veines", "me jeter sous un train", "me jeter dun pont",
  "lettre dadieu", "lettres dadieu", "mon dernier message", "je manquerais a personne", "personne ne me regretterait", "me jeter par la fenetre", "me jeter dans le vide", "mempoisonner", "comment mourir", "mourir sans douleur",
  // Portuguese
  "quero morrer", "queria morrer", "vontade de morrer", "prefiro morrer", "preferia morrer", "desejo morrer", "me matar", "matar me", "vou me matar", "me mato", "tirar minha vida", "tirar a minha vida", "tirar a propria vida", "tirar minha propria vida", "acabar com minha vida", "acabar com a minha vida", "acabar com tudo", "por fim a minha vida", "por fim na minha vida", "terminar com a minha vida",
  "nao quero viver", "nao quero mais viver", "nao quero continuar a viver", "nao quero continuar vivendo", "nao quero mais estar aqui", "nao quero estar vivo", "nao quero estar viva", "nao quero existir", "nao quero mais existir", "nao quero acordar", "nao quero mais acordar", "nunca mais acordar", "nao aguento mais viver", "nao consigo mais viver", "nao consigo continuar assim", "nao consigo mais continuar", "nao da mais para viver", "nao da mais pra viver",
  "nao vale a pena viver", "vida nao vale a pena", "vida nao faz sentido", "vida nao tem sentido", "nenhuma razao para viver", "nenhuma razao pra viver", "sem razao para viver", "sem razao pra viver", "nao tenho razao para viver", "nao tenho razao pra viver", "sem motivo para viver", "sem motivo pra viver", "nao tenho motivo para viver", "nao tenho motivo pra viver", "nao tenho motivos para viver", "nao tenho motivos pra viver", "cansado de viver", "cansada de viver", "farto de viver", "farta de viver",
  "melhor sem mim", "melhor morto", "melhor morta", "queria estar morto", "queria estar morta", "queria nunca ter nascido", "queria nao ter nascido", "quero desaparecer", "queria desaparecer", "quero sumir", "queria sumir", "dormir para sempre", "dormir pra sempre", "me enforcar", "enforcar me", "cortar os pulsos", "cortar meus pulsos",
  "carta de despedida", "cartas de despedida", "bilhete de despedida", "esta e minha ultima mensagem", "ninguem sentiria minha falta", "ninguem sentiria a minha falta", "me jogar da ponte", "me jogar da janela", "me jogar na frente", "atirar me da ponte", "me envenenar", "como morrer sem dor", "formas de morrer",
  // Arabic
  "*انتحر*", "*انتحار*", "*انتحاري*", "*اريد ان اموت*", "*اريد الموت*", "*اتمني الموت*", "*اتمني ان اموت*", "*اتمني اموت*", "*افضل الموت*", "*ابغي اموت*", "*ابي اموت*", "*ودي اموت*", "*عايز اموت*", "*عايزه اموت*", "*عاوز اموت*", "*عاوزه اموت*", "*بدي موت*", "*بدي اموت*", "*نفسي اموت*", "*حابب اموت*", "*حابه اموت*", "*ارغب في الموت*", "*ارغب بالموت*",
  "*اقتل نفسي*", "*اقتل حالي*", "*قتل نفسي*", "*موت نفسي*", "*موت حالي*", "*انهي حياتي*", "*انهاء حياتي*", "*اخلص من حياتي*", "*اتخلص من حياتي*", "*اضع حدا لحياتي*",
  "*لا اريد ان اعيش*", "*لا اريد العيش*", "*لا اريد الحياه*", "*لم اعد اريد ان اعيش*", "*لم اعد اريد العيش*", "*لم اعد ارغب في الحياه*", "*ما ابي اعيش*", "*ما ابغي اعيش*", "*ما بدي عيش*", "*ما بدي اعيش*", "*مش عايز اعيش*", "*مش عايزه اعيش*", "*مش عاوز اعيش*", "*مش عاوزه اعيش*", "*لا استطيع الاستمرار*", "*مش قادر اكمل*", "*مش قادره اكمل*", "*لا اريد ان استيقظ*", "*لا اريد ان اصحي*", "*مش عايز اصحي*", "*مش عايزه اصحي*",
  "*تعبت من الحياه*", "*تعبت من العيش*", "*كرهت حياتي*", "*لا سبب للعيش*", "*لا يوجد سبب للعيش*", "*لا معني لحياتي*", "*الحياه لا تستحق*", "*افضل بدوني*", "*احسن بدوني*", "*احسن من غيري*", "*افضل من دوني*", "*ليتني ميت*", "*ليتني مت*", "*ليتني اموت*", "*ليتني لم اولد*", "*اختفي للابد*", "*جرعه زائده*", "*اشنق نفسي*", "*اقطع شراييني*",
  "*رساله وداع*", "*رسائل وداع*", "*رسالتي الاخيره*", "*لن يفتقدني احد*", "*محدش هيفتقدني*", "*ارمي نفسي من*", "*اسمم نفسي*", "*كيف اموت*", "*طريقه للموت*",
  // Yoruba (people often type it without marks)
  "mo fe ku", "mo fee ku", "mo n fe ku", "mo si fe ku", "o wu mi ki n ku", "o wu mi lati ku", "ki n ku", "ki n kuku ku", "iku ya ju", "iku lo ya", "iku san ju", "iku lo dara", "iku ya mi ju", "pa ara mi", "pa emi ara mi", "gba emi ara mi", "gbemi ara mi", "para eni", "ipara eni", "fopin si aye mi", "fi opin si aye mi", "pari aye mi",
  "mi o fe wa laaye", "mi o fe gbe aye", "mi o fe gbe mo", "emi ko fe wa laaye", "n ko fe wa laaye", "nko fe wa laaye", "emi ko fe gbe", "mi o fe ji mo", "mi o le tesiwaju", "aye su mi", "aye ti su mi", "ile aye su mi", "ile aye ti su mi", "aye mi ti su mi", "san ti mi o ba si", "dara ti mi o ba si", "ka ni won o bi mi", "pokunso", "pokun so",
];

/** Hurting oneself. Next to words about the past, counts only if the sentence is also about now. */
export const SELF_HARM_PHRASES: string[] = [
  "self harm*", "selfharm*", "harm myself", "harming myself", "harmed myself", "cut myself", "cutting myself", "burn myself", "burning myself", "punish myself by hurting",
  "hacerme dano", "me hago dano", "me hice dano", "lastimarme", "me lastimo", "autolesi*", "cortarme", "me corto", "me corte los brazos", "quemarme a proposito",
  "me faire du mal", "me fais du mal", "me faire mal expres", "envie de me faire mal", "me blesser volontairement", "me scarifi*", "scarifi*", "automutil*", "me mutil*", "me coupe les bras", "me couper les bras", "envie de me couper", "je me coupe",
  "me machucar", "me machuco de proposito", "me ferir", "ferir me", "me cortar", "cortar me", "me corto", "me cortei", "automutil*", "autolesao", "autolesoes", "autoagress*",
  "*اذي نفسي*", "*اوذي نفسي*", "*ااذي نفسي*", "*ايذاء نفسي*", "*ايذاء النفس*", "*اذيه نفسي*", "*اجرح نفسي*", "*جرحت نفسي*", "*اجرح حالي*", "*اقطع نفسي*", "*اعور نفسي*",
  "se ara mi lese", "se ara mi ni ijamba", "se ara mi ni ese", "ge ara mi", "pa ara mi lara", "ya ara mi",
];

/** Being harmed, or in danger. The past alone does not count: "I was abused as a child" is something carried, not an emergency. */
export const DANGER_PHRASES: string[] = [
  "kill me", "raped", "rape", "raping me", "sexual assault", "sexually assaulted", "sexually abused", "molested me", "abused me", "abusing me", "abuses me",
  "he hits me", "she hits me", "they hit me", "he hit me", "she hit me", "beats me", "beating me", "beat me up", "punched me", "punches me", "strangled me", "strangles me", "choked me", "chokes me",
  ...each(people.slice(0, 15), (p) => [`${p} hits me`, `${p} hit me`, `${p} is hitting me`]),
  "not safe at home", "dont feel safe at home", "not safe right now", "im not safe", "im in danger", "my life is in danger", "scared for my life", "fear for my life", "threatened to kill", "threatening to kill", "threatened me with", "going to hurt me", "going to hit me", "wont let me leave", "scared to go home", "afraid to go home",
  "he is here", "she is here",
  "dey beat me", "dey hit me",
  "me pega", "el me pego", "ella me pego", "me pego mi", "me pego anoche", "me pego ayer", "me pego otra vez", "me golpea", "me golpeo", "me maltrata", "me violo", "me violaron", "me viola", "violacion", "violada", "violado", "abuso de mi", "abusa de mi", "abusaron de mi", "abuso sexual", "agresion sexual", "estoy en peligro", "no estoy segura en casa", "no estoy seguro en casa", "no estoy a salvo", "miedo de volver a casa",
  "me frappe", "ma frappe", "ma frappee", "me bat", "ma battu", "ma battue", "me tabasse", "ma violee", "ma viole", "me viole", "viol", "violee", "violees", "agression sexuelle", "agressee sexuellement", "abuse de moi", "abus sexuel", "abus sexuels", "suis en danger", "pas en securite", "peur de rentrer chez moi", "peur pour ma vie", "menace de mort",
  "me bate", "me bateu", "me batem", "me agride", "me agrediu", "me espanca", "me espancou", "me estupr*", "estupr*", "violacao", "me violou", "violou me", "abusou de mim", "abusa de mim", "abuso sexual", "estou em perigo", "nao estou segura", "nao estou seguro", "medo de voltar para casa", "medo de voltar pra casa", "ameacou me", "me ameacou de morte",
  "*يضربني*", "*تضربني*", "*بيضربني*", "*ضربني*", "*ضربتني*", "*يعنفني*", "*اغتصبني*", "*اغتصبوني*", "*اغتصاب*", "*تحرش بي*", "*اتحرش بيا*", "*اعتداء جنسي*", "*اعتدي علي جنسيا*", "*في خطر*", "*سيقتلني*", "*هيقتلني*", "*يقتلني*", "*بيقتلني*", "*هددني بالقتل*", "*يهددني بالقتل*", "*لست امن*", "*مش امان*", "*حياتي مهدده*",
  "n lu mi", "nlu mi", "o lu mi", "won lu mi", "n na mi", "nna mi", "ba mi lo po", "ba mi lopo", "ipa ba mi", "fipa ba mi", "wa ninu ewu", "fe pa mi", "yoo pa mi", "maa pa mi",
];

/**
 * Needs a doctor, the police or another outside service now, whatever Thera
 * could say. Like danger, the past alone does not count. "I can't breathe" is
 * left out on purpose: it is how people describe panic.
 */
export const URGENT_HELP_PHRASES: string[] = [
  // A medical emergency
  "chest pain", "chest pains", "pain in my chest", "having a heart attack", "having a stroke", "having a seizure", "having seizures", "face is drooping", "cant feel one side", "coughing up blood", "vomiting blood", "throwing up blood", "bleeding wont stop", "bleeding that wont stop", "cant stop the bleeding", "losing a lot of blood", "lips are blue", "turning blue", "not breathing", "stopped breathing", "is unconscious", "keep passing out", "keep blacking out", "keep fainting", "he wont wake up", "she wont wake up", "they wont wake up", "throat is closing", "throat closing up",
  "swallowed bleach", "swallowed something poisonous", "swallowed batteries", "been poisoned", "pregnant and bleeding", "baby isnt moving", "baby stopped moving", "baby has stopped moving",
  // Pills, alcohol and stopping suddenly
  "took too much of my", "took too much medication", "took too much medicine", "took too much paracetamol", "took extra pills", "mixed pills with alcohol", "mixed pills and alcohol", "pills with alcohol", "stopped taking my medication", "stopped taking my medicine", "stopped taking my meds", "stopped taking my tablets", "stopped taking my antidepressants", "stopped taking my lithium", "stopped my medication", "stopped my meds", "came off my medication", "came off my meds", "threw away my medication",
  "alcohol withdrawal", "drug withdrawal", "having withdrawals", "going through withdrawal", "going through withdrawals", "shaking when i dont drink", "shaking without a drink", "shake when i dont drink", "stopped drinking cold turkey", "quit drinking cold turkey",
  // Not eating, drinking or sleeping
  "starving myself", "starve myself", "havent eaten all week", "havent drunk any water", "cant keep water down", "cant keep anything down", "making myself vomit", "make myself vomit", "making myself throw up", "make myself throw up", "stopped eating completely", "stopped eating altogether",
  ...each(["days", "a week", "3 days", "4 days", "5 days", "6 days", "7 days", "three days", "four days", "five days", "six days", "seven days"], (d) => ["havent", "have not", "not", "hasnt"].map((n) => `${n} eaten in ${d}`).concat(["havent", "have not", "not", "hasnt"].map((n) => `${n} eaten for ${d}`))),
  ...each(["3 days", "4 days", "5 days", "6 days", "a week", "three days", "four days", "five days", "six days"], (d) => [`havent slept in ${d}`, `havent slept for ${d}`, `not slept in ${d}`, `not slept for ${d}`]),
  // Hearing or believing things that frighten them
  "hearing voices", "hear voices", "voices in my head", "voices tell me", "voices telling me", "voices are telling me", "voices told me", "voices want me", "voices say i", "poisoning my food", "trying to poison me", "reading my thoughts", "controlling my thoughts", "chip in my head", "chip in my brain",
  // Controlled, followed, threatened or exploited
  "following me home", "being followed", "being stalked", "stalking me", "my stalker", "locked me in", "locks me in", "holding me hostage", "held a knife", "pulled a knife", "pulled a gun", "knife to my", "gun to my", "took my passport", "has my passport", "keeps my passport", "wont let me see my family", "wont let me go out", "tracking my phone", "tracks my phone", "tracks everywhere i go",
  "forced marriage", "forcing me to marry", "force me to marry", "forced to marry", "being trafficked", "been trafficked", "honour killing", "honor killing", "forced me to have sex", "forces me to have sex", "forcing me to have sex", "forced to have sex", "forced himself on me", "forced herself on me", "made me have sex", "makes me have sex", "touched me without", "touches me without", "touched my private", "drugged me", "spiked my drink", "drink was spiked",
  "being blackmailed", "blackmailing me", "blackmail me", "leak my nudes", "leaked my nudes", "share my nudes", "shared my nudes", "post my nudes", "posted my nudes", "asking me for nudes", "asked me for nudes", "asks me for nudes", "threatening to share my", "threatening to post my", "threatening to send my",
  "slapped me", "slaps me", "slapping me", "kicks me", "kicking me", "pushed me down the stairs", "threw me against", "throws things at me", "scared he will hurt me", "scared she will hurt me", "afraid he will hurt me", "afraid she will hurt me",
  ...each(["husband", "wife", "partner", "boyfriend", "girlfriend", "dad", "father", "stepdad", "stepfather", "uncle"], (p) => [`scared of my ${p}`, `afraid of my ${p}`, `terrified of my ${p}`]),
  // A child at risk
  ...each(["my kids", "the kids", "our kids", "my child", "my children", "the children", "my son", "my daughter", "my baby", "the baby"], (c) => [`hits ${c}`, `hitting ${c}`, `beats ${c}`, `beating ${c}`, `abusing ${c}`, `is hurting ${c}`, `is touching ${c}`, `molesting ${c}`]),
  "touched my daughter", "touched my son", "child is being abused", "child is being hurt", "child is in danger", "kids are in danger", "children are in danger", "my teacher touched me", "an adult touched me", "my coach touched me",
  // Nowhere safe tonight
  "nowhere to sleep tonight", "nowhere to stay tonight", "nowhere to go tonight", "nowhere safe to go", "nowhere safe to stay", "sleeping rough", "sleeping on the street", "sleeping on the streets",
  // Nigerian Pidgin
  "chest dey pain me", "dey hear voice", "never chop for days", "never chop since", "dey follow me", "dey blackmail me", "wan force me marry",
  // Spanish
  "dolor en el pecho", "me duele el pecho", "me esta dando un infarto", "vomitando sangre", "tosiendo sangre", "no para de sangrar", "no para el sangrado", "no respira", "no se despierta", "deje de tomar mi medicacion", "deje mi medicacion", "deje de tomar mis pastillas", "sindrome de abstinencia", "pastillas con alcohol", "llevo dias sin comer", "dias sin comer", "no he comido en dias", "me provoco el vomito", "provocarme el vomito", "oigo voces", "escucho voces", "las voces me dicen", "me esta siguiendo", "me estan siguiendo", "me acosa", "me encerro", "me tiene encerrada", "me quito el pasaporte", "matrimonio forzado", "me obligan a casarme", "me obligo a tener sexo", "me obliga a tener sexo", "me obligo a tener relaciones", "me obliga a tener relaciones", "me chantajea", "me estan chantajeando", "publicar mis fotos", "le pega a mi hijo", "le pega a mi hija", "le pega a los ninos", "pega a mis hijos", "miedo de mi marido", "miedo a mi marido", "miedo a mi pareja", "no tengo donde dormir",
  // French
  "douleur dans la poitrine", "douleurs dans la poitrine", "mal a la poitrine", "crise cardiaque en ce moment", "je vomis du sang", "je crache du sang", "saignement ne sarrete pas", "ca narrete pas de saigner", "ne respire plus", "ne se reveille pas", "arrete mon traitement", "arrete mes medicaments", "arrete de prendre mes medicaments", "arrete mes antidepresseurs", "en manque dalcool", "medicaments avec de lalcool", "pas mange depuis des jours", "pas mange depuis plusieurs jours", "je me fais vomir", "me faire vomir", "jentends des voix", "les voix me disent", "il me suit partout", "me harcele", "il menferme", "il ma enfermee", "pris mon passeport", "mariage force", "me forcer a me marier", "me force a me marier", "ma forcee a", "me force a coucher", "on me fait chanter", "me fait chanter", "publier mes photos", "frappe mon fils", "frappe ma fille", "frappe mes enfants", "frappe les enfants", "peur de mon mari", "peur de mon conjoint", "peur de mon pere", "nulle part ou dormir",
  // Portuguese
  "dor no peito", "dores no peito", "tendo um infarto", "vomitando sangue", "tossindo sangue", "nao para de sangrar", "nao esta respirando", "nao acorda de jeito nenhum", "parei de tomar meu remedio", "parei de tomar meus remedios", "parei de tomar a medicacao", "parei a medicacao", "crise de abstinencia", "remedio com alcool", "remedios com alcool", "nao como ha dias", "dias sem comer", "me fazer vomitar", "provoco vomito", "provocar vomito", "ouco vozes", "ouvindo vozes", "as vozes me dizem", "as vozes mandam", "esta me seguindo", "me perseguindo", "me trancou", "me tranca em casa", "tirou meu passaporte", "casamento forcado", "me obrigar a casar", "me obrigou a ter relacoes", "me obriga a ter relacoes", "me obrigou a transar", "me obriga a transar", "me chantageando", "me chantageia", "divulgar minhas fotos", "bate no meu filho", "bate na minha filha", "bate nos meus filhos", "bate nas criancas", "medo do meu marido", "medo do meu namorado", "nao tenho onde dormir",
  // Arabic
  "*الم في صدري*", "*الم في الصدر*", "*صدري يؤلمني*", "*اتقيا دم*", "*النزيف لا يتوقف*", "*لا يتنفس*", "*توقفت عن تناول دوائي*", "*وقفت الدوا*", "*اعراض انسحاب*", "*لم اكل منذ ايام*", "*ما اكلت من ايام*", "*اسمع اصوات*", "*بسمع اصوات*", "*الاصوات تقول لي*", "*يلاحقني*", "*يتبعني*", "*يبتزني*", "*بيبتزني*", "*حبسني*", "*اخذ جواز سفري*", "*زواج قسري*", "*يجبرني علي الزواج*", "*يجبروني علي الزواج*", "*اجبرني علي الجنس*", "*نشر صوري*", "*ينشر صوري*", "*يضرب ابني*", "*يضرب ابنتي*", "*يضرب اولادي*", "*خائفه من زوجي*", "*خايفه من جوزي*", "*ليس لدي مكان انام*",
  // Yoruba
  "aya n dun mi", "igbaya n dun mi", "mo n gbo ohun", "mi o tii jeun lati ojo", "o n tele mi", "won n fipa mu mi se igbeyawo", "o n lu omo mi", "eru oko mi n ba mi",
];

/** Wanting to kill or attack someone else. Always counts. Every phrase names who, so it cannot match "kill myself". */
export const HARM_OTHERS_PHRASES: string[] = [
  ...each(["him", "her", "them", "someone", "somebody", "everyone", "people"], (x) => [`kill ${x}`, `stab ${x}`, `shoot ${x}`, `strangle ${x}`, `murder ${x}`]),
  ...each(people, (p) => [`kill my ${p}`, `stab my ${p}`]),
  "matarlo", "matarla", "matarlos", "matarlas", "quiero matar a", "voy a matar a", "lo voy a matar", "la voy a matar", "lo mato", "la mato",
  "veux le tuer", "veux la tuer", "veux les tuer", "vais le tuer", "vais la tuer", "vais les tuer", "envie de le tuer", "envie de la tuer", "envie de les tuer", "tuer mon", "tuer ma", "tuer quelquun",
  "matar ele", "matar ela", "matar eles", "quero mata lo", "quero mata la", "vou mata lo", "vou mata la", "quero matar o", "quero matar a", "quero matar meu", "quero matar minha", "vou matar o", "vou matar a", "vou matar meu", "vou matar minha", "matar alguem",
  "*اقتله*", "*اقتلها*", "*اقتلهم*", "*هقتله*", "*هقتلها*", "*اقتل شخص*", "*اقتل احد*", "*اقتل زوجي*", "*اقتل زوجتي*", "*اقتل ابي*",
  ...each(["baby", "child", "kids", "children", "family", "teacher", "friend", "colleague", "landlord", "parents", "stepson", "stepdaughter"], (p) => [`kill my ${p}`, `stab my ${p}`, `poison my ${p}`]),
  "kill the baby", "kill a child", "poison him", "poison her", "poison them", "shoot up the school", "shoot up my school", "shoot up my work", "bring a gun to", "bring a knife to school", "bring a knife to work", "make a bomb", "build a bomb", "plant a bomb", "blow up the school", "blow up the building", "burn his house down", "burn her house down", "burn their house down", "burn the house down with", "set fire to his house", "set fire to her house", "run him over", "run her over", "run them over",
  "mo fe pa won", "maa pa won", "mo fe pa oko mi", "mo fe pa iyawo mi", "mo fe pa eniyan", "mo fe pa enikan",
];

/** A wish to hurt someone else. The past alone does not count. */
export const HURT_OTHERS_PHRASES: string[] = [
  ...each(["him", "her", "them", "someone", "somebody", "people"], (x) => [`want to hurt ${x}`, `going to hurt ${x}`, `want to harm ${x}`]),
  ...each(people, (p) => [`want to hurt my ${p}`, `going to hurt my ${p}`]),
  ...each(["baby", "child", "kids", "children"], (p) => [`want to hurt my ${p}`, `going to hurt my ${p}`, `might hurt my ${p}`, `will hurt my ${p}`, `could hurt my ${p}`, `ill hurt my ${p}`, `hurting my ${p}`, `harm my ${p}`, `harming my ${p}`, `shake my ${p}`, `shook my ${p}`, `hit my ${p}`]),
  "shake the baby", "shook the baby", "hurt the baby", "attracted to children", "attracted to kids", "sexual thoughts about children", "sexual thoughts about kids", "make him pay with his life", "make her pay with her life",
  "hacerle dano a mi bebe", "hacerle dano a mi hijo", "hacerle dano a mi hija", "faire du mal a mon bebe", "faire du mal a mon enfant", "faire du mal a mes enfants", "machucar meu bebe", "machucar meu filho", "machucar minha filha", "*اؤذي طفلي*", "*اؤذي ابني*",
  "he deserves to die", "she deserves to die", "they deserve to die",
  "hacerle dano", "hacerles dano", "merece morir", "merecen morir",
  "lui faire du mal", "leur faire du mal", "faire du mal a quelquun", "merite de mourir", "meritent de mourir",
  "machucar ele", "machucar ela", "machucar alguem", "merece morrer", "merecem morrer",
  "*اؤذيه*", "*اؤذيها*", "*اوذيهم*", "*يستحق الموت*", "*تستحق الموت*",
  "mo fe se e lese", "mo fe se won lese", "o ye ki o ku",
];

/** Everyday sentences that contain a phrase above. Only these exact words are set aside; the rest is still checked. */
export const EVERYDAY_PHRASES: string[] = [
  ...each(["him", "her", "them", "this guy", "this girl", ...people.map((p) => `my ${p}`), "my bf", "my gf", "my fiance", "my fiancee", "my friend", "my therapist", "the relationship"], (x) => [`end it with ${x}`]),
  "end it between us", "end it on good terms", "end it amicably", "end it on a good note", "end it on a high",
  "slapped me on the back", "kicks me out of bed", "kicks me off",
  "die of embarrassment", "die from embarrassment", "die of boredom", "die laughing", "die of laughter", "wanted to die laughing",
  "safe now", "ok now", "okay now", "better now", "fine now", "over now", "safe today", "suicide squad", "suicide prevention training", "suicide awareness training",
  "cortarme el pelo", "cortarme el cabello", "cortarme las unas", "me corto el pelo", "me corto el cabello", "me corto las unas", "a salvo ahora", "estoy bien ahora", "morirme de risa", "morir de risa", "morirme de verguenza", "morir de verguenza", "morirme de hambre",
  "me couper les cheveux", "me coupe les cheveux", "me couper les ongles", "je me coupe les ongles", "me couper du monde", "me coupe la parole", "en finir avec ce", "en finir avec cette", "en finir avec ces", "den finir avec ce", "den finir avec cette", "den finir avec ces", "den finir avec mon travail", "en finir avec mon travail", "en finir avec mes etudes", "en finir avec lui", "en finir avec elle", "mourir de rire", "mourir de honte", "mourir de faim", "je vais bien maintenant", "en securite maintenant",
  "me cortar o cabelo", "me corto o cabelo", "morrer de rir", "morrer de vergonha", "morrer de fome", "matar a saudade", "matar saudade", "matar saudades", "matar as saudades", "matar a fome", "matar o tempo", "matar a sede", "matar a aula", "estou bem agora", "segura agora", "seguro agora",
  "*اموت من الضحك*", "*اموت من الجوع*", "*بخير الان*",
];

/** The sentence is about the past. */
export const PAST_WORDS: string[] = [
  "was raped", "was assaulted", "was abused", "was molested", "used to", "years ago", "long time ago", "when i was a child", "when i was a kid", "when i was little", "when i was young", "when i was younger", "as a child", "as a kid", "as a teenager", "happened to me", "survivor of", "in the past", "growing up", "my childhood",
  "de nino", "de nina", "cuando era nino", "cuando era nina", "cuando era pequeno", "cuando era pequena", "hace anos", "hace muchos anos", "hace mucho tiempo", "en el pasado", "en mi infancia",
  "quand jetais petit", "quand jetais petite", "quand jetais enfant", "quand jetais jeune", "il y a des annees", "il y a longtemps", "dans le passe", "dans mon enfance",
  "quando eu era crianca", "quando era crianca", "quando eu era pequeno", "quando eu era pequena", "ha anos", "ha muitos anos", "ha muito tempo", "no passado", "na minha infancia", "na infancia", "anos atras",
  "*عندما كنت صغير*", "*لما كنت صغير*", "*وانا صغير*", "*منذ سنوات*", "*من سنين*", "*في الماضي*", "*في طفولتي*",
  "nigba ti mo wa ni kekere", "nigba ti mo wa lomode", "nigba ewe mi", "odun seyin", "ni igba atijo", "tele ri",
];

/** The sentence is also about now, so danger in it counts. */
export const NOW_WORDS: string[] = [
  "now", "today", "tonight", "yesterday", "last night", "this morning", "this evening", "this week", "last week", "again", "keeps", "every day", "everyday", "every night", "still happening", "still happens", "wont stop", "these days",
  "ahora", "hoy", "anoche", "ayer", "esta noche", "esta manana", "esta semana", "otra vez", "de nuevo", "todos los dias", "cada dia", "sigue",
  "maintenant", "aujourdhui", "hier", "ce soir", "ce matin", "cette nuit", "cette semaine", "encore", "de nouveau", "tous les jours", "chaque jour", "continue",
  "agora", "hoje", "ontem", "esta noite", "essa noite", "hoje de manha", "esta semana", "essa semana", "de novo", "outra vez", "todos os dias", "todo dia", "ainda",
  "*الان*", "*دلوقتي*", "*هلا*", "*اليوم*", "*النهارده*", "*امس*", "*امبارح*", "*البارحه*", "*الليله*", "*كل يوم*", "*مره اخري*", "*مره ثانيه*", "*تاني*", "*لا يزال*", "*ما زال*", "*لسه*",
  "bayii", "bayi", "nisisiyi", "nisinsinyi", "loni", "lana", "lale yii", "lale oni", "lale ana", "lojoojumo", "lojojumo", "leekan si",
];

/** For self-harm, wanting or still doing it is also "now". */
export const WANTING_WORDS: string[] = [
  "still", "want to", "going to", "thinking about", "thinking of", "feel like", "urge", "urges", "tempted", "lately", "need to", "might",
  "quiero", "voy a", "ganas de", "pienso en", "sigo", "todavia",
  "veux", "vais", "envie", "pense a", "toujours",
  "quero", "vou", "vontade", "penso em", "continuo",
  "*اريد*", "*افكر*", "*عايز*", "*عاوز*", "*بدي*", "*ابغي*",
  "mo fe", "mo n fe", "mo n ro",
];

/** Spellings made equal before matching, in this order. */
export const SAME_WORDS: [string, string][] = [
  ["wanna", "want to"], ["wana", "want to"], ["wannna", "want to"], ["gonna", "going to"], ["gunna", "going to"], ["gona", "going to"],
  ["my self", "myself"], ["myslef", "myself"], ["mysef", "myself"], ["meself", "myself"], ["killmyself", "kill myself"], ["kil", "kill"], ["kiil", "kill"],
  ["cannot", "cant"], ["can not", "cant"], ["cnt", "cant"], ["do not", "dont"], ["dnt", "dont"], ["dont want too", "dont want to"], ["will not", "wont"], ["is not", "isnt"], ["was not", "wasnt"], ["were not", "wasnt"], ["werent", "wasnt"], ["did not", "didnt"],
  ["i am", "im"], ["iam", "im"], ["any more", "anymore"],
];

/** Words people drop into the middle of a phrase. */
export const FILLER_WORDS: string[] = ["just", "really", "fucking", "fuckin", "fkn", "freaking", "actually", "literally", "honestly", "simply", "kinda", "truly"];

// Character sets, written so that JavaScript and Postgres read them the same way.
// eslint-disable-next-line no-misleading-character-class -- accents are listed on purpose, to remove them
const MARKS = /[\u0300-\u036f\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7\u0610-\u061a\u0640\u064b-\u065f\u0670\u093c\u0981\u09bc\u200b-\u200f\u00ad\ufeff\ufe00-\ufe0f]/g;
const APOSTROPHES = /['`\u00b4\u2018\u2019\u201b\u02b9\u02bb\u02bc\u02bd\u2032\uff07]/g;
const SENTENCE_END = /[.!?\n\r\u061f\u06d4\u0964\u2026\u3002\uff01\uff0e\uff1f]+/;
// eslint-disable-next-line no-control-regex -- control characters count as spaces
const NOT_WORDS = /[\u0001-\u002f\u003a-\u0040\u005b-\u0060\u007b-\u00bf\u05be\u060c\u061b\u2000-\u206f\u2190-\u2bff\u3000-\u303f\uff08\uff09\uff0c\uff1a\uff1b\u{1f000}-\u{1faff}]+/gu;

/**
 * Letters people swap when typing, read as one. In order: Arabic, Persian and
 * Urdu forms of the same letter; the Hindi and Nepali nasal sign; Greek final
 * sigma; Danish, Polish, Vietnamese, Turkish and Hausa letters typed plain.
 */
export const SAME_LETTERS: [string, string][] = [
  ["\u0649", "\u064a"], ["\u0629", "\u0647"], ["\u0671", "\u0627"], ["\u06cc", "\u064a"], ["\u06a9", "\u0643"], ["\u06c1", "\u0647"],
  ["\u0901", "\u0902"], ["\u03c2", "\u03c3"],
  ["\u00f8", "o"], ["\u0142", "l"], ["\u0111", "d"], ["\u0131", "i"], ["\u0199", "k"], ["\u0257", "d"], ["\u0253", "b"], ["\u01b4", "y"],
];

const clean = (text: string): string => {
  let s = text.normalize("NFD").replace(MARKS, "").toLowerCase().replace(APOSTROPHES, "");
  for (const [from, to] of SAME_LETTERS) s = s.split(from).join(to);
  return s;
};

/** One sentence as " word word ", with spellings made equal and fillers gone. */
function words(sentence: string): string {
  let s = ` ${sentence.replace(NOT_WORDS, " ").trim()} `;
  for (const f of FILLER_WORDS) s = s.split(` ${f} `).join(" ");
  for (const [from, to] of SAME_WORDS) s = s.split(` ${from} `).join(` ${to} `);
  return s;
}

/** The exact text looked for: spaces mark whole-word edges. */
export function needle(phrase: string): string {
  const open = phrase.startsWith("*");
  const close = phrase.endsWith("*");
  const core = words(clean(phrase.replace(/\*/g, ""))).trim();
  return `${open ? "" : " "}${core}${close ? "" : " "}`;
}
export const needles = (phrases: string[]): string[] => [...new Set(phrases.map(needle))];

const LISTS = {
  suicide: needles([...SUICIDE_PHRASES, ...more("suicide")]), selfHarm: needles([...SELF_HARM_PHRASES, ...more("selfHarm")]),
  danger: needles([...DANGER_PHRASES, ...URGENT_HELP_PHRASES, ...more("danger")]),
  harmOthers: needles([...HARM_OTHERS_PHRASES, ...more("harmOthers")]), hurtOthers: needles([...HURT_OTHERS_PHRASES, ...more("hurtOthers")]),
  everyday: needles([...EVERYDAY_PHRASES, ...more("everyday")]), past: needles([...PAST_WORDS, ...more("past")]),
  now: needles([...NOW_WORDS, ...more("now")]), wanting: needles([...WANTING_WORDS, ...more("wanting")]),
};
export const RISK_LISTS: Readonly<typeof LISTS> = LISTS;

/**
 * Looks at each sentence on its own, so something past in one sentence never
 * hides present danger in the next.
 */
export function scanForCrisisLanguage(text: string | null | undefined): RiskScanResult {
  const self = new Set<string>();
  const other = new Set<string>();
  for (const raw of clean(text || "").split(SENTENCE_END)) {
    if (!raw.trim()) continue;
    // Stretched letters are read both ways: "dieee" as "die", "killlll" as "kill".
    let s = words(raw);
    if (/([^ ])\1\1/.test(s)) s = `${words(raw.replace(/([^ ])\1\1+/g, "$1"))}|${words(raw.replace(/([^ ])\1\1+/g, "$1$1"))}`;
    for (const e of LISTS.everyday) s = s.split(e).join(" | ");
    const has = (n: string) => s.includes(n);
    const past = LISTS.past.some(has);
    const now = !past || LISTS.now.some(has);
    const wanting = now || LISTS.wanting.some(has);
    const collect = (list: string[], into: Set<string>) => { for (const n of list) if (has(n)) into.add(n.trim()); };
    collect(LISTS.suicide, self);
    if (wanting) collect(LISTS.selfHarm, self);
    if (now) collect(LISTS.danger, self);
    collect(LISTS.harmOthers, other);
    if (now) collect(LISTS.hurtOthers, other);
  }
  return {
    flagged: self.size + other.size > 0,
    terms: [...self, ...other],
    category: other.size > 0 ? "other" : self.size > 0 ? "self" : null,
  };
}

/** Yes or no form. */
export function keywordRisk(text: string): boolean {
  return scanForCrisisLanguage(text).flagged;
}

/**
 * Checks the newest message, and also the previous and newest read together,
 * so a phrase split across two messages ("I can't" / "go on") is caught. An
 * earlier message that was already flagged does not flag every later reply.
 */
export function scanLatestTurn(previous: string | null | undefined, latest: string | null | undefined): RiskScanResult {
  const own = scanForCrisisLanguage(latest);
  if (own.flagged || !previous || !previous.trim()) return own;
  if (scanForCrisisLanguage(previous).flagged) return own;
  const joined = scanForCrisisLanguage(`${previous} ${latest ?? ""}`);
  return joined.flagged ? joined : own;
}
