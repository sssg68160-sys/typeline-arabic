export interface WordEntry { en: string; ar: string; ipa: string; pos: string }
export interface Line { en: string; ar: string; words: WordEntry[]; note: string }
export interface Story {
  id: string; kind: 'story' | 'dialogue'; titleEn: string; titleAr: string;
  level: 'A1' | 'A2' | 'B1'; situation?: string; minutes: number; lines: Line[]
}
export interface MinimalPair { a: string; b: string; aAr: string; bAr: string; focus: string; focusAr: string }

const w = (en: string, ar: string, ipa: string, pos: string): WordEntry => ({ en, ar, ipa, pos })

export const STORIES: Story[] = [
  {
    id: 'lost-key', kind: 'story', titleEn: 'The Lost Key', titleAr: 'المفتاح المفقود', level: 'A1', minutes: 4,
    lines: [
      { en: 'Sara leaves her house early every morning.', ar: 'تغادر سارة منزلها باكرًا كل صباح.', words: [w('leave', 'يغادر', '/liːv/', 'verb'), w('early', 'باكرًا', '/ˈɜːrli/', 'adverb'), w('every', 'كل', '/ˈevri/', 'determiner')], note: 'لاحظ: الفعل leaves ينتهي بـ s لأن الفاعل مفرد غائب (Sara = she).' },
      { en: 'Today she cannot find her small key.', ar: 'اليوم لا تستطيع أن تجد مفتاحها الصغير.', words: [w('find', 'يجد', '/faɪnd/', 'verb'), w('small', 'صغير', '/smɔːl/', 'adjective'), w('key', 'مفتاح', '/kiː/', 'noun')], note: 'لاحظ: cannot تُكتب كلمة واحدة، وتأتي قبل الفعل الأساسي find.' },
      { en: 'She looks under the table and the chair.', ar: 'تبحث تحت الطاولة والكرسي.', words: [w('look', 'يبحث / ينظر', '/lʊk/', 'verb'), w('under', 'تحت', '/ˈʌndər/', 'preposition'), w('chair', 'كرسي', '/tʃeər/', 'noun')], note: 'لاحظ: أداة التعريف the تُستخدم قبل أسماء نعرفها من السياق، ولا مقابل مباشر لها في العربية.' },
      { en: 'Her brother Omar helps her look everywhere.', ar: 'يساعدها أخوها عمر في البحث في كل مكان.', words: [w('help', 'يساعد', '/help/', 'verb'), w('brother', 'أخ', '/ˈbrʌðər/', 'noun'), w('everywhere', 'في كل مكان', '/ˈevriweər/', 'adverb')], note: 'لاحظ نطق p في helps: صوت /p/ لا يوجد في العربية، فلا تنطقه /b/.' },
      { en: 'The key is in her blue coat pocket.', ar: 'المفتاح في جيب معطفها الأزرق.', words: [w('coat', 'معطف', '/koʊt/', 'noun'), w('pocket', 'جيب', '/ˈpɑːkɪt/', 'noun'), w('blue', 'أزرق', '/bluː/', 'adjective')], note: 'لاحظ: الصفة blue تأتي قبل الاسم coat في الإنجليزية، عكس العربية.' },
      { en: 'Sara smiles and puts it in her bag.', ar: 'تبتسم سارة وتضعه في حقيبتها.', words: [w('smile', 'يبتسم', '/smaɪl/', 'verb'), w('put', 'يضع', '/pʊt/', 'verb'), w('bag', 'حقيبة', '/bæɡ/', 'noun')], note: 'لاحظ: smiles و puts تنتهيان بـ s مع الفاعل المفرد الغائب.' },
    ],
  },
  {
    id: 'first-job', kind: 'story', titleEn: 'A Rainy Day at the Market', titleAr: 'يوم ممطر في السوق', level: 'A2', minutes: 5,
    lines: [
      { en: 'The rain started just after we left home.', ar: 'بدأ المطر بعد مغادرتنا المنزل مباشرة.', words: [w('rain', 'مطر', '/reɪn/', 'noun'), w('start', 'يبدأ', '/stɑːrt/', 'verb'), w('just', 'مباشرة / فقط', '/dʒʌst/', 'adverb')], note: 'لاحظ: started و left في الماضي، لأن القصة تحكي حدثًا انتهى.' },
      { en: 'Vendors were closing their shops very quickly.', ar: 'كان الباعة يغلقون محلاتهم بسرعة كبيرة.', words: [w('vendor', 'بائع', '/ˈvendər/', 'noun'), w('quickly', 'بسرعة', '/ˈkwɪkli/', 'adverb'), w('shop', 'محل', '/ʃɑːp/', 'noun')], note: 'لاحظ صوت /v/ في vendors: أسنانك العليا تلمس شفتك السفلى، بخلاف /f/.' },
      { en: 'An old man offered us his big umbrella.', ar: 'عرض علينا رجل مسنّ مظلته الكبيرة.', words: [w('offer', 'يعرض', '/ˈɔːfər/', 'verb'), w('umbrella', 'مظلة', '/ʌmˈbrelə/', 'noun'), w('old', 'مسنّ / قديم', '/oʊld/', 'adjective')], note: 'لاحظ: an وليس a قبل umbrella لأنها تبدأ بصوت متحرك.' },
      { en: 'We walked together through the narrow streets.', ar: 'مشينا معًا عبر الشوارع الضيقة.', words: [w('walk', 'يمشي', '/wɔːk/', 'verb'), w('narrow', 'ضيّق', '/ˈnæroʊ/', 'adjective'), w('street', 'شارع', '/striːt/', 'noun')], note: 'لاحظ: حرف l في walked صامت، فلا تنطقه.' },
      { en: 'He told us stories about the old city.', ar: 'حدثنا بقصص عن المدينة القديمة.', words: [w('tell', 'يخبر / يروي', '/tel/', 'verb'), w('story', 'قصة', '/ˈstɔːri/', 'noun'), w('about', 'عن / حول', '/əˈbaʊt/', 'preposition')], note: 'لاحظ: told هو ماضي tell الشاذ، ولا يأخذ ed.' },
      { en: 'The sun came out before we reached home.', ar: 'ظهرت الشمس قبل أن نصل إلى المنزل.', words: [w('sun', 'شمس', '/sʌn/', 'noun'), w('reach', 'يصل', '/riːtʃ/', 'verb'), w('before', 'قبل', '/bɪˈfɔːr/', 'preposition')], note: 'لاحظ: came هو ماضي come، و reached ماضي منتظم ينتهي بـ ed.' },
    ],
  },
  {
    id: 'night-train', kind: 'story', titleEn: 'The Night Train', titleAr: 'قطار الليل', level: 'B1', minutes: 6,
    lines: [
      { en: 'The night train was supposed to leave at nine.', ar: 'كان من المفترض أن يغادر قطار الليل في التاسعة.', words: [w('supposed', 'من المفترض', '/səˈpoʊzd/', 'adjective'), w('leave', 'يغادر', '/liːv/', 'verb'), w('night', 'ليل', '/naɪt/', 'noun')], note: 'لاحظ: was supposed to تعبّر عن توقّع أو ترتيب لم يحدث بالضرورة.' },
      { en: 'A delay of two hours was announced quietly.', ar: 'أُعلن عن تأخير لمدة ساعتين بهدوء.', words: [w('delay', 'تأخير', '/dɪˈleɪ/', 'noun'), w('announce', 'يُعلن', '/əˈnaʊns/', 'verb'), w('quietly', 'بهدوء', '/ˈkwaɪətli/', 'adverb')], note: 'لاحظ المبني للمجهول was announced: التركيز على الحدث لا على من أعلنه.' },
      { en: 'Passengers who had tickets waited near the platform.', ar: 'انتظر المسافرون الذين لديهم تذاكر قرب الرصيف.', words: [w('passenger', 'مسافر', '/ˈpæsɪndʒər/', 'noun'), w('ticket', 'تذكرة', '/ˈtɪkɪt/', 'noun'), w('platform', 'رصيف المحطة', '/ˈplætfɔːrm/', 'noun')], note: 'لاحظ: who تصل جملة الوصف بالاسم passengers، ولا تُحذف هنا.' },
      { en: 'Layla had bought her ticket the week before.', ar: 'كانت ليلى قد اشترت تذكرتها في الأسبوع السابق.', words: [w('buy', 'يشتري', '/baɪ/', 'verb'), w('bought', 'اشترى (ماضي)', '/bɔːt/', 'verb'), w('before', 'قبل / سابقًا', '/bɪˈfɔːr/', 'adverb')], note: 'لاحظ الماضي التام had bought: حدث وقع قبل حدث ماضٍ آخر.' },
      { en: 'If the train arrives late, she will miss class.', ar: 'إذا وصل القطار متأخرًا، فستفوتها الحصة.', words: [w('arrive', 'يصل', '/əˈraɪv/', 'verb'), w('miss', 'يفوّت / يفتقد', '/mɪs/', 'verb'), w('late', 'متأخر', '/leɪt/', 'adjective')], note: 'لاحظ الشرط الأول: If + present simple، ثم will في الجملة الرئيسية.' },
      { en: 'Fortunately, the train finally arrived at ten thirty.', ar: 'لحسن الحظ، وصل القطار أخيرًا في العاشرة والنصف.', words: [w('fortunately', 'لحسن الحظ', '/ˈfɔːrtʃənətli/', 'adverb'), w('finally', 'أخيرًا', '/ˈfaɪnəli/', 'adverb'), w('arrive', 'يصل', '/əˈraɪv/', 'verb')], note: 'لاحظ: finally تعني «في النهاية بعد انتظار»، وليست مرادفًا دائمًا لـ at last في كل سياق.' },
    ],
  },
  {
    id: 'at-the-airport', kind: 'dialogue', titleEn: 'At the Airport', titleAr: 'في المطار', level: 'A1', situation: 'المطار', minutes: 4,
    lines: [
      { en: 'Good morning. Can I see your passport, please?', ar: 'صباح الخير. هل يمكنني رؤية جواز سفرك من فضلك؟', words: [w('passport', 'جواز سفر', '/ˈpæspɔːrt/', 'noun'), w('please', 'من فضلك', '/pliːz/', 'adverb')], note: 'لاحظ صوت /p/ المزدوج في passport: انفجار هوائي خفيف، لا تنطقه /b/.' },
      { en: 'Here you are. My flight leaves at noon.', ar: 'تفضل. رحلتي تغادر عند الظهر.', words: [w('flight', 'رحلة طيران', '/flaɪt/', 'noun'), w('noon', 'الظهر', '/nuːn/', 'noun')], note: 'لاحظ: leaves تنتهي بـ s لأن flight فاعل مفرد.' },
      { en: 'Would you like a window or aisle seat?', ar: 'هل تفضل مقعدًا بجانب النافذة أم الممر؟', words: [w('window', 'نافذة', '/ˈwɪndoʊ/', 'noun'), w('aisle', 'ممر', '/aɪl/', 'noun'), w('seat', 'مقعد', '/siːt/', 'noun')], note: 'لاحظ: حرف s في aisle صامت، وتُنطق الكلمة /aɪl/.' },
      { en: 'A window seat, please. I love the view.', ar: 'مقعد بجانب النافذة من فضلك. أحب المنظر.', words: [w('view', 'منظر', '/vjuː/', 'noun'), w('love', 'يحب كثيرًا', '/lʌv/', 'verb')], note: 'لاحظ صوت /v/ في view و love: بخلاف /f/ يهتز معه الحبلان الصوتيان.' },
      { en: 'Your gate is B7. Boarding starts at eleven.', ar: 'بوابتك B7. يبدأ الصعود إلى الطائرة في الحادية عشرة.', words: [w('gate', 'بوابة', '/ɡeɪt/', 'noun'), w('boarding', 'الصعود للطائرة', '/ˈbɔːrdɪŋ/', 'noun')], note: 'لاحظ: starts تنتهي بـ s، و at تأتي قبل الساعات: at eleven.' },
      { en: 'Thank you very much for your help.', ar: 'شكرًا جزيلًا لك على مساعدتك.', words: [w('help', 'مساعدة', '/help/', 'noun'), w('thank', 'يشكر', '/θæŋk/', 'verb')], note: 'لاحظ صوت /θ/ في thank: طرف اللسان بين الأسنان، لا تنطقه /s/ أو /t/.' },
    ],
  },
  {
    id: 'at-the-restaurant', kind: 'dialogue', titleEn: 'At the Restaurant', titleAr: 'في المطعم', level: 'A2', situation: 'المطعم', minutes: 4,
    lines: [
      { en: 'We have booked a table for two tonight.', ar: 'لقد حجزنا طاولة لشخصين الليلة.', words: [w('book', 'يحجز', '/bʊk/', 'verb'), w('table', 'طاولة', '/ˈteɪbl/', 'noun'), w('tonight', 'الليلة', '/təˈnaɪt/', 'adverb')], note: 'لاحظ: have booked مضارع تام يربط الحجز الماضي بالحاضر.' },
      { en: 'Could we see the menu, please?', ar: 'هل يمكننا رؤية القائمة من فضلك؟', words: [w('menu', 'قائمة طعام', '/ˈmenjuː/', 'noun'), w('could', 'هل يمكن (بأدب)', '/kʊd/', 'modal')], note: 'لاحظ: Could we...? أسلوب مهذب للطلب، وحرف l في could صامت.' },
      { en: 'I would like the grilled fish with rice.', ar: 'أودّ السمك المشوي مع الأرز.', words: [w('grilled', 'مشوي', '/ɡrɪld/', 'adjective'), w('fish', 'سمك', '/fɪʃ/', 'noun'), w('rice', 'أرز', '/raɪs/', 'noun')], note: 'لاحظ: I would like أرقى من I want عند الطلب.' },
      { en: 'Would you like still or sparkling water?', ar: 'هل تفضل ماءً عاديًا أم غازيًا؟', words: [w('still', 'عادي (غير غازي)', '/stɪl/', 'adjective'), w('sparkling', 'غازي / فوّار', '/ˈspɑːrklɪŋ/', 'adjective')], note: 'لاحظ: water اسم لا يُعدّ، فلا نقول a water في هذا السياق الرسمي.' },
      { en: 'The food was delicious, especially the dessert.', ar: 'كان الطعام لذيذًا، وخاصة الحلوى.', words: [w('delicious', 'لذيذ', '/dɪˈlɪʃəs/', 'adjective'), w('especially', 'خاصة', '/ɪˈspeʃəli/', 'adverb'), w('dessert', 'حلوى', '/dɪˈzɜːrt/', 'noun')], note: 'لاحظ الفرق: dessert (حلوى، s مزدوجة) و desert (صحراء).' },
      { en: 'Could we have the bill, please?', ar: 'هل يمكننا الحصول على الفاتورة من فضلك؟', words: [w('bill', 'فاتورة', '/bɪl/', 'noun'), w('have', 'يحصل على', '/hæv/', 'verb')], note: 'لاحظ: the bill لأنها فاتورة محددة تخص طاولتكم.' },
    ],
  },
  {
    id: 'job-interview', kind: 'dialogue', titleEn: 'A Job Interview', titleAr: 'مقابلة عمل', level: 'B1', situation: 'مقابلة العمل', minutes: 5,
    lines: [
      { en: 'Please tell me a little about yourself.', ar: 'من فضلك حدثني قليلًا عن نفسك.', words: [w('yourself', 'نفسك', '/jɔːrˈself/', 'pronoun'), w('little', 'قليل', '/ˈlɪtl/', 'adjective')], note: 'لاحظ: a little قبل الأسماء التي لا تُعدّ تعني «قليلًا» بنبرة إيجابية.' },
      { en: 'I have worked in sales for five years.', ar: 'عملت في المبيعات لمدة خمس سنوات.', words: [w('sales', 'مبيعات', '/seɪlz/', 'noun'), w('work', 'يعمل', '/wɜːrk/', 'verb')], note: 'لاحظ: have worked + for five years لفترة بدأت في الماضي وما زالت مستمرة.' },
      { en: 'I am good at solving problems under pressure.', ar: 'أنا جيد في حل المشكلات تحت الضغط.', words: [w('solve', 'يحل', '/sɑːlv/', 'verb'), w('pressure', 'ضغط', '/ˈpreʃər/', 'noun'), w('problem', 'مشكلة', '/ˈprɑːbləm/', 'noun')], note: 'لاحظ: good at + verb-ing، وليس good in solving.' },
      { en: 'Why do you want to join our team?', ar: 'لماذا تريد الانضمام إلى فريقنا؟', words: [w('join', 'ينضم', '/dʒɔɪn/', 'verb'), w('team', 'فريق', '/tiːm/', 'noun')], note: 'لاحظ: do you want — فعل مساعد do في السؤال بالمضارع البسيط.' },
      { en: 'Your company values quality, and so do I.', ar: 'شركتكم تقدّر الجودة، وأنا كذلك.', words: [w('value', 'يقدّر / قيمة', '/ˈvæljuː/', 'verb'), w('quality', 'جودة', '/ˈkwɑːləti/', 'noun'), w('company', 'شركة', '/ˈkʌmpəni/', 'noun')], note: 'لاحظ صوت /v/ في values، وبنية so do I للموافقة المختصرة.' },
      { en: 'We will contact you by email next week.', ar: 'سنتواصل معك عبر البريد الإلكتروني الأسبوع المقبل.', words: [w('contact', 'يتواصل مع', '/ˈkɑːntækt/', 'verb'), w('email', 'بريد إلكتروني', '/ˈiːmeɪl/', 'noun')], note: 'لاحظ: contact فعل متعدٍّ مباشرة: contact you، بلا حرف جر.' },
    ],
  },
]

export const MINIMAL_PAIRS: MinimalPair[] = [
  { a: 'park', b: 'bark', aAr: 'حديقة / يركن', bAr: 'ينبح / لحاء', focus: 'p / b', focusAr: 'صوت /p/ بهواء من الفم، و /b/ باهتزاز صوتي' },
  { a: 'pat', b: 'bat', aAr: 'يربّت', bAr: 'مضرب / خفاش', focus: 'p / b', focusAr: 'لا تنطق p مثل b في أول الكلمة' },
  { a: 'very', b: 'ferry', aAr: 'جدًا', bAr: 'عبّارة', focus: 'v / f', focusAr: 'في /v/ تلمس أسنانك العليا شفتك السفلى مع اهتزاز' },
  { a: 'van', b: 'fan', aAr: 'شاحنة صغيرة', bAr: 'مروحة / معجب', focus: 'v / f', focusAr: 'الفرق الوحيد هو اهتزاز الحبلين الصوتيين' },
  { a: 'think', b: 'sink', aAr: 'يفكر', bAr: 'حوض / يغرق', focus: 'th / s', focusAr: 'في /θ/ يخرج طرف اللسان بين الأسنان' },
  { a: 'three', b: 'tree', aAr: 'ثلاثة', bAr: 'شجرة', focus: 'th / t', focusAr: 'لا تنطق three مثل tree' },
  { a: 'ship', b: 'sheep', aAr: 'سفينة', bAr: 'خروف', focus: 'short / long vowel', focusAr: '/ɪ/ قصيرة في ship و /iː/ طويلة في sheep' },
  { a: 'live', b: 'leave', aAr: 'يعيش', bAr: 'يغادر', focus: 'short / long vowel', focusAr: 'طول الصوت المتحرك يغيّر المعنى تمامًا' },
]

export const ALL_WORDS: WordEntry[] = Array.from(
  new Map(STORIES.flatMap(s => s.lines.flatMap(l => l.words)).map(x => [x.en.toLowerCase(), x])).values(),
)
