/**
 * JLPT N5 -> N4 -> N3 Grammar Roadmap Curriculum
 * Grouped into logical chapters with concise structures, explanations, and example sentences.
 */

export const GRAMMAR_LEVEL_XP = { N5: 25, N4: 35, N3: 50 };

export const GRAMMAR_ROADMAP = [
  // =========================================================================
  // JLPT N5 — Core Foundations
  // =========================================================================
  {
    id: 'n5-particles',
    level: 'N5',
    title: 'Core Particles',
    items: [
      { id: 'n5-wa', pattern: '〜は', meaning: 'Topic marker', form: 'Noun + は', desc: 'Marks what the sentence is about (“as for…”). Pronounced “wa”.', jp: '私は学生です。', en: 'As for me, I am a student.' },
      { id: 'n5-ga', pattern: '〜が', meaning: 'Subject marker', form: 'Noun + が', desc: 'Identifies the specific subject, new information, or target of feelings/abilities.', jp: '猫がいます。', en: 'There is a cat.' },
      { id: 'n5-wo', pattern: '〜を', meaning: 'Direct object marker', form: 'Noun + を + Verb', desc: 'Marks the thing directly acted upon by a transitive verb.', jp: '水を飲みます。', en: 'I drink water.' },
      { id: 'n5-ni', pattern: '〜に', meaning: 'Destination / specific time / location', form: 'Noun + に', desc: 'Marks exact time, destination, recipient, or static existence location.', jp: '七時に起きます。', en: 'I wake up at 7 o’clock.' },
      { id: 'n5-de', pattern: '〜で', meaning: 'Action location / means', form: 'Noun + で', desc: 'Marks where an action happens or the tool/transport used.', jp: '図書館で勉強します。', en: 'I study at the library.' },
      { id: 'n5-e', pattern: '〜へ', meaning: 'Direction marker', form: 'Place + へ', desc: 'Indicates heading toward a place or direction. Pronounced “e”.', jp: '日本へ行きます。', en: 'I am going to Japan.' },
      { id: 'n5-to', pattern: '〜と', meaning: 'And (exhaustive) / with', form: 'Noun + と + Noun', desc: 'Connects a complete list of nouns or marks who you do something with.', jp: '友達と映画を見ました。', en: 'I watched a movie with a friend.' },
      { id: 'n5-mo', pattern: '〜も', meaning: 'Also / too', form: 'Noun + も', desc: 'Replaces は, が, or を to mean “also / as well”.', jp: '私も行きます。', en: 'I am going too.' },
      { id: 'n5-no', pattern: '〜の', meaning: 'Possessive / noun connector', form: 'Noun A + の + Noun B', desc: 'Shows possession, origin, or describes one noun with another.', jp: 'これは私の本です。', en: 'This is my book.' },
      { id: 'n5-kara-made', pattern: '〜から・〜まで', meaning: 'From … until …', form: 'Time/Place + から + まで', desc: 'Marks a starting point and ending point in time or space.', jp: '九時から五時まで働きます。', en: 'I work from 9 to 5.' },
      { id: 'n5-ya', pattern: '〜や（〜など）', meaning: 'And (non-exhaustive list)', form: 'A や B (など)', desc: 'Lists a few representative examples among others.', jp: 'りんごやバナナなどを買いました。', en: 'I bought things like apples and bananas.' },
      { id: 'n5-ka', pattern: '〜か', meaning: 'Question marker / or', form: 'Sentence + か', desc: 'Turns a statement into a polite question; between nouns means “or”.', jp: 'これは何ですか。', en: 'What is this?' }
    ]
  },
  {
    id: 'n5-basics',
    level: 'N5',
    title: 'Copula, Existence & Nuance',
    items: [
      { id: 'n5-desu', pattern: 'です・だ', meaning: 'To be (polite / plain)', form: 'Noun/Adj + です・だ', desc: 'Links subject and predicate; past is でした / だった.', jp: '今日は雨です。', en: 'It is rainy today.' },
      { id: 'n5-ja-nai', pattern: '〜じゃありません・ではない', meaning: 'Is not (negative copula)', form: 'Noun + じゃありません', desc: 'Negates nouns and な-adjectives.', jp: '私は先生じゃありません。', en: 'I am not a teacher.' },
      { id: 'n5-aru-iru', pattern: '〜があります・います', meaning: 'There is / to have', form: 'Noun + が ある / いる', desc: 'ある for inanimate objects, plants, and events; いる for people and animals.', jp: '机の上に本があります。', en: 'There is a book on the desk.' },
      { id: 'n5-ne-yo', pattern: '〜ね・〜よ', meaning: 'Right? / I tell you', form: 'Sentence + ね / よ', desc: 'ね seeks agreement; よ shares new information with gentle emphasis.', jp: 'いい天気ですね。', en: 'Nice weather, isn’t it?' },
      { id: 'n5-koso-ado', pattern: 'これ・それ・あれ・どれ', meaning: 'This / that / that over there / which', form: 'Standalone demonstrative', desc: 'Core spatial/reference series (also この・その・あの・どの + noun).', jp: 'あれは何ですか。', en: 'What is that over there?' },
      { id: 'n5-suki-kirai', pattern: '〜が好き・嫌い', meaning: 'To like / dislike', form: 'Noun + が 好き / 嫌い', desc: 'Uses が (not を) to mark what you like or dislike.', jp: '音楽が好きです。', en: 'I like music.' },
      { id: 'n5-counters', pattern: 'Counters（〜つ・〜人・〜枚・〜本）', meaning: 'Counting objects & people', form: 'Number + Counter', desc: 'Essential N5 counters: つ (general), 人 (people), 枚 (flat), 本 (long).', jp: 'りんごを三つください。', en: 'Please give me three apples.' }
    ]
  },
  {
    id: 'n5-verbs',
    level: 'N5',
    title: 'Essential Verb Forms',
    items: [
      { id: 'n5-masu', pattern: '〜ます・ません・ました', meaning: 'Polite verb conjugations', form: 'Stem + ます', desc: 'Non-past positive, negative, past, and past negative polite forms.', jp: '毎日日本語を勉強します。', en: 'I study Japanese every day.' },
      { id: 'n5-te-form', pattern: '〜て (て-form)', meaning: 'Connecting actions & base form', form: 'Verb te-form', desc: 'Connects sequential actions and unlocks dozens of grammar patterns.', jp: '起きて、顔を洗います。', en: 'I wake up and wash my face.' },
      { id: 'n5-te-iru', pattern: '〜ている', meaning: 'Ongoing action / resulting state', form: 'Verb て + いる', desc: 'Expresses “is doing” or a continuing state (like knowing or being married).', jp: '今、本を読んでいます。', en: 'I am reading a book right now.' },
      { id: 'n5-te-kudasai', pattern: '〜てください', meaning: 'Please do …', form: 'Verb て + ください', desc: 'Makes a polite request or instruction.', jp: 'ちょっと待ってください。', en: 'Please wait a moment.' },
      { id: 'n5-te-mo-ii', pattern: '〜てもいいです', meaning: 'May I / it’s okay to …', form: 'Verb て + もいい', desc: 'Asks for or grants permission.', jp: '写真を撮ってもいいですか。', en: 'May I take a photo?' },
      { id: 'n5-te-wa-ikenai', pattern: '〜てはいけません', meaning: 'Must not …', form: 'Verb て + はいけない', desc: 'Expresses prohibition or strong “not allowed”.', jp: 'ここでタバコを吸ってはいけません。', en: 'You must not smoke here.' },
      { id: 'n5-nai-form', pattern: '〜ない (ない-form)', meaning: 'Plain negative verb form', form: 'Verb ない-form', desc: 'Foundation for casual negation and negative grammar patterns.', jp: '今日は行かない。', en: 'I’m not going today.' },
      { id: 'n5-naide-kudasai', pattern: '〜ないでください', meaning: 'Please don’t …', form: 'Verb ない + でください', desc: 'Politely asks someone not to do something.', jp: '忘れないでください。', en: 'Please don’t forget.' },
      { id: 'n5-nakereba', pattern: '〜なければなりません', meaning: 'Have to / must …', form: 'Verb ない → なければなりません', desc: 'Expresses obligation (“must do”).', jp: '薬を飲まなければなりません。', en: 'I have to take medicine.' },
      { id: 'n5-koto-ga-aru', pattern: '〜たことがある', meaning: 'Have done (experience)', form: 'Verb た + ことがある', desc: 'Talks about past life experiences.', jp: '富士山に登ったことがあります。', en: 'I have climbed Mt. Fuji.' }
    ]
  },
  {
    id: 'n5-adj-plan',
    level: 'N5',
    title: 'Adjectives, Comparisons & Plans',
    items: [
      { id: 'n5-i-adj', pattern: 'い-adjectives', meaning: 'Adjectives ending in い', form: '〜い / 〜くない / 〜かった', desc: 'Conjugate directly for negative and past tense.', jp: '昨日はとても暑かったです。', en: 'Yesterday was very hot.' },
      { id: 'n5-na-adj', pattern: 'な-adjectives', meaning: 'Adjectival nouns', form: 'Adj + な + Noun', desc: 'Require な before a noun and conjugate like nouns with です.', jp: 'ここは静かな町です。', en: 'This is a quiet town.' },
      { id: 'n5-tai', pattern: '〜たいです', meaning: 'Want to do …', form: 'Verb stem + たい', desc: 'Expresses the speaker’s personal desire to perform an action.', jp: '京都に行きたいです。', en: 'I want to go to Kyoto.' },
      { id: 'n5-tsumori', pattern: '〜つもりです', meaning: 'Plan / intend to …', form: 'Verb dict/ない + つもり', desc: 'States a clear personal plan or intention.', jp: '来年留学するつもりです。', en: 'I plan to study abroad next year.' },
      { id: 'n5-ni-iku', pattern: '〜に行きます', meaning: 'Go in order to …', form: 'Verb stem / Noun + に + 行く', desc: 'Expresses the purpose of going, coming, or returning.', jp: 'ランチを食べに行きます。', en: 'I’m going to eat lunch.' },
      { id: 'n5-yori-houga', pattern: '〜より〜のほうが', meaning: 'More … than …', form: 'B より A のほうが Adj', desc: 'Compares two things directly.', jp: 'バスより電車のほうが早いです。', en: 'Trains are faster than buses.' },
      { id: 'n5-ichiban', pattern: '〜の中で〜が一番', meaning: 'The most … among …', form: 'Group の中で A が一番 Adj', desc: 'Expresses superlatives.', jp: '季節の中で春が一番好きです。', en: 'Among all seasons, I like spring best.' },
      { id: 'n5-kara-reason', pattern: '〜から (because)', meaning: 'Reason / cause', form: 'Clause + から', desc: 'Explains a reason clearly in spoken and polite Japanese.', jp: '時間がないから、急ぎましょう。', en: 'Because there’s no time, let’s hurry.' },
      { id: 'n5-mae-ato', pattern: '〜前に / 〜あとで', meaning: 'Before / after …', form: 'Verb dict + 前に / た + あとで', desc: 'Orders two events in time.', jp: '寝る前に歯を磨きます。', en: 'I brush my teeth before sleeping.' },
      { id: 'n5-mashou', pattern: '〜ましょう・〜ませんか', meaning: 'Let’s / won’t you …?', form: 'Stem + ましょう / ませんか', desc: 'Invites or suggests doing something together.', jp: '一緒に昼ごはんを食べませんか。', en: 'Won’t you eat lunch with me?' },
      { id: 'n5-koto-ga-dekiru', pattern: '〜ことができる', meaning: 'Can / be able to …', form: 'Verb dict + ことができる', desc: 'Expresses ability or possibility.', jp: 'ピアノを弾くことができます。', en: 'I can play the piano.' }
    ]
  },

  // =========================================================================
  // JLPT N4 — Everyday Fluency
  // =========================================================================
  {
    id: 'n4-te-aux',
    level: 'N4',
    title: 'Giving, Receiving & Auxiliary 〜て',
    items: [
      { id: 'n4-te-ageru', pattern: '〜てあげる', meaning: 'Do something for someone', form: 'Verb て + あげる', desc: 'Doing a favor outward for another person.', jp: '弟に英語を教えてあげました。', en: 'I taught English for my younger brother.' },
      { id: 'n4-te-kureru', pattern: '〜てくれる', meaning: 'Someone does for me', form: 'Verb て + くれる', desc: 'Someone kindly does a favor for you (or your in-group).', jp: '友達が駅まで送ってくれました。', en: 'My friend kindly drove me to the station.' },
      { id: 'n4-te-morau', pattern: '〜てもらう', meaning: 'Have someone do …', form: 'Person に Verb て + もらう', desc: 'Receiving a favor or getting someone to do something.', jp: '先生に漢字を直してもらいました。', en: 'I had my teacher correct my kanji.' },
      { id: 'n4-te-miru', pattern: '〜てみる', meaning: 'Try doing …', form: 'Verb て + みる', desc: 'Trying something out to see what happens.', jp: 'このラーメンを食べてみたいです。', en: 'I want to try eating this ramen.' },
      { id: 'n4-te-shimau', pattern: '〜てしまう（〜ちゃう）', meaning: 'Finish completely / regretfully', form: 'Verb て + しまう', desc: 'Marks completion or an unintended/regrettable outcome.', jp: '財布を忘れてしまいました。', en: 'I accidentally forgot my wallet.' },
      { id: 'n4-te-oku', pattern: '〜ておく', meaning: 'Do in advance / leave as is', form: 'Verb て + おく', desc: 'Prepares something ahead of time for later use.', jp: 'ホテルを予約しておきます。', en: 'I’ll book the hotel in advance.' },
      { id: 'n4-te-aru', pattern: '〜てある', meaning: 'Has been done (state)', form: 'Transitive Verb て + ある', desc: 'Focuses on the intentional resulting state left behind.', jp: '窓が開けてあります。', en: 'The window has been left open.' },
      { id: 'n4-te-kara', pattern: '〜てから', meaning: 'After doing …', form: 'Verb て + から', desc: 'Emphasizes strict order: B only after A is complete.', jp: '手を洗ってから食べてください。', en: 'Please wash your hands before eating.' }
    ]
  },
  {
    id: 'n4-cond-reason',
    level: 'N4',
    title: 'Conditionals, Contrast & Clauses',
    items: [
      { id: 'n4-tara', pattern: '〜たら', meaning: 'If / when (most versatile)', form: 'Past plain + ら', desc: 'Works for one-time events, hypotheticals, and “when it happens”.', jp: '雨が降ったら、中止します。', en: 'If it rains, we will cancel.' },
      { id: 'n4-ba', pattern: '〜ば', meaning: 'If (general condition)', form: 'Verb えば / い-adj ければ', desc: 'Highlights the logical condition needed for a result.', jp: '練習すれば上手になります。', en: 'If you practice, you will get better.' },
      { id: 'n4-nara', pattern: '〜なら', meaning: 'If it’s the case that …', form: 'Plain + なら', desc: 'Responds to a topic/context already mentioned.', jp: '京都へ行くなら、秋がいいです。', en: 'If you’re going to Kyoto, autumn is best.' },
      { id: 'n4-to-cond', pattern: '〜と (conditional)', meaning: 'Whenever / naturally leads to', form: 'Verb dict + と', desc: 'Describes automatic, habitual, or inevitable consequences.', jp: '春になると桜が咲きます。', en: 'When spring comes, cherry blossoms bloom.' },
      { id: 'n4-noni', pattern: '〜のに', meaning: 'Even though / despite', form: 'Plain (な) + のに', desc: 'Shows surprise, frustration, or unmet expectation.', jp: '勉強したのに、合格できませんでした。', en: 'Even though I studied, I didn’t pass.' },
      { id: 'n4-node', pattern: '〜ので', meaning: 'So / because (softer)', form: 'Plain (な) + ので', desc: 'Objective, softer reason clause than から.', jp: '体調が悪いので、早く帰ります。', en: 'Since I feel unwell, I’ll go home early.' },
      { id: 'n4-shi', pattern: '〜し', meaning: 'And also / for reasons like', form: 'Plain + し', desc: 'Stacks multiple reasons or qualities naturally.', jp: 'ここは安いし、美味しいです。', en: 'This place is cheap, and tasty too.' },
      { id: 'n4-nagara', pattern: '〜ながら', meaning: 'While doing …', form: 'Verb stem + ながら', desc: 'Two simultaneous actions by the same person.', jp: '音楽を聞きながら歩きます。', en: 'I walk while listening to music.' },
      { id: 'n4-tari', pattern: '〜たり〜たりする', meaning: 'Do things like A and B', form: 'Verb た + り + Verb た + り', desc: 'Lists representative actions non-exhaustively.', jp: '休日は掃除したり寝たりします。', en: 'On days off I do things like clean and sleep.' }
    ]
  },
  {
    id: 'n4-voice-thought',
    level: 'N4',
    title: 'Potential, Passive, Causative & Quotes',
    items: [
      { id: 'n4-potential', pattern: 'Potential Form（〜える・られる）', meaning: 'Can / able to', form: 'u→eru / る→られる', desc: 'Compact verb conjugation expressing ability or possibility.', jp: '日本語が少し話せます。', en: 'I can speak a little Japanese.' },
      { id: 'n4-passive', pattern: 'Passive Form（〜れる・られる）', meaning: 'To be done (passive)', form: 'a→れる / る→られる', desc: 'Subject receives the action (often with an affected nuance).', jp: '雨に降られました。', en: 'I got rained on.' },
      { id: 'n4-causative', pattern: 'Causative Form（〜せる・させる）', meaning: 'Make / let someone do', form: 'a→せる / る→させる', desc: 'Directing or permitting someone else to act.', jp: '先生は学生に発表させました。', en: 'The teacher had the students present.' },
      { id: 'n4-caus-pass', pattern: 'Causative-Passive（〜させられる）', meaning: 'Be forced to do …', form: 'Causative + passive', desc: 'Expresses reluctantly having to do something because of someone else.', jp: '子供の頃、毎日ピアノを練習させられた。', en: 'As a kid, I was made to practice piano every day.' },
      { id: 'n4-to-iu', pattern: '〜と言う', meaning: 'To say that …', form: 'Plain + と言う', desc: 'Quotes direct or indirect speech.', jp: '彼は明日来ると言いました。', en: 'He said he would come tomorrow.' },
      { id: 'n4-to-omou', pattern: '〜と思う', meaning: 'To think that …', form: 'Plain + と思う', desc: 'Expresses an opinion or belief.', jp: 'これはいいアイデアだと思います。', en: 'I think this is a good idea.' },
      { id: 'n4-ka-dou-ka', pattern: '〜かどうか', meaning: 'Whether or not …', form: 'Plain + かどうか', desc: 'Embeds a yes/no question inside a sentence.', jp: '行くかどうかまだ決めていません。', en: 'I haven’t decided whether to go or not.' },
      { id: 'n4-you-ni-naru', pattern: '〜ようになる', meaning: 'Come to / become able to', form: 'Verb dict/ない + ようになる', desc: 'Describes a gradual shift in habit or ability.', jp: '最近、納豆が食べられるようになりました。', en: 'Recently, I became able to eat natto.' }
    ]
  },
  {
    id: 'n4-nuance',
    level: 'N4',
    title: 'Appearance, Volition & Nuance',
    items: [
      { id: 'n4-volitional', pattern: '〜ようと思う', meaning: 'Thinking of doing …', form: 'Volitional + と思う', desc: 'Softly shares an intention or plan.', jp: '週末は映画を見ようと思います。', en: 'I’m thinking of watching a movie this weekend.' },
      { id: 'n4-hou-ga-ii', pattern: '〜ほうがいい', meaning: 'Had better / should …', form: 'Verb た / ない + ほうがいい', desc: 'Gives practical advice or recommendation.', jp: '今日は早く寝たほうがいいよ。', en: 'You should go to bed early today.' },
      { id: 'n4-nakute-mo-ii', pattern: '〜なくてもいい', meaning: 'Don’t have to …', form: 'Verb ない → なくてもいい', desc: 'Removes obligation or necessity.', jp: '急がなくてもいいです。', en: 'You don’t have to hurry.' },
      { id: 'n4-sou-look', pattern: '〜そう (appearance)', meaning: 'Looks like / seems about to', form: 'Stem / Adj + そう', desc: 'Guess based on direct visual impression.', jp: 'このケーキは美味しそうです。', en: 'This cake looks delicious.' },
      { id: 'n4-sou-hear', pattern: '〜そうです (hearsay)', meaning: 'I heard that …', form: 'Plain + そうです', desc: 'Relays second-hand information or news.', jp: '明日は雪が降るそうです。', en: 'I heard it will snow tomorrow.' },
      { id: 'n4-rashii', pattern: '〜らしい', meaning: 'Seems like / apparently', form: 'Plain + らしい', desc: 'Inference from indirect evidence or rumors.', jp: '彼女は引っ越すらしい。', en: 'Apparently she is moving.' },
      { id: 'n4-mitai', pattern: '〜みたい・〜よう', meaning: 'Like / appears that', form: 'Plain + みたい / のよう', desc: 'Visual resemblance or polite conjecture (みたい is casual).', jp: '風邪をひいたみたいです。', en: 'It seems like I caught a cold.' },
      { id: 'n4-hazu', pattern: '〜はずだ', meaning: 'Should be / expected to', form: 'Plain (な) + はず', desc: 'Strong logical expectation based on known facts.', jp: '彼はもう着いているはずです。', en: 'He should have arrived already.' },
      { id: 'n4-kamo', pattern: '〜かもしれない', meaning: 'Might / maybe', form: 'Plain + かもしれない', desc: 'Possibility without certainty.', jp: '電車が遅れるかもしれません。', en: 'The train might be delayed.' },
      { id: 'n4-ni-naru-suru', pattern: '〜になる・〜にする', meaning: 'Become / decide on', form: 'Adj/Noun + になる・にする', desc: 'Change of state vs. conscious choice.', jp: 'コーヒーにします。', en: 'I’ll go with coffee.' },
      { id: 'n4-tokoro', pattern: '〜ところだ', meaning: 'About to / in the middle of / just', form: 'Dict / ている / た + ところ', desc: 'Pinpoints exact phase of an action.', jp: '今、家を出るところです。', en: 'I’m just about to leave home.' },
      { id: 'n4-bakari', pattern: '〜ばかり', meaning: 'Just did / nothing but', form: 'Verb た + ばかり / Noun ばかり', desc: 'Feels very recent even if some time passed.', jp: 'さっき食べたばかりです。', en: 'I just ate a moment ago.' },
      { id: 'n4-sugiru', pattern: '〜すぎる', meaning: 'Too / excessively', form: 'Stem / Adj + すぎる', desc: 'Shows something went beyond a comfortable limit.', jp: '昨日食べすぎました。', en: 'I ate too much yesterday.' },
      { id: 'n4-yasui-nikui', pattern: '〜やすい・〜にくい', meaning: 'Easy to / hard to …', form: 'Verb stem + やすい / にくい', desc: 'Describes how effortless or difficult an action feels.', jp: 'このアプリは使いやすいです。', en: 'This app is easy to use.' },
      { id: 'n4-nitsure', pattern: '〜ようにする', meaning: 'Make sure / try to …', form: 'Verb dict/ない + ようにする', desc: 'Shows conscious daily effort to build a habit.', jp: '毎日野菜を食べるようにしています。', en: 'I make a point to eat vegetables every day.' }
    ]
  },

  // =========================================================================
  // JLPT N3 — Intermediate Expression
  // =========================================================================
  {
    id: 'n3-contrast',
    level: 'N3',
    title: 'Contrast, Cause & Attribution',
    items: [
      { id: 'n3-kuse-ni', pattern: '〜くせに', meaning: 'Even though (critical)', form: 'Plain (な/の) + くせに', desc: 'Points out a contradiction with annoyance or criticism.', jp: '知らないくせに、何でも言う。', en: 'Even though they don’t know, they say anything.' },
      { id: 'n3-mono-no', pattern: '〜ものの', meaning: 'Although / admittedly', form: 'Plain + ものの', desc: 'Acknowledges a fact before introducing a contrasting reality.', jp: '免許は取ったものの、まだ運転していない。', en: 'Although I got my license, I haven’t driven yet.' },
      { id: 'n3-ni-mo-kakawarazu', pattern: '〜にもかかわらず', meaning: 'In spite of / despite', form: 'Plain/Noun + にもかかわらず', desc: 'Formal concession stronger than のに.', jp: '台風にもかかわらず、試合は行われた。', en: 'Despite the typhoon, the match was held.' },
      { id: 'n3-wake-dewa-nai', pattern: '〜わけではない', meaning: 'It’s not that …', form: 'Plain (な) + わけではない', desc: 'Softens or clarifies a partial negation.', jp: '嫌いなわけではありません。', en: 'It’s not that I dislike it.' },
      { id: 'n3-okage-de', pattern: '〜おかげで', meaning: 'Thanks to …', form: 'Plain (な/の) + おかげで', desc: 'Credits a positive outcome to someone or something.', jp: 'あなたのおかげで助かりました。', en: 'Thanks to you, I was saved.' },
      { id: 'n3-sei-de', pattern: '〜せいで', meaning: 'Because of (blame)', form: 'Plain (な/の) + せいで', desc: 'Blames a negative outcome on a cause.', jp: '雨のせいで、ピクニックが中止になった。', en: 'Because of the rain, the picnic was canceled.' },
      { id: 'n3-tame-ni', pattern: '〜ため（に）', meaning: 'In order to / due to', form: 'Dict / Noun の + ために', desc: 'Formal purpose or cause marker.', jp: '健康のために走っています。', en: 'I run for my health.' },
      { id: 'n3-ni-yotte', pattern: '〜によって', meaning: 'Depending on / by means of', form: 'Noun + によって', desc: 'Means, passive agent, or variation depending on factor.', jp: '人によって意見が違います。', en: 'Opinions differ depending on the person.' },
      { id: 'n3-bakari-ni', pattern: '〜ばかりに', meaning: 'Simply because (regret)', form: 'Plain + ばかりに', desc: 'Single unfortunate reason leading to regret.', jp: '嘘をついたばかりに信用を失った。', en: 'Just because I lied, I lost trust.' }
    ]
  },
  {
    id: 'n3-time',
    level: 'N3',
    title: 'Time, Sequence & Trends',
    items: [
      { id: 'n3-uchi-ni', pattern: '〜うちに', meaning: 'While (before it changes)', form: 'Plain / ている / ない + うちに', desc: 'Do something before a temporary state disappears.', jp: '温かいうちに食べてください。', en: 'Please eat while it’s still warm.' },
      { id: 'n3-tabi-ni', pattern: '〜たびに', meaning: 'Every time …', form: 'Verb dict / Noun の + たびに', desc: 'Whenever A occurs, B reliably happens too.', jp: 'この曲を聞くたびに、夏を思い出す。', en: 'Every time I hear this song, I remember summer.' },
      { id: 'n3-ta-totan', pattern: '〜たとたん（に）', meaning: 'The instant / just as', form: 'Verb た + とたん', desc: 'Immediate, often surprising next event.', jp: '外に出たとたん、雨が降り出した。', en: 'The moment I stepped outside, it started raining.' },
      { id: 'n3-saichuu', pattern: '〜最中に', meaning: 'Right in the middle of', form: 'ている / Noun の + 最中に', desc: 'Action interrupted at its peak.', jp: '会議の最中に電話が鳴った。', en: 'My phone rang right in the middle of the meeting.' },
      { id: 'n3-sai-ni', pattern: '〜際（に）', meaning: 'On the occasion of / when', form: 'Dict / Noun の + 際に', desc: 'Polite/formal equivalent of ときに.', jp: 'ご来店の際はお知らせください。', en: 'Please let us know when you visit.' },
      { id: 'n3-bakari-de', pattern: '〜ばかりで（一方だ）', meaning: 'Only getting more …', form: 'Verb dict + 一方だ', desc: 'Continuous one-way trend (often worsening or growing).', jp: '物価は上がる一方だ。', en: 'Prices just keep rising.' },
      { id: 'n3-ippou-de', pattern: '〜一方（で）', meaning: 'On the other hand / while', form: 'Plain + 一方で', desc: 'Contrasts two coexisting aspects or sides.', jp: '便利な一方で、問題もある。', en: 'While convenient, it also has problems.' },
      { id: 'n3-kawari-ni', pattern: '〜かわりに', meaning: 'Instead of / in exchange for', form: 'Dict / Noun の + かわりに', desc: 'Replacement or trade-off.', jp: 'コーヒーのかわりにお茶を飲んだ。', en: 'I drank tea instead of coffee.' },
      { id: 'n3-tsuide-ni', pattern: '〜ついでに', meaning: 'While I’m at it / incidentally', form: 'Dict / た / Noun の + ついでに', desc: 'Piggybacks a small errand onto a main task.', jp: '買い物のついでに手紙を出した。', en: 'While out shopping, I mailed the letter.' },
      { id: 'n3-ni-shitagatte', pattern: '〜にしたがって', meaning: 'As / in accordance with', form: 'Dict / Noun + にしたがって', desc: 'Parallel change or following instructions.', jp: '年を取るにしたがって、考え方も変わる。', en: 'As you grow older, your thinking changes too.' }
    ]
  },
  {
    id: 'n3-logic',
    level: 'N3',
    title: 'Logic, Limits & Decisions',
    items: [
      { id: 'n3-sae-ba', pattern: '〜さえ〜ば', meaning: 'As long as / if only', form: 'Noun/Stem + さえ + ば', desc: 'Marks the single minimum requirement.', jp: '時間さえあれば、何でもできる。', en: 'As long as I have time, I can do anything.' },
      { id: 'n3-kagiri', pattern: '〜限り（は）', meaning: 'As long as / as far as', form: 'Plain + 限り', desc: 'Sets a boundary of condition or knowledge.', jp: '私の知る限り、彼は来ない。', en: 'As far as I know, he isn’t coming.' },
      { id: 'n3-zaru-wo-enai', pattern: '〜ざるを得ない', meaning: 'Have no choice but to', form: 'Verb ない → ざるを得ない', desc: 'Formal reluctant necessity.', jp: '予定を変更せざるを得ない。', en: 'We have no choice but to change the schedule.' },
      { id: 'n3-wake-ga-nai', pattern: '〜わけがない', meaning: 'There’s no way that …', form: 'Plain + わけがない', desc: 'Strong logical impossibility.', jp: 'そんな簡単な問題を間違えるわけがない。', en: 'There’s no way I’d miss such an easy question.' },
      { id: 'n3-wake-niwa-ikanai', pattern: '〜わけにはいかない', meaning: 'Cannot afford to / can’t bring myself to', form: 'Verb dict + わけにはいかない', desc: 'Social, moral, or practical constraint.', jp: '明日は試験だから、休むわけにはいかない。', en: 'I have an exam tomorrow, so I can’t take off.' },
      { id: 'n3-shika-nai', pattern: '〜しかない', meaning: 'Have no choice but …', form: 'Verb dict + しかない', desc: 'Everyday spoken “only option left”.', jp: '歩いて帰るしかない。', en: 'We have no choice but to walk home.' },
      { id: 'n3-koto-ni-suru-naru', pattern: '〜ことにする・〜ことになる', meaning: 'Decide to / it’s been decided', form: 'Verb dict/ない + ことにする・なる', desc: 'Personal decision vs. external outcome.', jp: '来月、大阪に転勤することになりました。', en: 'It’s been decided I’ll transfer to Osaka next month.' },
      { id: 'n3-you-to-suru', pattern: '〜ようとする', meaning: 'Try to / be about to', form: 'Volitional + とする', desc: 'Attempt or action caught right as it starts.', jp: 'ドアを開けようとしたら、鍵がかかっていた。', en: 'When I tried to open the door, it was locked.' },
      { id: 'n3-you-ni-iu', pattern: '〜ように言う', meaning: 'Tell someone to …', form: 'Verb dict/ない + ように言う', desc: 'Indirect request or instruction.', jp: '医者に水をたくさん飲むように言われた。', en: 'The doctor told me to drink plenty of water.' }
    ]
  },
  {
    id: 'n3-formal',
    level: 'N3',
    title: 'Formal Connectors & Expressions',
    items: [
      { id: 'n3-ni-tsuite', pattern: '〜について', meaning: 'About / concerning', form: 'Noun + について', desc: 'Specifies the topic of speaking, writing, or thinking.', jp: '日本の歴史について調べています。', en: 'I’m researching about Japanese history.' },
      { id: 'n3-ni-taishite', pattern: '〜に対して', meaning: 'Toward / in contrast to', form: 'Noun + に対して', desc: 'Directed attitude or crisp contrast between two subjects.', jp: 'お客様に対して丁寧に話す。', en: 'Speak politely toward customers.' },
      { id: 'n3-ni-totte', pattern: '〜にとって', meaning: 'For / from the standpoint of', form: 'Noun + にとって', desc: 'Marks whose perspective or values apply.', jp: '私にとって家族が一番大切です。', en: 'To me, family is what matters most.' },
      { id: 'n3-to-shite', pattern: '〜として', meaning: 'As / in the capacity of', form: 'Noun + として', desc: 'Defines a role, status, or qualification.', jp: '通訳として会議に参加した。', en: 'I joined the meeting as an interpreter.' },
      { id: 'n3-wo-tsuujite', pattern: '〜を通じて・〜を通して', meaning: 'Through / throughout', form: 'Noun + を通じて', desc: 'Via a medium or across an entire period.', jp: '一年を通じて暖かい地域です。', en: 'It’s a warm region throughout the year.' },
      { id: 'n3-wo-chuushin', pattern: '〜を中心に（して）', meaning: 'Centered around …', form: 'Noun + を中心に', desc: 'Focuses around a main person, place, or theme.', jp: '若者を中心に人気が広がった。', en: 'Its popularity spread primarily among young people.' },
      { id: 'n3-wo-moto-ni', pattern: '〜をもとに（して）', meaning: 'Based on …', form: 'Noun + をもとに', desc: 'Creates something grounded in a source material.', jp: '実話をもとに作られた映画です。', en: 'It’s a movie based on a true story.' },
      { id: 'n3-wo-hajime', pattern: '〜をはじめ（として）', meaning: 'Starting with / including', form: 'Noun + をはじめ', desc: 'Highlights the foremost example in a group.', jp: '東京をはじめ、各地でイベントが開かれた。', en: 'Events were held in various places, starting with Tokyo.' },
      { id: 'n3-ppoi-gimi', pattern: '〜っぽい・〜気味', meaning: '-ish / slightly feeling', form: 'Noun/Stem + っぽい・気味', desc: 'Casual likeness (っぽい) or mild tendency/symptom (気味).', jp: '今日はちょっと風邪気味です。', en: 'I feel a little bit like I’m catching a cold today.' },
      { id: 'n3-te-hajimete', pattern: '〜てはじめて', meaning: 'Only after … did I realize', form: 'Verb て + はじめて', desc: 'Marks a turning point of understanding.', jp: '失ってはじめて大切さに気づいた。', en: 'Only after losing it did I realize its value.' },
      { id: 'n3-kiri', pattern: '〜きり', meaning: 'Ever since / only', form: 'Verb た + きり', desc: 'Unchanged state since that single event.', jp: '彼とは去年の春に会ったきりだ。', en: 'I haven’t seen him since last spring.' },
      { id: 'n3-ppanashi', pattern: '〜っぱなし', meaning: 'Left as-is / kept on', form: 'Verb stem + っぱなし', desc: 'Left unattended in a state (often slightly careless).', jp: '電気をつけっぱなしにしてしまった。', en: 'I accidentally left the lights on.' }
    ]
  }
];

export const ALL_GRAMMAR_ITEMS = GRAMMAR_ROADMAP.flatMap(ch =>
  ch.items.map(item => ({ ...item, level: ch.level, chapterId: ch.id, chapterTitle: ch.title }))
);

export const GRAMMAR_BY_ID = new Map(ALL_GRAMMAR_ITEMS.map(item => [item.id, item]));
