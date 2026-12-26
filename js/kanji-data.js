/**
 * WaniKani-style Radicals -> Kanji -> Vocabulary Curriculum
 *
 * 3 progressive levels where radicals compose into kanji, and kanji compose
 * into high-frequency vocabulary compounds with real example sentences.
 */

export const KANJI_CURRICULUM = [
  // =========================================================================
  // LEVEL 1 — Foundations (Sun, Moon, Trees, People, Mouth)
  // =========================================================================
  {
    id: 'rad-ground',
    type: 'radical',
    level: 1,
    char: '一',
    meaning: 'Ground',
    meanings: ['ground', 'one', 'floor'],
    mnemonic: 'A single flat horizontal line lying on the earth — the ground you stand on.'
  },
  {
    id: 'rad-stick',
    type: 'radical',
    level: 1,
    char: '丨',
    meaning: 'Stick',
    meanings: ['stick', 'line', 'pole'],
    mnemonic: 'A straight vertical stick standing upright, ready to poke into things.'
  },
  {
    id: 'rad-drop',
    type: 'radical',
    level: 1,
    char: '丶',
    meaning: 'Drop',
    meanings: ['drop', 'dot'],
    mnemonic: 'A tiny drop of water or ink flicked right onto the page.'
  },
  {
    id: 'rad-person',
    type: 'radical',
    level: 1,
    char: '人',
    meaning: 'Person',
    meanings: ['person', 'human', 'people'],
    mnemonic: 'Two legs leaning against each other while taking a walk — a person.'
  },
  {
    id: 'rad-mouth',
    type: 'radical',
    level: 1,
    char: '口',
    meaning: 'Mouth',
    meanings: ['mouth', 'opening'],
    mnemonic: 'A wide square box opened up like a mouth shouting a secret.'
  },
  {
    id: 'rad-sun',
    type: 'radical',
    level: 1,
    char: '日',
    meaning: 'Sun',
    meanings: ['sun', 'day'],
    mnemonic: 'A bright window cut right through the sky showing the rising sun.'
  },
  {
    id: 'rad-moon',
    type: 'radical',
    level: 1,
    char: '月',
    meaning: 'Moon',
    meanings: ['moon', 'month'],
    mnemonic: 'Two soft clouds floating across a tall crescent moon at night.'
  },
  {
    id: 'rad-tree',
    type: 'radical',
    level: 1,
    char: '木',
    meaning: 'Tree',
    meanings: ['tree', 'wood'],
    mnemonic: 'A trunk stretching straight up with branches and roots branching wide — a tree.'
  },

  // Level 1 Kanji
  {
    id: 'kanji-一',
    type: 'kanji',
    level: 1,
    char: '一',
    radicals: ['rad-ground'],
    meaning: 'One',
    meanings: ['one', '1'],
    readings: { on: ['いち'], kun: ['ひと'] },
    primaryReadingType: 'on',
    acceptedReadings: ['いち', 'いつ', 'ひと', 'ひとつ'],
    mnemonic: 'Just a single line of Ground. Count how many lines are here: One.',
    readingMnemonic: 'You stub your toe on the Ground and yell "ITCHY!" (いち).'
  },
  {
    id: 'kanji-十',
    type: 'kanji',
    level: 1,
    char: '十',
    radicals: ['rad-ground', 'rad-stick'],
    meaning: 'Ten',
    meanings: ['ten', '10'],
    readings: { on: ['じゅう'], kun: ['とお'] },
    primaryReadingType: 'on',
    acceptedReadings: ['じゅう', 'じっ', 'とお'],
    mnemonic: 'A Stick hammered straight through the Ground makes a cross — ten toes worth of balance.',
    readingMnemonic: 'Ten shiny JEWels (じゅう) sit buried under the cross.'
  },
  {
    id: 'kanji-人',
    type: 'kanji',
    level: 1,
    char: '人',
    radicals: ['rad-person'],
    meaning: 'Person',
    meanings: ['person', 'human', 'people'],
    readings: { on: ['じん', 'にん'], kun: ['ひと'] },
    primaryReadingType: 'on',
    acceptedReadings: ['じん', 'にん', 'ひと'],
    mnemonic: 'This kanji looks identical to the Person radical — easy win!',
    readingMnemonic: 'Imagine a Person named Jin (じん) who drinks gin with Nintendo (にん) friends.'
  },
  {
    id: 'kanji-口',
    type: 'kanji',
    level: 1,
    char: '口',
    radicals: ['rad-mouth'],
    meaning: 'Mouth',
    meanings: ['mouth', 'opening'],
    readings: { on: ['こう'], kun: ['くち'] },
    primaryReadingType: 'on',
    acceptedReadings: ['こう', 'く', 'くち'],
    mnemonic: 'Straight from the Mouth radical — a wide open mouth.',
    readingMnemonic: 'You open your Mouth to shout "KO!" (こう) after tasting crunchy chili (くち).'
  },
  {
    id: 'kanji-日',
    type: 'kanji',
    level: 1,
    char: '日',
    radicals: ['rad-sun'],
    meaning: 'Sun',
    meanings: ['sun', 'day'],
    readings: { on: ['にち', 'じつ'], kun: ['ひ', 'び', 'か'] },
    primaryReadingType: 'on',
    acceptedReadings: ['にち', 'じつ', 'ひ', 'び', 'か'],
    mnemonic: 'Look straight into the Sun radical — both the sun and a single day.',
    readingMnemonic: 'Every day, the sun fills a narrow NICHE (にち) in the sky.'
  },
  {
    id: 'kanji-月',
    type: 'kanji',
    level: 1,
    char: '月',
    radicals: ['rad-moon'],
    meaning: 'Moon',
    meanings: ['moon', 'month'],
    readings: { on: ['げつ', 'がつ'], kun: ['つき'] },
    primaryReadingType: 'on',
    acceptedReadings: ['げつ', 'がつ', 'つき'],
    mnemonic: 'Just like the Moon radical — the moon marks every single month.',
    readingMnemonic: 'Every month, a cat GETS (げつ) to jump over the moon.'
  },
  {
    id: 'kanji-木',
    type: 'kanji',
    level: 1,
    char: '木',
    radicals: ['rad-tree'],
    meaning: 'Tree',
    meanings: ['tree', 'wood'],
    readings: { on: ['もく', 'ぼく'], kun: ['き'] },
    primaryReadingType: 'on',
    acceptedReadings: ['もく', 'ぼく', 'き'],
    mnemonic: 'A solid Tree radical standing tall — meaning tree or wood.',
    readingMnemonic: 'A tiny KEY (き) hangs on the oak tree branch. Don’t mock (もく) the tree!'
  },
  {
    id: 'kanji-明',
    type: 'kanji',
    level: 1,
    char: '明',
    radicals: ['rad-sun', 'rad-moon'],
    meaning: 'Bright',
    meanings: ['bright', 'light', 'clear'],
    readings: { on: ['めい'], kun: ['あか'] },
    primaryReadingType: 'on',
    acceptedReadings: ['めい', 'みょう', 'あか', 'あかるい', 'あした'],
    mnemonic: 'Combine the Sun and the Moon side by side and everything becomes overwhelmingly Bright!',
    readingMnemonic: 'In MAY (めい), both sun and moon shine extra bright.'
  },
  {
    id: 'kanji-休',
    type: 'kanji',
    level: 1,
    char: '休',
    radicals: ['rad-person', 'rad-tree'],
    meaning: 'Rest',
    meanings: ['rest', 'break', 'holiday'],
    readings: { on: ['きゅう'], kun: ['やす'] },
    primaryReadingType: 'on',
    acceptedReadings: ['きゅう', 'やす', 'やすむ'],
    mnemonic: 'A Person leaning back against a shady Tree to take a quiet Rest.',
    readingMnemonic: 'You wait in a calm QUEUE (きゅう) under the tree to rest.'
  },

  // Level 1 Vocab
  {
    id: 'vocab-一人',
    type: 'vocab',
    level: 1,
    char: '一人',
    kanji: ['kanji-一', 'kanji-人'],
    meaning: 'One Person',
    meanings: ['one person', 'alone', 'one'],
    reading: 'ひとり',
    acceptedReadings: ['ひとり'],
    partOfSpeech: 'noun',
    mnemonic: 'One + Person uses a special native counter reading: ひとり (alone / one person).',
    sentence: { jp: '一人で勉強します。', en: 'I study alone.' }
  },
  {
    id: 'vocab-十日',
    type: 'vocab',
    level: 1,
    char: '十日',
    kanji: ['kanji-十', 'kanji-日'],
    meaning: 'Ten Days',
    meanings: ['ten days', 'tenth day', '10th day', '10 days'],
    reading: 'とおか',
    acceptedReadings: ['とおか'],
    partOfSpeech: 'noun',
    mnemonic: 'Ten (とお) + Day (か) gives とおか — ten days or the 10th of the month.',
    sentence: { jp: '十日後に会います。', en: 'We meet in ten days.' }
  },
  {
    id: 'vocab-人口',
    type: 'vocab',
    level: 1,
    char: '人口',
    kanji: ['kanji-人', 'kanji-口'],
    meaning: 'Population',
    meanings: ['population'],
    reading: 'じんこう',
    acceptedReadings: ['じんこう'],
    partOfSpeech: 'noun',
    mnemonic: 'Counting all the Person Mouths you have to feed in a city equals its Population.',
    sentence: { jp: '東京の人口は多いです。', en: 'Tokyo has a large population.' }
  },
  {
    id: 'vocab-明日',
    type: 'vocab',
    level: 1,
    char: '明日',
    kanji: ['kanji-明', 'kanji-日'],
    meaning: 'Tomorrow',
    meanings: ['tomorrow'],
    reading: 'あした',
    acceptedReadings: ['あした', 'あす', 'みょうにち'],
    partOfSpeech: 'noun',
    mnemonic: 'The next Bright Day rising over the horizon is Tomorrow (あした).',
    sentence: { jp: '明日、会いましょう。', en: 'Let’s meet tomorrow.' }
  },
  {
    id: 'vocab-休み',
    type: 'vocab',
    level: 1,
    char: '休み',
    kanji: ['kanji-休'],
    meaning: 'Day Off',
    meanings: ['day off', 'rest', 'break', 'holiday', 'vacation'],
    reading: 'やすみ',
    acceptedReadings: ['やすみ'],
    partOfSpeech: 'noun',
    mnemonic: 'Taking the kun’yomi of Rest (やす) and adding み turns it into a Day Off or break.',
    sentence: { jp: '日曜日は休みです。', en: 'Sunday is a day off.' }
  },

  // =========================================================================
  // LEVEL 2 — Elements & Space (Big, Water, Fire, Mountain, Field, Power)
  // =========================================================================
  {
    id: 'rad-big',
    type: 'radical',
    level: 2,
    char: '大',
    meaning: 'Big',
    meanings: ['big', 'large'],
    mnemonic: 'A person stretching arms wide showing just how BIG the fish was!'
  },
  {
    id: 'rad-water',
    type: 'radical',
    level: 2,
    char: '水',
    meaning: 'Water',
    meanings: ['water'],
    mnemonic: 'A central river stream with droplets splashing off both banks — water.'
  },
  {
    id: 'rad-fire',
    type: 'radical',
    level: 2,
    char: '火',
    meaning: 'Fire',
    meanings: ['fire', 'flame'],
    mnemonic: 'A crackling campfire with bright sparks leaping off both sides.'
  },
  {
    id: 'rad-mountain',
    type: 'radical',
    level: 2,
    char: '山',
    meaning: 'Mountain',
    meanings: ['mountain', 'hill'],
    mnemonic: 'Three rugged peaks rising tall into the clouds — a mountain range.'
  },
  {
    id: 'rad-field',
    type: 'radical',
    level: 2,
    char: '田',
    meaning: 'Rice Field',
    meanings: ['rice field', 'field', 'paddy'],
    mnemonic: 'A square plot of land divided neatly into four rice field paddies.'
  },
  {
    id: 'rad-power',
    type: 'radical',
    level: 2,
    char: '力',
    meaning: 'Power',
    meanings: ['power', 'strength', 'force'],
    mnemonic: 'A flexed muscular arm showing off raw power and strength.'
  },

  // Level 2 Kanji
  {
    id: 'kanji-大',
    type: 'kanji',
    level: 2,
    char: '大',
    radicals: ['rad-big'],
    meaning: 'Big',
    meanings: ['big', 'large', 'great'],
    readings: { on: ['だい', 'たい'], kun: ['おお'] },
    primaryReadingType: 'on',
    acceptedReadings: ['だい', 'たい', 'おお', 'おおきい'],
    mnemonic: 'Pure Big radical — big, large, and great.',
    readingMnemonic: 'You dye (だい) a giant tie (たい) because it’s so Big.'
  },
  {
    id: 'kanji-本',
    type: 'kanji',
    level: 2,
    char: '本',
    radicals: ['rad-tree', 'rad-ground'],
    meaning: 'Book',
    meanings: ['book', 'origin', 'root'],
    readings: { on: ['ほん'], kun: ['もと'] },
    primaryReadingType: 'on',
    acceptedReadings: ['ほん', 'もと'],
    mnemonic: 'Mark a line of Ground at the base of a Tree — the origin of paper, which becomes a Book.',
    readingMnemonic: 'Your trusty guide HONEs (ほん) your reading with a great Book.'
  },
  {
    id: 'kanji-林',
    type: 'kanji',
    level: 2,
    char: '林',
    radicals: ['rad-tree'],
    meaning: 'Woods',
    meanings: ['woods', 'grove', 'forest'],
    readings: { on: ['りん'], kun: ['はやし'] },
    primaryReadingType: 'on',
    acceptedReadings: ['りん', 'はやし'],
    mnemonic: 'Put two Trees side by side and you’ve got a cozy patch of Woods.',
    readingMnemonic: 'A bell goes "RING" (りん) softly through the quiet woods.'
  },
  {
    id: 'kanji-森',
    type: 'kanji',
    level: 2,
    char: '森',
    radicals: ['rad-tree'],
    meaning: 'Forest',
    meanings: ['forest'],
    readings: { on: ['しん'], kun: ['もり'] },
    primaryReadingType: 'on',
    acceptedReadings: ['しん', 'もり'],
    mnemonic: 'Three Trees stacked together grow into a deep, dense Forest.',
    readingMnemonic: 'You want "MORE E"xploring (もり) inside this towering Forest.'
  },
  {
    id: 'kanji-男',
    type: 'kanji',
    level: 2,
    char: '男',
    radicals: ['rad-field', 'rad-power'],
    meaning: 'Man',
    meanings: ['man', 'male'],
    readings: { on: ['だん', 'なん'], kun: ['おとこ'] },
    primaryReadingType: 'on',
    acceptedReadings: ['だん', 'なん', 'おとこ'],
    mnemonic: 'Someone using raw Power to plow the Rice Field — traditionally, a Man.',
    readingMnemonic: 'He dances (だん) with his auto-plow (おとこ) in the field.'
  },
  {
    id: 'kanji-山',
    type: 'kanji',
    level: 2,
    char: '山',
    radicals: ['rad-mountain'],
    meaning: 'Mountain',
    meanings: ['mountain'],
    readings: { on: ['さん'], kun: ['やま'] },
    primaryReadingType: 'on',
    acceptedReadings: ['さん', 'やま'],
    mnemonic: 'Identical to the Mountain radical — three proud mountain peaks.',
    readingMnemonic: 'Mount Fuji-SAN (さん) is the most famous Mountain.'
  },
  {
    id: 'kanji-水',
    type: 'kanji',
    level: 2,
    char: '水',
    radicals: ['rad-water'],
    meaning: 'Water',
    meanings: ['water'],
    readings: { on: ['すい'], kun: ['みず'] },
    primaryReadingType: 'on',
    acceptedReadings: ['すい', 'みず'],
    mnemonic: 'Identical to the Water radical — cool rushing stream.',
    readingMnemonic: 'Nothing tastes as SWEET (すい) as cold spring Water.'
  },
  {
    id: 'kanji-火',
    type: 'kanji',
    level: 2,
    char: '火',
    radicals: ['rad-fire'],
    meaning: 'Fire',
    meanings: ['fire', 'flame'],
    readings: { on: ['か'], kun: ['ひ'] },
    primaryReadingType: 'on',
    acceptedReadings: ['か', 'ひ'],
    mnemonic: 'Identical to the Fire radical — crackling warm flame.',
    readingMnemonic: 'A glowing Fire shoots sparks over your CAR (か)!'
  },

  // Level 2 Vocab
  {
    id: 'vocab-日本',
    type: 'vocab',
    level: 2,
    char: '日本',
    kanji: ['kanji-日', 'kanji-本'],
    meaning: 'Japan',
    meanings: ['japan'],
    reading: 'にほん',
    acceptedReadings: ['にほん', 'にっぽん'],
    partOfSpeech: 'noun',
    mnemonic: 'Sun (日) + Origin (本) — literally the "Land of the Rising Sun": Japan.',
    sentence: { jp: '日本に行きたいです。', en: 'I want to go to Japan.' }
  },
  {
    id: 'vocab-火山',
    type: 'vocab',
    level: 2,
    char: '火山',
    kanji: ['kanji-火', 'kanji-山'],
    meaning: 'Volcano',
    meanings: ['volcano'],
    reading: 'かざん',
    acceptedReadings: ['かざん'],
    partOfSpeech: 'noun',
    mnemonic: 'A Fire (火) + Mountain (山) is quite literally a Volcano.',
    sentence: { jp: 'あの山は火山です。', en: 'That mountain is a volcano.' }
  },
  {
    id: 'vocab-大人',
    type: 'vocab',
    level: 2,
    char: '大人',
    kanji: ['kanji-大', 'kanji-人'],
    meaning: 'Adult',
    meanings: ['adult', 'grownup', 'grown up'],
    reading: 'おとな',
    acceptedReadings: ['おとな'],
    partOfSpeech: 'noun',
    mnemonic: 'A Big (大) + Person (人) is a full-grown Adult (special reading: おとな).',
    sentence: { jp: '彼はもう大人です。', en: 'He is already an adult.' }
  },
  {
    id: 'vocab-水曜日',
    type: 'vocab',
    level: 2,
    char: '水曜日',
    kanji: ['kanji-水', 'kanji-日'],
    meaning: 'Wednesday',
    meanings: ['wednesday'],
    reading: 'すいようび',
    acceptedReadings: ['すいようび'],
    partOfSpeech: 'noun',
    mnemonic: 'Water (すい) + day of the week (ようび) = Wednesday!',
    sentence: { jp: '水曜日にテストがあります。', en: 'There is a test on Wednesday.' }
  },
  {
    id: 'vocab-森林',
    type: 'vocab',
    level: 2,
    char: '森林',
    kanji: ['kanji-森', 'kanji-林'],
    meaning: 'Forest',
    meanings: ['forest', 'woods', 'woodland'],
    reading: 'しんりん',
    acceptedReadings: ['しんりん'],
    partOfSpeech: 'noun',
    mnemonic: 'Put Forest (しん) and Woods (りん) together for vast deep woodlands.',
    sentence: { jp: '森林を歩きます。', en: 'I walk through the forest.' }
  },

  // =========================================================================
  // LEVEL 3 — Mind, Home & Learning (Child, Roof, Woman, Gate, Heart)
  // =========================================================================
  {
    id: 'rad-child',
    type: 'radical',
    level: 3,
    char: '子',
    meaning: 'Child',
    meanings: ['child', 'kid'],
    mnemonic: 'A bundled baby stretching both arms out — a happy child.'
  },
  {
    id: 'rad-woman',
    type: 'radical',
    level: 3,
    char: '女',
    meaning: 'Woman',
    meanings: ['woman', 'female'],
    mnemonic: 'A graceful kneeling figure with arms crossed — a woman.'
  },
  {
    id: 'rad-roof',
    type: 'radical',
    level: 3,
    char: '宀',
    meaning: 'Roof',
    meanings: ['roof', 'house'],
    mnemonic: 'A snug triangular roof covering everything safely underneath.'
  },
  {
    id: 'rad-gate',
    type: 'radical',
    level: 3,
    char: '門',
    meaning: 'Gate',
    meanings: ['gate', 'door'],
    mnemonic: 'Two tall swinging saloon doors forming a grand entrance gate.'
  },
  {
    id: 'rad-ear',
    type: 'radical',
    level: 3,
    char: '耳',
    meaning: 'Ear',
    meanings: ['ear', 'listen'],
    mnemonic: 'The curves and ridges of a human ear listening carefully.'
  },

  // Level 3 Kanji
  {
    id: 'kanji-好',
    type: 'kanji',
    level: 3,
    char: '好',
    radicals: ['rad-woman', 'rad-child'],
    meaning: 'Like',
    meanings: ['like', 'love', 'fond'],
    readings: { on: ['こう'], kun: ['す', 'この'] },
    primaryReadingType: 'kun',
    acceptedReadings: ['す', 'すき', 'この', 'こう'],
    mnemonic: 'A Woman holding her Child close — the purest feeling of Like and love.',
    readingMnemonic: 'You SKI (す) with the people you really Like.'
  },
  {
    id: 'kanji-安',
    type: 'kanji',
    level: 3,
    char: '安',
    radicals: ['rad-roof', 'rad-woman'],
    meaning: 'Cheap',
    meanings: ['cheap', 'safe', 'peaceful', 'calm'],
    readings: { on: ['あん'], kun: ['やす'] },
    primaryReadingType: 'on',
    acceptedReadings: ['あん', 'やす', 'やすい'],
    mnemonic: 'A Woman safely tucked under her own Roof feels peaceful and secure (and it’s cheap to stay in!).',
    readingMnemonic: 'Aunt ANNe (あん) always finds the cheapest, safest hotels.'
  },
  {
    id: 'kanji-字',
    type: 'kanji',
    level: 3,
    char: '字',
    radicals: ['rad-roof', 'rad-child'],
    meaning: 'Character',
    meanings: ['character', 'letter', 'symbol'],
    readings: { on: ['じ'], kun: ['あざ'] },
    primaryReadingType: 'on',
    acceptedReadings: ['じ', 'あざ'],
    mnemonic: 'A Child practicing writing every single Character safely under a Roof.',
    readingMnemonic: '"GEE" (じ), that child draws neat characters!'
  },
  {
    id: 'kanji-聞',
    type: 'kanji',
    level: 3,
    char: '聞',
    radicals: ['rad-gate', 'rad-ear'],
    meaning: 'Hear',
    meanings: ['hear', 'listen', 'ask'],
    readings: { on: ['ぶん', 'もん'], kun: ['き'] },
    primaryReadingType: 'kun',
    acceptedReadings: ['き', 'きく', 'ぶん', 'もん'],
    mnemonic: 'Press your Ear right up against the Gate to Hear everything going on inside.',
    readingMnemonic: 'Use a KEY (き) hole in the gate to listen in.'
  },
  {
    id: 'kanji-間',
    type: 'kanji',
    level: 3,
    char: '間',
    radicals: ['rad-gate', 'rad-sun'],
    meaning: 'Interval',
    meanings: ['interval', 'between', 'space', 'time'],
    readings: { on: ['かん', 'けん'], kun: ['あいだ', 'ま'] },
    primaryReadingType: 'on',
    acceptedReadings: ['かん', 'けん', 'あいだ', 'ま'],
    mnemonic: 'Sunlight peeking right through the crack of a closed Gate — the space and Interval between.',
    readingMnemonic: 'You CAN (かん) slip into the gap between the gates.'
  },

  // Level 3 Vocab
  {
    id: 'vocab-好き',
    type: 'vocab',
    level: 3,
    char: '好き',
    kanji: ['kanji-好'],
    meaning: 'Like',
    meanings: ['like', 'love', 'favorite'],
    reading: 'すき',
    acceptedReadings: ['すき'],
    partOfSpeech: 'na-adj',
    mnemonic: 'Straight from Like (す) plus き — the go-to word for things you love.',
    sentence: { jp: '音楽が好きです。', en: 'I like music.' }
  },
  {
    id: 'vocab-安心',
    type: 'vocab',
    level: 3,
    char: '安心',
    kanji: ['kanji-安'],
    meaning: 'Relief',
    meanings: ['relief', 'peace of mind', 'reassured'],
    reading: 'あんしん',
    acceptedReadings: ['あんしん'],
    partOfSpeech: 'noun',
    mnemonic: 'Safe/Peaceful (あん) + Heart/Mind (しん) = deep Relief and peace of mind.',
    sentence: { jp: 'それを聞いて安心しました。', en: 'I felt relieved hearing that.' }
  },
  {
    id: 'vocab-文字',
    type: 'vocab',
    level: 3,
    char: '文字',
    kanji: ['kanji-字'],
    meaning: 'Character',
    meanings: ['character', 'letter', 'letters', 'writing'],
    reading: 'もじ',
    acceptedReadings: ['もじ'],
    partOfSpeech: 'noun',
    mnemonic: 'Written symbol + Character (じ) gives 文字 — any letter or kanji character.',
    sentence: { jp: 'この文字はきれいです。', en: 'This character is pretty.' }
  },
  {
    id: 'vocab-時間',
    type: 'vocab',
    level: 3,
    char: '時間',
    kanji: ['kanji-間'],
    meaning: 'Time',
    meanings: ['time', 'hour', 'hours'],
    reading: 'じかん',
    acceptedReadings: ['じかん'],
    partOfSpeech: 'noun',
    mnemonic: 'Hour + Interval (かん) = Time itself.',
    sentence: { jp: '時間がありません。', en: 'I don’t have time.' }
  }
];

export const KANJI_BY_ID = new Map(KANJI_CURRICULUM.map(item => [item.id, item]));

export const SRS_STAGES = [
  { name: 'Locked', short: 'Locked', intervalMs: 0 },
  { name: 'Lesson', short: 'Lesson', intervalMs: 0 },
  { name: 'Apprentice 1', short: 'App 1', intervalMs: 4 * 3600 * 1000 },
  { name: 'Apprentice 2', short: 'App 2', intervalMs: 8 * 3600 * 1000 },
  { name: 'Apprentice 3', short: 'App 3', intervalMs: 24 * 3600 * 1000 },
  { name: 'Apprentice 4', short: 'App 4', intervalMs: 48 * 3600 * 1000 },
  { name: 'Guru 1', short: 'Guru 1', intervalMs: 7 * 86400 * 1000 },
  { name: 'Guru 2', short: 'Guru 2', intervalMs: 14 * 86400 * 1000 },
  { name: 'Master', short: 'Master', intervalMs: 30 * 86400 * 1000 },
  { name: 'Enlightened', short: 'Enlight', intervalMs: 120 * 86400 * 1000 },
  { name: 'Burned', short: 'Burned', intervalMs: Infinity }
];

export function getStageInfo(stage = 1) {
  return SRS_STAGES[Math.max(0, Math.min(SRS_STAGES.length - 1, stage))];
}
