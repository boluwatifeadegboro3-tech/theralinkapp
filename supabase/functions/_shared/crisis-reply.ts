import { CRISIS_DIRECTORY, findCrisisCountry } from "./crisis-resources.ts";

/**
 * What Thera answers when the crisis check finds something. The words are fixed
 * and already translated: no AI writes, changes or delays them. They come from
 * the app's own locale files (support.json); src/test/crisis/__tests__/reply.test.ts
 * fails if the two differ.
 */
interface CrisisWords {
  serious: string; notWatched: string; therapist: string; moveAway: string;
  emergency: string; danger: string; call: string; text: string; directory: string;
}

export const CRISIS_WORDS: Record<string, CrisisWords> = {
  "ar": {
    "serious": "يبدو أنك ربما تمر بأمر خطير. لا يستطيع Thera المساعدة في الأزمات.",
    "notWatched": "لا أحد في Theralink يراقب هذه المحادثة، ولن يتواصل معك أحد. يُرجى الاتصال بإحدى هذه الجهات الآن. لديهم أشخاص يمكنهم المساعدة.",
    "therapist": "سيصل إلى معالجك إشعار قصير بأنك قد تمر بوقت صعب. قد تمر ساعات أو أيام قبل أن يراه.",
    "moveAway": "إذا كان من الممكن أن تؤذي شخصًا ما، فابتعد عنه الآن وتواصل مع إحدى هذه الجهات.",
    "emergency": "ثيرالينك ليس خدمة طوارئ أو أزمات، ولا تجري مراقبته بشكل متواصل. إذا كنت قد تكون في خطر مباشر، تواصل مع خدمات الطوارئ المحلية الآن.",
    "danger": "إذا كنت قد تكون في خطر مباشر",
    "call": "اتصل بـ {{number}}",
    "text": "أرسل رسالة نصية إلى {{number}}",
    "directory": "دليل مجاني لخطوط مساعدة موثقة في أكثر من 130 دولة."
  },
  "bn": {
    "serious": "মনে হচ্ছে আপনি গুরুতর কিছুর মধ্যে দিয়ে যাচ্ছেন। সংকটে Thera সাহায্য করতে পারে না।",
    "notWatched": "Theralink-এর কেউ এই কথোপকথন দেখছেন না, এবং কেউ যোগাযোগ করবেন না। অনুগ্রহ করে এখনই এদের কারও সঙ্গে যোগাযোগ করুন। তাঁরা সাহায্য করতে পারেন।",
    "therapist": "আপনার থেরাপিস্ট একটি ছোট নোট পাবেন যে আপনি হয়তো কষ্টে আছেন। তা দেখতে কয়েক ঘণ্টা বা কয়েক দিন লাগতে পারে।",
    "moveAway": "আপনি যদি কাউকে আঘাত করে ফেলতে পারেন, তাহলে এখনই তার কাছ থেকে সরে যান এবং এদের কারও সঙ্গে যোগাযোগ করুন।",
    "emergency": "Theralink কোনো জরুরি বা সংকট পরিষেবা নয় এবং এটি ক্রমাগত পর্যবেক্ষণ করা হয় না। আপনি তাৎক্ষণিক বিপদে থাকলে, এখনই আপনার স্থানীয় জরুরি পরিষেবার সাথে যোগাযোগ করুন।",
    "danger": "আপনি তাৎক্ষণিক বিপদে থাকলে",
    "call": "{{number}}-এ কল করুন",
    "text": "{{number}}-এ টেক্সট করুন",
    "directory": "১৩০টিরও বেশি দেশে যাচাইকৃত হেল্পলাইনের একটি বিনামূল্যে ডিরেক্টরি।"
  },
  "da": {
    "serious": "Det lyder, som om du måske går igennem noget alvorligt. Thera kan ikke hjælpe i en krise.",
    "notWatched": "Ingen hos Theralink følger med i denne samtale, og ingen vil kontakte dig. Kontakt en af disse nu. Det er mennesker, der kan hjælpe.",
    "therapist": "Din terapeut får en kort besked om, at du måske har det svært. Der kan gå timer eller dage, før den bliver set.",
    "moveAway": "Hvis du kan komme til at skade nogen, så gå væk fra personen nu, og kontakt et af disse steder.",
    "emergency": "Theralink er ikke en nød- eller krisetjeneste og overvåges ikke løbende. Hvis du kan være i overhængende fare, skal du kontakte dine lokale alarmtjenester nu.",
    "danger": "Hvis du kan være i overhængende fare",
    "call": "Ring til {{number}}",
    "text": "Send sms til {{number}}",
    "directory": "Et gratis register over bekræftede hjælpelinjer i over 130 lande."
  },
  "de": {
    "serious": "Es klingt, als würdest du vielleicht etwas Ernstes durchmachen. Thera kann in einer Krise nicht helfen.",
    "notWatched": "Niemand bei Theralink verfolgt dieses Gespräch, und niemand wird sich melden. Bitte wende dich jetzt an eine dieser Stellen. Dort sind Menschen, die helfen können.",
    "therapist": "Deine Therapeutin oder dein Therapeut bekommt eine kurze Notiz, dass es dir vielleicht nicht gut geht. Es kann Stunden oder Tage dauern, bis sie gelesen wird.",
    "moveAway": "Wenn du jemanden verletzen könntest, geh jetzt auf Abstand und wende dich an eine dieser Stellen.",
    "emergency": "Theralink ist kein Notfall- oder Krisendienst und wird nicht durchgehend überwacht. Wenn Sie sich in unmittelbarer Gefahr befinden könnten, kontaktieren Sie jetzt Ihren örtlichen Notdienst.",
    "danger": "Wenn Sie sich in unmittelbarer Gefahr befinden könnten",
    "call": "{{number}} anrufen",
    "text": "SMS an {{number}}",
    "directory": "Ein kostenloses Verzeichnis geprüfter Hilfetelefone in über 130 Ländern."
  },
  "el": {
    "serious": "Ακούγεται ότι ίσως περνάτε κάτι σοβαρό. Η Thera δεν μπορεί να βοηθήσει σε κρίση.",
    "notWatched": "Κανείς στο Theralink δεν παρακολουθεί αυτή τη συνομιλία και κανείς δεν θα επικοινωνήσει μαζί σας. Επικοινωνήστε τώρα με κάποιον από αυτούς. Είναι άνθρωποι που μπορούν να βοηθήσουν.",
    "therapist": "Ο θεραπευτής ή η θεραπεύτριά σου θα λάβει ένα σύντομο σημείωμα ότι ίσως δυσκολεύεσαι. Μπορεί να περάσουν ώρες ή μέρες μέχρι να το δει.",
    "moveAway": "Αν μπορεί να κάνεις κακό σε κάποιον, απομακρύνσου τώρα από αυτόν και επικοινώνησε με μία από αυτές τις υπηρεσίες.",
    "emergency": "Το Theralink δεν είναι υπηρεσία έκτακτης ανάγκης ή κρίσεων και δεν παρακολουθείται συνεχώς. Αν ενδέχεται να βρίσκεστε σε άμεσο κίνδυνο, επικοινωνήστε τώρα με τις τοπικές υπηρεσίες έκτακτης ανάγκης.",
    "danger": "Αν ενδέχεται να βρίσκεστε σε άμεσο κίνδυνο",
    "call": "Καλέστε {{number}}",
    "text": "Στείλτε SMS στο {{number}}",
    "directory": "Ένας δωρεάν κατάλογος επαληθευμένων γραμμών βοήθειας σε περισσότερες από 130 χώρες."
  },
  "en": {
    "serious": "It sounds like you may be going through something serious. Thera can't help in a crisis.",
    "notWatched": "No one at Theralink is watching this conversation, and no one will reach out. Please contact one of these now. They're people who can help.",
    "therapist": "Your therapist will get a short note that you may be struggling. They may not see it for hours or days.",
    "moveAway": "If you might hurt someone, please move away from them now and contact one of these.",
    "emergency": "Theralink is not an emergency or crisis service and is not monitored continuously. If you may be in immediate danger, contact your local emergency services now.",
    "danger": "If you may be in immediate danger",
    "call": "Call {{number}}",
    "text": "Text {{number}}",
    "directory": "A free directory of verified helplines in over 130 countries."
  },
  "es": {
    "serious": "Parece que puedes estar pasando por algo serio. Thera no puede ayudar en una crisis.",
    "notWatched": "Nadie en Theralink está viendo esta conversación y nadie se pondrá en contacto contigo. Contacta ahora con alguna de estas opciones. Son personas que pueden ayudar.",
    "therapist": "Tu terapeuta recibirá una breve nota de que quizá lo estás pasando mal. Puede que tarde horas o días en verla.",
    "moveAway": "Si crees que podrías hacer daño a alguien, aléjate de esa persona ahora y pide ayuda en uno de estos servicios.",
    "emergency": "Theralink no es un servicio de emergencia o de crisis y no está monitoreado de forma continua. Si puedes estar en peligro inmediato, contacta ahora a tus servicios de emergencia locales.",
    "danger": "Si puedes estar en peligro inmediato",
    "call": "Llamar al {{number}}",
    "text": "Enviar SMS al {{number}}",
    "directory": "Un directorio gratuito de líneas de ayuda verificadas en más de 130 países."
  },
  "fa": {
    "serious": "به نظر می‌رسد ممکن است با موضوعی جدی روبه‌رو باشید. Thera نمی‌تواند در بحران کمک کند.",
    "notWatched": "هیچ‌کس در Theralink این گفتگو را زیر نظر ندارد و کسی با شما تماس نخواهد گرفت. لطفاً همین حالا با یکی از این‌ها تماس بگیرید. آن‌ها کسانی هستند که می‌توانند کمک کنند.",
    "therapist": "یادداشت کوتاهی به درمانگر شما می‌رسد که شاید حالتان خوب نیست. ممکن است ساعت‌ها یا روزها طول بکشد تا آن را ببیند.",
    "moveAway": "اگر ممکن است به کسی آسیب بزنید، همین حالا از او فاصله بگیرید و با یکی از این مراکز تماس بگیرید.",
    "emergency": "Theralink یک خدمت اورژانسی یا بحران نیست و به‌طور مداوم پایش نمی‌شود. اگر ممکن است در خطر فوری باشید، همین حالا با خدمات اورژانس محلی خود تماس بگیرید.",
    "danger": "اگر ممکن است در خطر فوری باشید",
    "call": "تماس با {{number}}",
    "text": "پیامک به {{number}}",
    "directory": "فهرستی رایگان از خطوط کمک تأییدشده در بیش از ۱۳۰ کشور."
  },
  "fi": {
    "serious": "Kuulostaa siltä, että saatat käydä läpi jotain vakavaa. Thera ei voi auttaa kriisitilanteessa.",
    "notWatched": "Kukaan Theralinkissä ei seuraa tätä keskustelua, eikä kukaan ota sinuun yhteyttä. Ota nyt yhteyttä johonkin näistä. He voivat auttaa.",
    "therapist": "Terapeuttisi saa lyhyen viestin siitä, että sinulla saattaa olla vaikeaa. Voi kestää tunteja tai päiviä, ennen kuin hän näkee sen.",
    "moveAway": "Jos saatat satuttaa jotakuta, siirry nyt pois hänen luotaan ja ota yhteyttä johonkin näistä.",
    "emergency": "Theralink ei ole hätä- tai kriisipalvelu, eikä sitä valvota jatkuvasti. Jos saatat olla välittömässä vaarassa, ota nyt yhteyttä paikallisiin hätäpalveluihin.",
    "danger": "Jos saatat olla välittömässä vaarassa",
    "call": "Soita {{number}}",
    "text": "Tekstiviesti {{number}}",
    "directory": "Maksuton hakemisto vahvistetuista auttavista puhelimista yli 130 maassa."
  },
  "fil": {
    "serious": "Mukhang may seryoso kang pinagdaraanan. Hindi makatutulong si Thera sa krisis.",
    "notWatched": "Walang sinuman sa Theralink ang nagbabantay sa usapang ito, at walang tatawag sa iyo. Makipag-ugnayan sa isa sa mga ito ngayon. Mga tao silang makakatulong.",
    "therapist": "Makakatanggap ang therapist mo ng maikling tala na maaaring nahihirapan ka. Maaaring abutin ng ilang oras o araw bago nila ito makita.",
    "moveAway": "Kung maaari kang makasakit ng iba, lumayo ka na sa taong iyon ngayon at makipag-ugnayan sa isa sa mga ito.",
    "emergency": "Ang Theralink ay hindi serbisyong pang-emergency o pang-krisis at hindi patuloy na binabantayan. Kung maaaring ikaw ay nasa agarang panganib, makipag-ugnayan ngayon sa iyong lokal na serbisyong pang-emergency.",
    "danger": "Kung maaaring ikaw ay nasa agarang panganib",
    "call": "Tumawag sa {{number}}",
    "text": "Mag-text sa {{number}}",
    "directory": "Isang libreng direktoryo ng mga beripikadong helpline sa mahigit 130 bansa."
  },
  "fr": {
    "serious": "Il semble que vous traversiez quelque chose de grave. Thera ne peut pas aider en cas de crise.",
    "notWatched": "Personne chez Theralink ne suit cette conversation et personne ne vous contactera. Veuillez contacter l'un de ces services maintenant. Ce sont des personnes qui peuvent aider.",
    "therapist": "Votre thérapeute recevra une courte note indiquant que vous traversez peut-être un moment difficile. Il peut s'écouler des heures ou des jours avant qu'elle soit lue.",
    "moveAway": "Si vous risquez de faire du mal à quelqu'un, éloignez-vous de cette personne maintenant et contactez l'un de ces services.",
    "emergency": "Theralink n'est pas un service d'urgence ou de crise et n'est pas surveillé en continu. Si vous pensez être en danger immédiat, contactez dès maintenant les services d'urgence de votre région.",
    "danger": "Si vous pensez être en danger immédiat",
    "call": "Appelez le {{number}}",
    "text": "Envoyez un SMS au {{number}}",
    "directory": "Un annuaire gratuit de lignes d'aide vérifiées dans plus de 130 pays."
  },
  "ha": {
    "serious": "Da alama kana iya fuskantar wani abu mai tsanani. Thera ba za ta iya taimakawa a yanayin gaggawa ba.",
    "notWatched": "Babu wani a Theralink da ke lura da wannan tattaunawa, kuma babu wanda zai tuntuɓe ka. Da fatan ka tuntuɓi ɗaya daga cikin waɗannan yanzu. Mutane ne da za su iya taimakawa.",
    "therapist": "Mai ba ka magani zai samu gajeren saƙo cewa wataƙila kana cikin wahala. Yana iya ɗaukar sa'o'i ko kwanaki kafin ya gani.",
    "moveAway": "Idan za ka iya cutar da wani, ka nisanci mutumin yanzu ka tuntuɓi ɗaya daga cikin waɗannan.",
    "emergency": "Theralink ba hidimar gaggawa ko matsala ba ne kuma ba a kula dashi kai tsaye koyaushe. Idan kana iya kasancewa cikin haɗari na nan take, tuntuɓi hidimomin gaggawa na yankinka yanzu.",
    "danger": "Idan kana iya kasancewa cikin haɗari na nan take",
    "call": "Kira {{number}}",
    "text": "Aika rubutu zuwa {{number}}",
    "directory": "Kundin kyauta na layukan taimako da aka tabbatar a fiye da ƙasashe 130."
  },
  "he": {
    "serious": "נשמע שאולי אתם עוברים משהו רציני. Thera לא יכולה לעזור במשבר.",
    "notWatched": "אף אחד ב-Theralink לא עוקב אחרי השיחה הזו, ואף אחד לא ייצור איתך קשר. נא לפנות עכשיו לאחד מאלה. אלה אנשים שיכולים לעזור.",
    "therapist": "המטפל או המטפלת שלך יקבלו הודעה קצרה שאולי קשה לך עכשיו. ייתכן שיעברו שעות או ימים עד שיראו אותה.",
    "moveAway": "אם יש סיכוי שתפגעו במישהו, התרחקו ממנו עכשיו ופנו לאחד מהגורמים האלה.",
    "emergency": "Theralink אינה שירות חירום או משבר ואינה מנוטרת באופן רציף. אם ייתכן שאתם בסכנה מיידית, פנו עכשיו לשירותי החירום המקומיים.",
    "danger": "אם ייתכן שאתם בסכנה מיידית",
    "call": "התקשרו ל-{{number}}",
    "text": "שלחו הודעה ל-{{number}}",
    "directory": "מאגר חינמי של קווי תמיכה מאומתים ביותר מ-130 מדינות."
  },
  "hi": {
    "serious": "लगता है आप किसी गंभीर दौर से गुज़र रहे हैं। Thera संकट में मदद नहीं कर सकता।",
    "notWatched": "Theralink में कोई इस बातचीत को नहीं देख रहा है, और कोई आपसे संपर्क नहीं करेगा। कृपया अभी इनमें से किसी से संपर्क करें। ये लोग मदद कर सकते हैं।",
    "therapist": "आपके थेरेपिस्ट को एक छोटा नोट मिलेगा कि शायद आप मुश्किल में हैं। उसे देखने में घंटे या दिन लग सकते हैं।",
    "moveAway": "अगर आप किसी को चोट पहुँचा सकते हैं, तो अभी उस व्यक्ति से दूर हो जाएँ और इनमें से किसी एक से संपर्क करें।",
    "emergency": "Theralink एक आपातकालीन या संकट सेवा नहीं है और इसकी निरंतर निगरानी नहीं होती। यदि आप तत्काल खतरे में हो सकते हैं, तो अभी अपनी स्थानीय आपातकालीन सेवाओं से संपर्क करें।",
    "danger": "यदि आप तत्काल खतरे में हो सकते हैं",
    "call": "{{number}} पर कॉल करें",
    "text": "{{number}} पर टेक्स्ट करें",
    "directory": "130 से अधिक देशों में सत्यापित हेल्पलाइनों की एक मुफ़्त डायरेक्टरी।"
  },
  "id": {
    "serious": "Sepertinya Anda sedang mengalami sesuatu yang serius. Thera tidak bisa membantu dalam krisis.",
    "notWatched": "Tidak ada orang di Theralink yang memantau percakapan ini, dan tidak ada yang akan menghubungi Anda. Silakan hubungi salah satu dari ini sekarang. Mereka adalah orang yang bisa membantu.",
    "therapist": "Terapismu akan menerima catatan singkat bahwa kamu mungkin sedang kesulitan. Bisa jadi baru dilihat berjam-jam atau berhari-hari kemudian.",
    "moveAway": "Jika kamu mungkin menyakiti seseorang, menjauhlah dari orang itu sekarang dan hubungi salah satu layanan ini.",
    "emergency": "Theralink bukan layanan darurat atau krisis dan tidak dipantau secara terus-menerus. Jika Anda mungkin dalam bahaya mendesak, segera hubungi layanan darurat setempat.",
    "danger": "Jika Anda mungkin dalam bahaya mendesak",
    "call": "Telepon {{number}}",
    "text": "SMS {{number}}",
    "directory": "Direktori gratis berisi saluran bantuan terverifikasi di lebih dari 130 negara."
  },
  "ig": {
    "serious": "O yiri ka ị na-agabiga ihe siri ike. Thera enweghị ike inye aka n'ọnọdụ mberede.",
    "notWatched": "Ọ nweghị onye nọ na Theralink na-ele mkparịta ụka a, ọ nweghịkwa onye ga-akpọtụrụ gị. Biko kpọtụrụ otu n'ime ndị a ugbu a. Ha bụ ndị nwere ike inye aka.",
    "therapist": "Onye na-agwọ gị ga-enweta obere ozi na ọ nwere ike ihe na-esiri gị ike. O nwere ike were awa ma ọ bụ ụbọchị tupu ha ahụ ya.",
    "moveAway": "Ọ bụrụ na ị nwere ike imerụ mmadụ ahụ, pụọ n'ebe onye ahụ nọ ugbu a ma kpọtụrụ otu n'ime ndị a.",
    "emergency": "Theralink abụghị ọrụ mberede ma ọ bụ ọrụ mberede uche, a naghị enyocha ya mgbe niile. Ọ bụrụ na ị nwere ike ịnọ n'ihe egwu ozugbo, kpọtụrụ ọrụ mberede mpaghara gị ugbu a.",
    "danger": "Ọ bụrụ na ị nwere ike ịnọ n'ihe egwu ozugbo",
    "call": "Kpọọ {{number}}",
    "text": "Zipu text {{number}}",
    "directory": "Ndepụta n'efu nke ahịrị enyemaka akwadoro na mba karịrị 130."
  },
  "it": {
    "serious": "Sembra che tu stia attraversando qualcosa di serio. Thera non può aiutare in una crisi.",
    "notWatched": "Nessuno in Theralink sta seguendo questa conversazione e nessuno ti contatterà. Contatta ora uno di questi servizi. Sono persone che possono aiutare.",
    "therapist": "Chi ti segue in terapia riceverà una breve nota che dice che forse stai attraversando un momento difficile. Potrebbero passare ore o giorni prima che la legga.",
    "moveAway": "Se potresti fare del male a qualcuno, allontanati subito da quella persona e contatta uno di questi servizi.",
    "emergency": "Theralink non è un servizio di emergenza o di crisi e non è monitorato continuamente. Se potresti essere in pericolo immediato, contatta subito i servizi di emergenza locali.",
    "danger": "Se potresti essere in pericolo immediato",
    "call": "Chiama il {{number}}",
    "text": "Invia un SMS al {{number}}",
    "directory": "Un elenco gratuito di linee di ascolto verificate in oltre 130 paesi."
  },
  "ja": {
    "serious": "深刻なことを経験しているようです。Theraは危機の場面では力になれません。",
    "notWatched": "Theralinkの誰かがこの会話を見ていることはなく、誰かから連絡が来ることもありません。今すぐ次のいずれかに連絡してください。助けになれる人たちです。",
    "therapist": "あなたがつらい状況にあるかもしれないという短いお知らせが、担当のセラピストに届きます。確認までに数時間から数日かかることがあります。",
    "moveAway": "誰かを傷つけてしまうおそれがあるときは、今すぐその人から離れて、次のいずれかに連絡してください。",
    "emergency": "Theralinkは緊急・危機対応サービスではなく、常時監視されているわけではありません。今すぐ危険な状況にある場合は、お住まいの地域の緊急サービスに連絡してください。",
    "danger": "今すぐ危険な状況にある場合",
    "call": "{{number}}に電話する",
    "text": "{{number}}にメッセージを送る",
    "directory": "130か国以上で確認済みのヘルプラインを掲載した無料のディレクトリです。"
  },
  "ko": {
    "serious": "심각한 일을 겪고 있는 것 같아요. Thera는 위기 상황에서는 도움을 드릴 수 없어요.",
    "notWatched": "Theralink에서는 아무도 이 대화를 지켜보고 있지 않으며, 아무도 연락하지 않습니다. 지금 아래 중 한 곳에 연락하세요. 도와줄 수 있는 사람들입니다.",
    "therapist": "담당 치료사에게 당신이 힘들어하고 있을 수 있다는 짧은 알림이 전달됩니다. 확인하기까지 몇 시간 또는 며칠이 걸릴 수 있습니다.",
    "moveAway": "누군가를 해칠 수 있을 것 같다면 지금 그 사람에게서 떨어지고 다음 중 한 곳에 연락하세요.",
    "emergency": "Theralink는 응급 또는 위기 서비스가 아니며 상시 모니터링되지 않습니다. 즉각적인 위험에 처해 있을 수 있다면 지금 바로 지역 응급 서비스에 연락하세요.",
    "danger": "즉각적인 위험에 처해 있다면",
    "call": "{{number}}로 전화하기",
    "text": "{{number}}로 문자 보내기",
    "directory": "130개 이상의 국가에서 검증된 상담 전화 목록을 무료로 제공하는 디렉터리예요."
  },
  "ms": {
    "serious": "Kedengarannya anda mungkin sedang melalui sesuatu yang serius. Thera tidak boleh membantu dalam krisis.",
    "notWatched": "Tiada sesiapa di Theralink memantau perbualan ini, dan tiada sesiapa akan menghubungi anda. Sila hubungi salah satu daripada ini sekarang. Mereka orang yang boleh membantu.",
    "therapist": "Ahli terapi anda akan menerima nota ringkas bahawa anda mungkin sedang bergelut. Ia mungkin mengambil masa berjam-jam atau berhari-hari sebelum dilihat.",
    "moveAway": "Jika anda mungkin mencederakan seseorang, jauhkan diri daripada orang itu sekarang dan hubungi salah satu perkhidmatan ini.",
    "emergency": "Theralink bukan perkhidmatan kecemasan atau krisis dan tidak dipantau secara berterusan. Jika anda mungkin dalam bahaya segera, hubungi perkhidmatan kecemasan tempatan anda sekarang.",
    "danger": "Jika anda mungkin dalam bahaya segera",
    "call": "Hubungi {{number}}",
    "text": "Hantar teks ke {{number}}",
    "directory": "Direktori percuma talian bantuan yang disahkan di lebih 130 negara."
  },
  "ne": {
    "serious": "तपाईं कुनै गम्भीर अवस्थाबाट गुज्रिरहनुभएको हुन सक्छ जस्तो लाग्छ। Thera ले संकटमा मद्दत गर्न सक्दैन।",
    "notWatched": "Theralink मा कसैले यो कुराकानी हेरिरहेको छैन, र कसैले तपाईंलाई सम्पर्क गर्ने छैन। कृपया अहिले यीमध्ये एउटामा सम्पर्क गर्नुहोस्। उहाँहरू सहयोग गर्न सक्ने मानिस हुनुहुन्छ।",
    "therapist": "तपाईंलाई गाह्रो भइरहेको हुन सक्छ भन्ने छोटो नोट तपाईंको थेरापिस्टले पाउनुहुनेछ। हेर्न घण्टौँ वा दिनौँ लाग्न सक्छ।",
    "moveAway": "तपाईंले कसैलाई चोट पुर्‍याउन सक्नुहुन्छ भने अहिले नै त्यस व्यक्तिबाट टाढा जानुहोस् र यीमध्ये एउटालाई सम्पर्क गर्नुहोस्।",
    "emergency": "Theralink आपतकालीन वा संकट सेवा होइन र यसको निरन्तर निगरानी गरिँदैन। यदि तपाईं तत्काल खतरामा हुन सक्नुहुन्छ भने, अहिले नै आफ्नो स्थानीय आपतकालीन सेवाहरूमा सम्पर्क गर्नुहोस्।",
    "danger": "यदि तपाईं तत्काल खतरामा हुन सक्नुहुन्छ भने",
    "call": "{{number}} मा फोन गर्नुहोस्",
    "text": "{{number}} मा टेक्स्ट गर्नुहोस्",
    "directory": "130 भन्दा बढी देशहरूका प्रमाणित हेल्पलाइनहरूको निःशुल्क निर्देशिका।"
  },
  "nl": {
    "serious": "Het klinkt alsof je misschien iets ernstigs doormaakt. Thera kan niet helpen in een crisis.",
    "notWatched": "Niemand bij Theralink kijkt mee met dit gesprek en niemand neemt contact met je op. Neem nu contact op met een van deze. Het zijn mensen die kunnen helpen.",
    "therapist": "Je therapeut krijgt een korte melding dat je het misschien moeilijk hebt. Het kan uren of dagen duren voordat die wordt gelezen.",
    "moveAway": "Als je iemand iets zou kunnen aandoen, ga dan nu bij die persoon weg en neem contact op met een van deze diensten.",
    "emergency": "Theralink is geen crisis- of spoeddienst en wordt niet continu gemonitord. Als je mogelijk in direct gevaar bent, neem dan nu contact op met je lokale hulpdiensten.",
    "danger": "Als je mogelijk in direct gevaar bent",
    "call": "Bel {{number}}",
    "text": "Sms {{number}}",
    "directory": "Een gratis overzicht van geverifieerde hulplijnen in meer dan 130 landen."
  },
  "no": {
    "serious": "Det høres ut som du kanskje går gjennom noe alvorlig. Thera kan ikke hjelpe i en krise.",
    "notWatched": "Ingen hos Theralink følger med på denne samtalen, og ingen vil ta kontakt. Ta kontakt med en av disse nå. Det er mennesker som kan hjelpe.",
    "therapist": "Terapeuten din får en kort beskjed om at du kanskje har det vanskelig. Det kan ta timer eller dager før den blir lest.",
    "moveAway": "Hvis du kan komme til å skade noen, gå bort fra personen nå og ta kontakt med et av disse stedene.",
    "emergency": "Theralink er ikke en nød- eller krisetjeneste og overvåkes ikke kontinuerlig. Hvis du kan være i umiddelbar fare, kontakt dine lokale nødtjenester nå.",
    "danger": "Hvis du kan være i umiddelbar fare",
    "call": "Ring {{number}}",
    "text": "Send SMS til {{number}}",
    "directory": "En gratis katalog med bekreftede hjelpetelefoner i over 130 land."
  },
  "pl": {
    "serious": "Wygląda na to, że możesz przechodzić przez coś poważnego. Thera nie może pomóc w kryzysie.",
    "notWatched": "Nikt w Theralink nie śledzi tej rozmowy i nikt się z Tobą nie skontaktuje. Skontaktuj się teraz z jednym z tych miejsc. Są tam ludzie, którzy mogą pomóc.",
    "therapist": "Twój terapeuta lub terapeutka dostanie krótką wiadomość, że możesz przeżywać trudny czas. Może minąć wiele godzin lub dni, zanim ją zobaczy.",
    "moveAway": "Jeśli możesz kogoś skrzywdzić, odsuń się teraz od tej osoby i skontaktuj się z jednym z tych miejsc.",
    "emergency": "Theralink nie jest usługą ratunkową ani kryzysową i nie jest monitorowany w sposób ciągły. Jeśli możesz być w bezpośrednim niebezpieczeństwie, skontaktuj się teraz z lokalnymi służbami ratunkowymi.",
    "danger": "Jeśli możesz być w bezpośrednim niebezpieczeństwie",
    "call": "Zadzwoń pod {{number}}",
    "text": "Wyślij SMS pod {{number}}",
    "directory": "Bezpłatny katalog zweryfikowanych telefonów wsparcia w ponad 130 krajach."
  },
  "pt": {
    "serious": "Parece que você pode estar passando por algo sério. Thera não consegue ajudar em uma crise.",
    "notWatched": "Ninguém na Theralink está acompanhando esta conversa e ninguém vai entrar em contato. Fale agora com um destes. São pessoas que podem ajudar.",
    "therapist": "Seu terapeuta receberá uma breve nota dizendo que você pode estar passando por um momento difícil. Pode levar horas ou dias até que ela seja vista.",
    "moveAway": "Se você pode machucar alguém, afaste-se dessa pessoa agora e procure um destes serviços.",
    "emergency": "O Theralink não é um serviço de emergência ou de crise e não é monitorado continuamente. Se você puder estar em perigo imediato, contate os serviços de emergência locais agora.",
    "danger": "Se você puder estar em perigo imediato",
    "call": "Ligue para {{number}}",
    "text": "Envie mensagem de texto para {{number}}",
    "directory": "Um diretório gratuito de linhas de apoio verificadas em mais de 130 países."
  },
  "pt-PT": {
    "serious": "Parece que pode estar a passar por algo sério. Thera não pode ajudar numa crise.",
    "notWatched": "Ninguém na Theralink está a acompanhar esta conversa e ninguém vai entrar em contacto. Contacte agora um destes. São pessoas que podem ajudar.",
    "therapist": "O seu terapeuta receberá uma breve nota a dizer que pode estar a passar por um momento difícil. Pode demorar horas ou dias até ser vista.",
    "moveAway": "Se pode vir a magoar alguém, afaste-se dessa pessoa agora e contacte um destes serviços.",
    "emergency": "O Theralink não é um serviço de emergência ou de crise e não é monitorado continuamente. Se você puder estar em perigo imediato, contate os serviços de emergência locais agora.",
    "danger": "Se você puder estar em perigo imediato",
    "call": "Ligue para {{number}}",
    "text": "Envie mensagem de texto para {{number}}",
    "directory": "Um diretório gratuito de linhas de apoio verificadas em mais de 130 países."
  },
  "ru": {
    "serious": "Похоже, вы можете переживать что-то серьёзное. Thera не может помочь в кризисной ситуации.",
    "notWatched": "Никто в Theralink не следит за этим разговором, и никто с вами не свяжется. Пожалуйста, обратитесь сейчас по одному из этих контактов. Там люди, которые могут помочь.",
    "therapist": "Ваш терапевт получит короткую заметку о том, что вам, возможно, тяжело. До её прочтения могут пройти часы или дни.",
    "moveAway": "Если вы можете причинить кому-то вред, отойдите от этого человека сейчас и обратитесь в одну из этих служб.",
    "emergency": "Theralink не является службой экстренной помощи или кризисной службой и не отслеживается постоянно. Если вам может угрожать непосредственная опасность, немедленно обратитесь в местные экстренные службы.",
    "danger": "Если вам может угрожать непосредственная опасность",
    "call": "Позвонить {{number}}",
    "text": "Написать SMS на {{number}}",
    "directory": "Бесплатный справочник проверенных линий поддержки в более чем 130 странах."
  },
  "sv": {
    "serious": "Det låter som att du kan gå igenom något allvarligt. Thera kan inte hjälpa i en kris.",
    "notWatched": "Ingen på Theralink följer det här samtalet, och ingen kommer att höra av sig. Kontakta någon av dessa nu. Det är människor som kan hjälpa.",
    "therapist": "Din terapeut får en kort notis om att du kanske har det svårt. Det kan ta timmar eller dagar innan den läses.",
    "moveAway": "Om du riskerar att skada någon, gå bort från personen nu och kontakta något av dessa ställen.",
    "emergency": "Theralink är inte en akut- eller krisjourtjänst och övervakas inte kontinuerligt. Om du kan vara i omedelbar fara, kontakta räddningstjänsten nu.",
    "danger": "Om du kan vara i omedelbar fara",
    "call": "Ring {{number}}",
    "text": "SMS {{number}}",
    "directory": "En gratis katalog med verifierade hjälplinjer i över 130 länder."
  },
  "sw": {
    "serious": "Inaonekana huenda unapitia jambo zito. Thera hawezi kusaidia katika hali ya dharura.",
    "notWatched": "Hakuna mtu Theralink anayefuatilia mazungumzo haya, na hakuna atakayewasiliana nawe. Tafadhali wasiliana na mmoja wa hawa sasa. Ni watu wanaoweza kusaidia.",
    "therapist": "Mtaalamu wako wa tiba atapata ujumbe mfupi kwamba huenda unapitia wakati mgumu. Huenda asiuone kwa saa au siku kadhaa.",
    "moveAway": "Ikiwa unaweza kumuumiza mtu, ondoka karibu naye sasa na uwasiliane na mojawapo ya huduma hizi.",
    "emergency": "Theralink si huduma ya dharura au ya hali ngumu na haifuatiliwi kwa mfululizo. Ikiwa unaweza kuwa katika hatari ya haraka, wasiliana na huduma zako za dharura za eneo lako sasa.",
    "danger": "Ikiwa unaweza kuwa katika hatari ya haraka",
    "call": "Piga {{number}}",
    "text": "Tuma ujumbe {{number}}",
    "directory": "Orodha ya bure ya simu za msaada zilizothibitishwa katika nchi zaidi ya 130."
  },
  "ta": {
    "serious": "நீங்கள் தீவிரமான ஒன்றைக் கடந்து கொண்டிருக்கலாம் என்று தெரிகிறது. நெருக்கடியில் Thera-ஆல் உதவ முடியாது.",
    "notWatched": "Theralink-இல் யாரும் இந்த உரையாடலைக் கவனிக்கவில்லை, யாரும் உங்களைத் தொடர்புகொள்ள மாட்டார்கள். இவர்களில் ஒருவரை இப்போதே தொடர்புகொள்ளுங்கள். இவர்கள் உதவக்கூடியவர்கள்.",
    "therapist": "நீங்கள் சிரமப்படலாம் என்ற சிறு குறிப்பு உங்கள் சிகிச்சையாளருக்குச் செல்லும். அவர் அதைப் பார்க்க சில மணிநேரமோ நாட்களோ ஆகலாம்.",
    "moveAway": "நீங்கள் யாரையாவது காயப்படுத்தக்கூடும் என்றால், இப்போதே அவரிடமிருந்து விலகி, இவற்றில் ஒன்றைத் தொடர்பு கொள்ளுங்கள்.",
    "emergency": "Theralink ஒரு அவசர அல்லது நெருக்கடி சேவை அல்ல, தொடர்ந்து கண்காணிக்கப்படுவதும் இல்லை. நீங்கள் உடனடி ஆபத்தில் இருக்கக்கூடும் என்றால், இப்போதே உங்கள் உள்ளூர் அவசர சேவைகளைத் தொடர்பு கொள்ளுங்கள்.",
    "danger": "நீங்கள் உடனடி ஆபத்தில் இருக்கக்கூடும் என்றால்",
    "call": "{{number}}-ஐ அழையுங்கள்",
    "text": "{{number}}-க்குக் குறுஞ்செய்தி அனுப்புங்கள்",
    "directory": "130-க்கும் மேற்பட்ட நாடுகளில் சரிபார்க்கப்பட்ட உதவி எண்களின் இலவசக் கோப்பகம்."
  },
  "te": {
    "serious": "మీరు తీవ్రమైన పరిస్థితిని ఎదుర్కొంటున్నట్లు అనిపిస్తోంది. సంక్షోభంలో Thera సహాయం చేయలేదు.",
    "notWatched": "Theralinkలో ఎవరూ ఈ సంభాషణను గమనించడం లేదు, ఎవరూ మిమ్మల్ని సంప్రదించరు. దయచేసి ఇప్పుడే వీరిలో ఒకరిని సంప్రదించండి. వీరు సహాయం చేయగలరు.",
    "therapist": "మీరు ఇబ్బంది పడుతుండవచ్చని మీ థెరపిస్ట్‌కు చిన్న గమనిక వెళ్తుంది. వారు దాన్ని చూడటానికి గంటలు లేదా రోజులు పట్టవచ్చు.",
    "moveAway": "మీరు ఎవరినైనా గాయపరిచే అవకాశం ఉంటే, ఇప్పుడే వారి నుండి దూరంగా వెళ్లి వీటిలో ఒకరిని సంప్రదించండి.",
    "emergency": "Theralink అత్యవసర లేదా సంక్షోభ సేవ కాదు మరియు నిరంతరం పర్యవేక్షించబడదు. మీరు తక్షణ ప్రమాదంలో ఉండవచ్చని అనిపిస్తే, ఇప్పుడే మీ స్థానిక అత్యవసర సేవలను సంప్రదించండి.",
    "danger": "మీరు తక్షణ ప్రమాదంలో ఉండవచ్చని అనిపిస్తే",
    "call": "{{number}}కు కాల్ చేయండి",
    "text": "{{number}}కు టెక్స్ట్ చేయండి",
    "directory": "130కి పైగా దేశాలలో ధృవీకరించబడిన హెల్ప్‌లైన్‌ల ఉచిత డైరెక్టరీ."
  },
  "th": {
    "serious": "ฟังดูคุณอาจกำลังเจอเรื่องร้ายแรง Thera ช่วยในภาวะวิกฤตไม่ได้",
    "notWatched": "ไม่มีใครที่ Theralink เฝ้าดูการสนทนานี้ และจะไม่มีใครติดต่อคุณ โปรดติดต่อหนึ่งในช่องทางเหล่านี้ตอนนี้ พวกเขาคือคนที่ช่วยได้",
    "therapist": "นักบำบัดของคุณจะได้รับข้อความสั้นๆ ว่าคุณอาจกำลังลำบาก อาจใช้เวลาหลายชั่วโมงหรือหลายวันกว่าจะเห็น",
    "moveAway": "หากคุณอาจทำร้ายใคร โปรดออกห่างจากคนนั้นตอนนี้ แล้วติดต่อหน่วยงานใดหน่วยงานหนึ่งเหล่านี้",
    "emergency": "Theralink ไม่ใช่บริการฉุกเฉินหรือบริการช่วยเหลือวิกฤต และไม่มีการเฝ้าติดตามตลอดเวลา หากคุณอยู่ในอันตรายเฉพาะหน้า โปรดติดต่อหน่วยบริการฉุกเฉินในพื้นที่ของคุณทันที",
    "danger": "หากคุณอยู่ในอันตรายเฉพาะหน้า",
    "call": "โทร {{number}}",
    "text": "ส่งข้อความถึง {{number}}",
    "directory": "ไดเรกทอรีที่รวบรวมสายด่วนซึ่งผ่านการยืนยันแล้วในกว่า 130 ประเทศ ใช้งานได้ฟรี"
  },
  "tr": {
    "serious": "Ciddi bir şey yaşıyor olabilirsin gibi görünüyor. Thera kriz durumunda yardımcı olamaz.",
    "notWatched": "Theralink'te kimse bu konuşmayı izlemiyor ve kimse sizinle iletişime geçmeyecek. Lütfen şimdi bunlardan biriyle iletişime geçin. Yardım edebilecek insanlardır.",
    "therapist": "Terapistin, zorlanıyor olabileceğine dair kısa bir not alacak. Notu görmesi saatler veya günler sürebilir.",
    "moveAway": "Birine zarar verebilecek durumdaysan şimdi o kişiden uzaklaş ve bu yerlerden birine ulaş.",
    "emergency": "Theralink bir acil durum veya kriz hizmeti değildir ve sürekli izlenmez. Yakın bir tehlike içinde olabileceğinizi düşünüyorsanız hemen yerel acil servislerle iletişime geçin.",
    "danger": "Yakın bir tehlike içinde olabilirseniz",
    "call": "{{number}} numarasını arayın",
    "text": "{{number}} numarasına mesaj gönderin",
    "directory": "130'dan fazla ülkede doğrulanmış yardım hatlarını içeren ücretsiz bir dizin."
  },
  "uk": {
    "serious": "Схоже, ви переживаєте щось серйозне. Thera не може допомогти в кризі.",
    "notWatched": "Ніхто в Theralink не стежить за цією розмовою, і ніхто з вами не зв'яжеться. Будь ласка, зверніться зараз за одним із цих контактів. Там люди, які можуть допомогти.",
    "therapist": "Ваш терапевт отримає коротку нотатку про те, що вам, можливо, важко. До її прочитання можуть минути години або дні.",
    "moveAway": "Якщо ви можете комусь зашкодити, відійдіть від цієї людини зараз і зверніться до однієї з цих служб.",
    "emergency": "Theralink не є службою екстреної або кризової допомоги і не відстежується безперервно. Якщо ви можете перебувати в безпосередній небезпеці, негайно зверніться до місцевих екстрених служб.",
    "danger": "Якщо ви можете перебувати в безпосередній небезпеці",
    "call": "Зателефонувати {{number}}",
    "text": "Написати SMS на {{number}}",
    "directory": "Безкоштовний довідник перевірених ліній підтримки у понад 130 країнах."
  },
  "ur": {
    "serious": "لگتا ہے آپ کسی سنگین صورت حال سے گزر رہے ہیں۔ Thera بحران میں مدد نہیں کر سکتا۔",
    "notWatched": "Theralink میں کوئی یہ گفتگو نہیں دیکھ رہا، اور کوئی آپ سے رابطہ نہیں کرے گا۔ براہ کرم ابھی ان میں سے کسی سے رابطہ کریں۔ یہ لوگ مدد کر سکتے ہیں۔",
    "therapist": "آپ کے تھراپسٹ کو ایک مختصر نوٹ ملے گا کہ شاید آپ مشکل میں ہیں۔ اسے دیکھنے میں گھنٹے یا دن لگ سکتے ہیں۔",
    "moveAway": "اگر آپ کسی کو نقصان پہنچا سکتے ہیں تو ابھی اس شخص سے دور ہو جائیں اور ان میں سے کسی ایک سے رابطہ کریں۔",
    "emergency": "Theralink کوئی ہنگامی یا بحرانی خدمت نہیں ہے اور مستقل نگرانی میں نہیں ہے۔ اگر آپ فوری خطرے میں ہو سکتے ہیں، تو ابھی اپنی مقامی ہنگامی خدمات سے رابطہ کریں۔",
    "danger": "اگر آپ فوری خطرے میں ہو سکتے ہیں",
    "call": "{{number}} پر کال کریں",
    "text": "{{number}} پر ٹیکسٹ کریں",
    "directory": "130 سے زیادہ ممالک میں تصدیق شدہ ہیلپ لائنز کی ایک مفت ڈائریکٹری۔"
  },
  "vi": {
    "serious": "Nghe có vẻ bạn đang trải qua điều nghiêm trọng. Thera không thể giúp trong khủng hoảng.",
    "notWatched": "Không ai tại Theralink đang theo dõi cuộc trò chuyện này và sẽ không ai liên hệ với bạn. Hãy liên hệ ngay với một trong những nơi này. Đó là những người có thể giúp.",
    "therapist": "Nhà trị liệu của bạn sẽ nhận được một ghi chú ngắn rằng có thể bạn đang gặp khó khăn. Có thể mất vài giờ hoặc vài ngày họ mới đọc.",
    "moveAway": "Nếu bạn có thể làm hại ai đó, hãy rời xa người đó ngay và liên hệ một trong những nơi này.",
    "emergency": "Theralink không phải là dịch vụ khẩn cấp hay khủng hoảng và không được giám sát liên tục. Nếu bạn có thể đang gặp nguy hiểm ngay lập tức, hãy liên hệ dịch vụ khẩn cấp tại địa phương ngay bây giờ.",
    "danger": "Nếu bạn có thể đang gặp nguy hiểm ngay lập tức",
    "call": "Gọi {{number}}",
    "text": "Nhắn tin {{number}}",
    "directory": "Một danh bạ miễn phí gồm các đường dây hỗ trợ đã được xác minh tại hơn 130 quốc gia."
  },
  "yo": {
    "serious": "Ó dà bí pé o lè máa la ohun tó le gan-an kọjá. Thera kò lè ṣèrànlọ́wọ́ nínú ìdààmú líle.",
    "notWatched": "Kò sí ẹnikẹ́ni ní Theralink tó ń wo ìjíròrò yìí, kò sì sí ẹni tí yóò kàn sí ọ. Jọ̀wọ́ kàn sí ọ̀kan nínú àwọn wọ̀nyí báyìí. Ènìyàn tó lè ṣèrànwọ́ ni wọ́n.",
    "therapist": "Oníṣègùn ìtọ́jú ọkàn rẹ yóò gba àkọsílẹ̀ kúkúrú pé ó ṣeé ṣe kí nǹkan le fún ọ. Ó lè gba wákàtí tàbí ọjọ́ kí wọ́n tó rí i.",
    "moveAway": "Tí o bá lè pa ẹnìkan lára, jọ̀wọ́ kúrò lọ́dọ̀ ẹni náà nísinsìnyí, kí o sì kàn sí ọ̀kan nínú àwọn wọ̀nyí.",
    "emergency": "Theralink kì í ṣe iṣẹ́ pàjáwìrì tàbí ìdààmú, a kì í sì bá a lọ léraléra. Tí o bá lè wà nínú ewu lójúkanná, kàn sí iṣẹ́ pàjáwìrì ní agbègbè rẹ báyìí.",
    "danger": "Tí o bá lè wà nínú ewu lójúkanná",
    "call": "Pe {{number}}",
    "text": "Fi ọ̀rọ̀ ránṣẹ́ sí {{number}}",
    "directory": "Àkójọ ọ̀fẹ́ ti àwọn ìlà ìrànlọ́wọ́ tí a fọwọ́sí ní orílẹ̀-èdè tó ju 130 lọ."
  },
  "zh": {
    "serious": "听起来你可能正在经历很严重的事情。Thera 无法在危机中提供帮助。",
    "notWatched": "Theralink 没有人在查看这段对话，也不会有人联系你。请现在联系以下任一渠道，他们能够提供帮助。",
    "therapist": "你的治疗师会收到一条简短提示，说明你可能正处于困难中。对方可能要过几小时或几天才会看到。",
    "moveAway": "如果你可能会伤害别人，请现在就离开那个人，并联系以下任一机构。",
    "emergency": "Theralink 不是紧急或危机服务，也不会进行持续监测。如果您可能处于即时危险中，请立即联系当地紧急服务。",
    "danger": "如果您可能处于即时危险中",
    "call": "拨打 {{number}}",
    "text": "发送短信至 {{number}}",
    "directory": "覆盖130多个国家的免费认证求助热线名录。"
  },
  "zh-TW": {
    "serious": "聽起來你可能正在經歷嚴重的事情。Thera 無法在危機中提供協助。",
    "notWatched": "Theralink 沒有人在查看這段對話，也不會有人聯絡你。請現在聯絡以下任一管道，他們能夠提供協助。",
    "therapist": "你的治療師會收到一則簡短提示，說明你可能正處於困難中。對方可能要過幾小時或幾天才會看到。",
    "moveAway": "如果你可能會傷害別人，請現在就離開那個人，並聯絡以下任一機構。",
    "emergency": "Theralink 不是緊急或危機服務，也不會進行持續監測。如果您可能處於即時危險中，請立即聯絡當地緊急服務。",
    "danger": "如果您可能處於即時危險中",
    "call": "撥打 {{number}}",
    "text": "傳送簡訊至 {{number}}",
    "directory": "覆蓋130多個國家的免費認證求助熱線名錄。"
  }
};

export function buildCrisisReply(input: {
  language?: string | null;
  country?: string | null;
  category: "self" | "other" | null;
  hasTherapist: boolean;
}): string {
  const raw = input.language ?? "";
  const w = CRISIS_WORDS[raw] ?? CRISIS_WORDS[raw.split(/[-_]/)[0].toLowerCase()] ?? CRISIS_WORDS.en;
  const country = findCrisisCountry(input.country);
  const routes = country
    ? [
        `${w.danger}: **${country.emergencyNumber}**`,
        ...country.lines.map((l) =>
          `${l.name}: ${[l.call && w.call.replace("{{number}}", l.call), l.text && w.text.replace("{{number}}", l.text)].filter(Boolean).join(" · ")}`),
      ].join("\n\n")
    : `${w.emergency}\n\n${CRISIS_DIRECTORY.name}: ${CRISIS_DIRECTORY.url}\n\n${w.directory}`;
  return [
    input.category === "other" ? w.moveAway : w.serious,
    w.notWatched,
    routes,
    ...(input.hasTherapist ? [w.therapist] : []),
  ].join("\n\n") + "\n[CHIPS] Get help now | I'm safe, just struggling";
}
