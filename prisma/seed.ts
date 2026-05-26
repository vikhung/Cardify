import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// ─── Achievements ─────────────────────────────────────────────────────────────

const ACHIEVEMENTS = [
  // Streak
  { slug: "streak-3", nameEn: "First Fire", nameJa: "最初の炎", descEn: "Study 3 days in a row", descJa: "3日連続で学習", icon: "🔥", xpReward: 30, category: "STREAK", threshold: 3 },
  { slug: "streak-7", nameEn: "Week Warrior", nameJa: "週間戦士", descEn: "7-day study streak", descJa: "7日連続で学習", icon: "🔥", xpReward: 70, category: "STREAK", threshold: 7 },
  { slug: "streak-30", nameEn: "Monthly Master", nameJa: "月間マスター", descEn: "30-day study streak", descJa: "30日連続で学習", icon: "💥", xpReward: 300, category: "STREAK", threshold: 30 },
  { slug: "streak-100", nameEn: "Century Scholar", nameJa: "百日学者", descEn: "100-day study streak", descJa: "100日連続で学習", icon: "👑", xpReward: 1000, category: "STREAK", threshold: 100 },
  // Vocabulary
  { slug: "vocab-10", nameEn: "Word Collector", nameJa: "単語コレクター", descEn: "Add 10 words to your vocabulary", descJa: "10個の単語を追加", icon: "📚", xpReward: 20, category: "VOCABULARY", threshold: 10 },
  { slug: "vocab-50", nameEn: "Bookworm", nameJa: "読書家", descEn: "Add 50 words to your vocabulary", descJa: "50個の単語を追加", icon: "📖", xpReward: 80, category: "VOCABULARY", threshold: 50 },
  { slug: "vocab-100", nameEn: "Lexicon Builder", nameJa: "語彙構築者", descEn: "Add 100 words to your vocabulary", descJa: "100個の単語を追加", icon: "🧠", xpReward: 150, category: "VOCABULARY", threshold: 100 },
  { slug: "vocab-500", nameEn: "Word Scholar", nameJa: "単語学者", descEn: "Add 500 words to your vocabulary", descJa: "500個の単語を追加", icon: "🏛️", xpReward: 500, category: "VOCABULARY", threshold: 500 },
  { slug: "set-complete", nameEn: "Set Finisher", nameJa: "セット完成者", descEn: "Complete all cards in any set", descJa: "任意のセットを完了", icon: "✅", xpReward: 100, category: "VOCABULARY", threshold: 1 },
  { slug: "custom-word", nameEn: "Word Crafter", nameJa: "単語職人", descEn: "Add your first custom word", descJa: "最初のカスタム単語を追加", icon: "✍️", xpReward: 20, category: "SPECIAL", threshold: 1 },
  // Sessions
  { slug: "session-1", nameEn: "First Step", nameJa: "最初の一歩", descEn: "Complete your first study session", descJa: "最初の学習セッションを完了", icon: "🌱", xpReward: 10, category: "STUDY_SESSIONS", threshold: 1 },
  { slug: "session-10", nameEn: "Getting Started", nameJa: "スタート", descEn: "Complete 10 study sessions", descJa: "10回の学習セッションを完了", icon: "🚀", xpReward: 50, category: "STUDY_SESSIONS", threshold: 10 },
  { slug: "session-50", nameEn: "Study Machine", nameJa: "学習マシン", descEn: "Complete 50 study sessions", descJa: "50回の学習セッションを完了", icon: "⚡", xpReward: 200, category: "STUDY_SESSIONS", threshold: 50 },
  { slug: "session-100", nameEn: "Centurion", nameJa: "百回達成者", descEn: "Complete 100 study sessions", descJa: "100回の学習セッションを完了", icon: "🌟", xpReward: 500, category: "STUDY_SESSIONS", threshold: 100 },
  { slug: "session-cards-500", nameEn: "Card Shark", nameJa: "カードの達人", descEn: "Review 500 cards total", descJa: "合計500枚のカードを復習", icon: "🃏", xpReward: 200, category: "STUDY_SESSIONS", threshold: 500 },
  // Accuracy
  { slug: "accuracy-80", nameEn: "Sharp Shooter", nameJa: "精密射手", descEn: "Score 80%+ accuracy in a session", descJa: "セッションで80%以上の正確率", icon: "🎯", xpReward: 30, category: "ACCURACY", threshold: 80 },
  { slug: "accuracy-100", nameEn: "Perfect Round", nameJa: "完璧なラウンド", descEn: "100% accuracy in a session (10+ cards)", descJa: "セッションで100%正確率（10枚以上）", icon: "💎", xpReward: 100, category: "ACCURACY", threshold: 100 },
  { slug: "perfect-week", nameEn: "Perfect Week", nameJa: "完璧な一週間", descEn: "80%+ accuracy every day for 7 days", descJa: "7日間毎日80%以上の正確率", icon: "🏆", xpReward: 300, category: "ACCURACY", threshold: 7 },
  // Games
  { slug: "matching-speed", nameEn: "Lightning Matcher", nameJa: "稲妻マッチャー", descEn: "Complete matching game in under 30 seconds", descJa: "30秒以内にマッチングゲームをクリア", icon: "⚡", xpReward: 50, category: "GAMES", threshold: 30 },
  { slug: "listening-ace", nameEn: "Audio Ace", nameJa: "オーディオのエース", descEn: "Complete a listening session without errors", descJa: "エラーなしでリスニングセッションを完了", icon: "👂", xpReward: 60, category: "GAMES", threshold: 1 },
  { slug: "typing-ace", nameEn: "Speed Typist", nameJa: "スピードタイピスト", descEn: "Score 100% in a typing test", descJa: "タイピングテストで100%を達成", icon: "⌨️", xpReward: 60, category: "GAMES", threshold: 1 },
  { slug: "challenge-complete", nameEn: "Challenger", nameJa: "チャレンジャー", descEn: "Complete your first challenge", descJa: "最初のチャレンジを完了", icon: "⚔️", xpReward: 50, category: "GAMES", threshold: 1 },
  // Special
  { slug: "bilingual", nameEn: "Bilingual Explorer", nameJa: "バイリンガル探検家", descEn: "Study in both English and Japanese", descJa: "英語と日本語の両方で学習", icon: "🌐", xpReward: 100, category: "SPECIAL", threshold: 2 },
  { slug: "night-owl", nameEn: "Night Owl", nameJa: "夜ふかし", descEn: "Study after midnight", descJa: "深夜に学習", icon: "🦉", xpReward: 20, category: "SPECIAL", threshold: 0 },
  { slug: "early-bird", nameEn: "Early Bird", nameJa: "早起き鳥", descEn: "Study before 6am", descJa: "午前6時前に学習", icon: "🐦", xpReward: 20, category: "SPECIAL", threshold: 0 },
  { slug: "level-5", nameEn: "Apprentice", nameJa: "見習い", descEn: "Reach Level 5", descJa: "レベル5に到達", icon: "⭐", xpReward: 50, category: "SPECIAL", threshold: 5 },
  { slug: "level-10", nameEn: "Journeyman", nameJa: "旅人", descEn: "Reach Level 10", descJa: "レベル10に到達", icon: "🌙", xpReward: 100, category: "SPECIAL", threshold: 10 },
  { slug: "level-25", nameEn: "Expert", nameJa: "エキスパート", descEn: "Reach Level 25", descJa: "レベル25に到達", icon: "🌟", xpReward: 250, category: "SPECIAL", threshold: 25 },
  { slug: "level-50", nameEn: "Master", nameJa: "マスター", descEn: "Reach Level 50", descJa: "レベル50に到達", icon: "👑", xpReward: 500, category: "SPECIAL", threshold: 50 },
];

// ─── Word Sets ─────────────────────────────────────────────────────────────────

type WordData = {
  term: string;
  reading?: string;
  definition: string;
  partOfSpeech?: string;
  translation: string; // Japanese translation for EN words, English for JA words
  examples: { sentence: string; translation: string }[];
  tags: string[];
};

type SetData = {
  slug: string;
  nameEn: string;
  nameJa: string;
  emoji: string;
  language: string;
  words: WordData[];
};

const WORD_SETS: SetData[] = [
  {
    slug: "body-parts",
    nameEn: "Body Parts",
    nameJa: "体の部位",
    emoji: "🧍",
    language: "EN",
    words: [
      { term: "head", definition: "The upper part of the body containing the brain", partOfSpeech: "noun", translation: "頭", examples: [{ sentence: "She nodded her head.", translation: "彼女は頭を縦に振った。" }], tags: ["body"] },
      { term: "face", definition: "The front part of the head", partOfSpeech: "noun", translation: "顔", examples: [{ sentence: "He washed his face.", translation: "彼は顔を洗った。" }], tags: ["body"] },
      { term: "eye", definition: "The organ of sight", partOfSpeech: "noun", translation: "目", examples: [{ sentence: "She has blue eyes.", translation: "彼女は青い目をしている。" }], tags: ["body"] },
      { term: "nose", definition: "The organ used for smelling and breathing", partOfSpeech: "noun", translation: "鼻", examples: [{ sentence: "The flower smells through your nose.", translation: "花の匂いは鼻で感じる。" }], tags: ["body"] },
      { term: "mouth", definition: "The opening in the face used for eating and speaking", partOfSpeech: "noun", translation: "口", examples: [{ sentence: "Open your mouth wide.", translation: "口を大きく開けて。" }], tags: ["body"] },
      { term: "ear", definition: "The organ of hearing", partOfSpeech: "noun", translation: "耳", examples: [{ sentence: "She whispered in his ear.", translation: "彼女は彼の耳に囁いた。" }], tags: ["body"] },
      { term: "neck", definition: "The part connecting the head to the body", partOfSpeech: "noun", translation: "首", examples: [{ sentence: "He stretched his neck.", translation: "彼は首を伸ばした。" }], tags: ["body"] },
      { term: "shoulder", definition: "The joint connecting the arm to the torso", partOfSpeech: "noun", translation: "肩", examples: [{ sentence: "She shrugged her shoulders.", translation: "彼女は肩をすくめた。" }], tags: ["body"] },
      { term: "arm", definition: "The limb from shoulder to wrist", partOfSpeech: "noun", translation: "腕", examples: [{ sentence: "He broke his arm.", translation: "彼は腕を骨折した。" }], tags: ["body"] },
      { term: "hand", definition: "The end part of the arm beyond the wrist", partOfSpeech: "noun", translation: "手", examples: [{ sentence: "Raise your hand if you know.", translation: "知っていたら手を挙げて。" }], tags: ["body"] },
      { term: "finger", definition: "One of the five digits on the hand", partOfSpeech: "noun", translation: "指", examples: [{ sentence: "She pointed her finger.", translation: "彼女は指を指した。" }], tags: ["body"] },
      { term: "chest", definition: "The front part of the torso", partOfSpeech: "noun", translation: "胸", examples: [{ sentence: "He puffed his chest out.", translation: "彼は胸を張った。" }], tags: ["body"] },
      { term: "stomach", definition: "The organ for digesting food; the belly area", partOfSpeech: "noun", translation: "お腹", examples: [{ sentence: "My stomach is growling.", translation: "お腹が鳴っている。" }], tags: ["body"] },
      { term: "leg", definition: "The limb from hip to foot", partOfSpeech: "noun", translation: "脚", examples: [{ sentence: "She ran on her long legs.", translation: "彼女は長い脚で走った。" }], tags: ["body"] },
      { term: "foot", definition: "The lower extremity of the leg", partOfSpeech: "noun", translation: "足", examples: [{ sentence: "He stepped on my foot.", translation: "彼は私の足を踏んだ。" }], tags: ["body"] },
    ],
  },
  {
    slug: "numbers",
    nameEn: "Numbers",
    nameJa: "数字",
    emoji: "🔢",
    language: "EN",
    words: [
      { term: "one", definition: "The number 1", partOfSpeech: "number", translation: "一", examples: [{ sentence: "I have one apple.", translation: "私はリンゴが1つある。" }], tags: ["numbers"] },
      { term: "two", definition: "The number 2", partOfSpeech: "number", translation: "二", examples: [{ sentence: "There are two cats.", translation: "猫が2匹いる。" }], tags: ["numbers"] },
      { term: "three", definition: "The number 3", partOfSpeech: "number", translation: "三", examples: [{ sentence: "She has three brothers.", translation: "彼女には3人の兄弟がいる。" }], tags: ["numbers"] },
      { term: "four", definition: "The number 4", partOfSpeech: "number", translation: "四", examples: [{ sentence: "A table has four legs.", translation: "テーブルには4本の脚がある。" }], tags: ["numbers"] },
      { term: "five", definition: "The number 5", partOfSpeech: "number", translation: "五", examples: [{ sentence: "There are five fingers on a hand.", translation: "手には5本の指がある。" }], tags: ["numbers"] },
      { term: "six", definition: "The number 6", partOfSpeech: "number", translation: "六", examples: [{ sentence: "I wake up at six.", translation: "私は6時に起きる。" }], tags: ["numbers"] },
      { term: "seven", definition: "The number 7", partOfSpeech: "number", translation: "七", examples: [{ sentence: "There are seven days in a week.", translation: "1週間は7日ある。" }], tags: ["numbers"] },
      { term: "eight", definition: "The number 8", partOfSpeech: "number", translation: "八", examples: [{ sentence: "The octopus has eight arms.", translation: "タコには8本の腕がある。" }], tags: ["numbers"] },
      { term: "nine", definition: "The number 9", partOfSpeech: "number", translation: "九", examples: [{ sentence: "A cat has nine lives.", translation: "猫には9つの命がある。" }], tags: ["numbers"] },
      { term: "ten", definition: "The number 10", partOfSpeech: "number", translation: "十", examples: [{ sentence: "Count to ten.", translation: "10まで数えて。" }], tags: ["numbers"] },
      { term: "twenty", definition: "The number 20", partOfSpeech: "number", translation: "二十", examples: [{ sentence: "She is twenty years old.", translation: "彼女は20歳です。" }], tags: ["numbers"] },
      { term: "hundred", definition: "The number 100", partOfSpeech: "number", translation: "百", examples: [{ sentence: "A century is one hundred years.", translation: "1世紀は100年です。" }], tags: ["numbers"] },
      { term: "thousand", definition: "The number 1000", partOfSpeech: "number", translation: "千", examples: [{ sentence: "There are a thousand reasons to smile.", translation: "笑う理由は千もある。" }], tags: ["numbers"] },
    ],
  },
  {
    slug: "ordinals",
    nameEn: "Ordinal Numbers",
    nameJa: "順序数",
    emoji: "🥇",
    language: "EN",
    words: [
      { term: "first", definition: "Coming before all others in order", partOfSpeech: "adjective", translation: "最初の", examples: [{ sentence: "She finished first in the race.", translation: "彼女はレースで1位になった。" }], tags: ["numbers", "ordinals"] },
      { term: "second", definition: "Coming after the first", partOfSpeech: "adjective", translation: "2番目の", examples: [{ sentence: "He came in second place.", translation: "彼は2位になった。" }], tags: ["numbers", "ordinals"] },
      { term: "third", definition: "Coming after the second", partOfSpeech: "adjective", translation: "3番目の", examples: [{ sentence: "This is the third time.", translation: "これは3回目です。" }], tags: ["numbers", "ordinals"] },
      { term: "fourth", definition: "Coming after the third", partOfSpeech: "adjective", translation: "4番目の", examples: [{ sentence: "April is the fourth month.", translation: "4月は4番目の月です。" }], tags: ["numbers", "ordinals"] },
      { term: "fifth", definition: "Coming after the fourth", partOfSpeech: "adjective", translation: "5番目の", examples: [{ sentence: "May is the fifth month.", translation: "5月は5番目の月です。" }], tags: ["numbers", "ordinals"] },
      { term: "last", definition: "Coming after all others", partOfSpeech: "adjective", translation: "最後の", examples: [{ sentence: "This is our last chance.", translation: "これが最後のチャンスです。" }], tags: ["numbers", "ordinals"] },
    ],
  },
  {
    slug: "seasons",
    nameEn: "Seasons",
    nameJa: "季節",
    emoji: "🍂",
    language: "EN",
    words: [
      { term: "spring", definition: "The season after winter when flowers bloom", partOfSpeech: "noun", translation: "春", examples: [{ sentence: "Flowers bloom in spring.", translation: "春には花が咲く。" }], tags: ["seasons", "time"] },
      { term: "summer", definition: "The hottest season of the year", partOfSpeech: "noun", translation: "夏", examples: [{ sentence: "We swim in summer.", translation: "夏は泳ぐ。" }], tags: ["seasons", "time"] },
      { term: "autumn", definition: "The season when leaves change color and fall", partOfSpeech: "noun", translation: "秋", examples: [{ sentence: "Leaves fall in autumn.", translation: "秋には葉が落ちる。" }], tags: ["seasons", "time"] },
      { term: "winter", definition: "The coldest season of the year", partOfSpeech: "noun", translation: "冬", examples: [{ sentence: "It snows in winter.", translation: "冬には雪が降る。" }], tags: ["seasons", "time"] },
    ],
  },
  {
    slug: "weather",
    nameEn: "Weather",
    nameJa: "天気",
    emoji: "🌤️",
    language: "EN",
    words: [
      { term: "hot", definition: "Having a high temperature", partOfSpeech: "adjective", translation: "暑い", examples: [{ sentence: "It is very hot today.", translation: "今日はとても暑い。" }], tags: ["weather"] },
      { term: "cold", definition: "Having a low temperature", partOfSpeech: "adjective", translation: "寒い", examples: [{ sentence: "It is cold outside.", translation: "外は寒い。" }], tags: ["weather"] },
      { term: "warm", definition: "Slightly hot; comfortable temperature", partOfSpeech: "adjective", translation: "温かい", examples: [{ sentence: "The weather is warm today.", translation: "今日は暖かい天気だ。" }], tags: ["weather"] },
      { term: "cool", definition: "Slightly cold; refreshingly cold", partOfSpeech: "adjective", translation: "涼しい", examples: [{ sentence: "The evening is cool.", translation: "夕方は涼しい。" }], tags: ["weather"] },
      { term: "rainy", definition: "Having a lot of rain", partOfSpeech: "adjective", translation: "雨の", examples: [{ sentence: "It is a rainy day.", translation: "雨の日だ。" }], tags: ["weather"] },
      { term: "sunny", definition: "Bright with sunlight", partOfSpeech: "adjective", translation: "晴れた", examples: [{ sentence: "It is a sunny morning.", translation: "晴れた朝だ。" }], tags: ["weather"] },
      { term: "cloudy", definition: "Covered with clouds", partOfSpeech: "adjective", translation: "曇った", examples: [{ sentence: "The sky is cloudy today.", translation: "今日は空が曇っている。" }], tags: ["weather"] },
      { term: "windy", definition: "With a lot of wind", partOfSpeech: "adjective", translation: "風の強い", examples: [{ sentence: "It is too windy to go out.", translation: "外に出るには風が強すぎる。" }], tags: ["weather"] },
      { term: "snowy", definition: "Covered with or having snow", partOfSpeech: "adjective", translation: "雪の", examples: [{ sentence: "The mountains are snowy.", translation: "山は雪に覆われている。" }], tags: ["weather"] },
      { term: "humid", definition: "Having a lot of water vapor in the air", partOfSpeech: "adjective", translation: "湿度が高い", examples: [{ sentence: "Summer is hot and humid.", translation: "夏は暑くて湿度が高い。" }], tags: ["weather"] },
    ],
  },
  {
    slug: "colors",
    nameEn: "Colors",
    nameJa: "色",
    emoji: "🎨",
    language: "EN",
    words: [
      { term: "red", definition: "The color of blood or a ripe tomato", partOfSpeech: "adjective", translation: "赤", examples: [{ sentence: "The apple is red.", translation: "リンゴは赤い。" }], tags: ["colors"] },
      { term: "blue", definition: "The color of the sky or sea", partOfSpeech: "adjective", translation: "青", examples: [{ sentence: "The sky is blue.", translation: "空は青い。" }], tags: ["colors"] },
      { term: "green", definition: "The color of grass and leaves", partOfSpeech: "adjective", translation: "緑", examples: [{ sentence: "The leaves are green.", translation: "葉は緑だ。" }], tags: ["colors"] },
      { term: "yellow", definition: "The color of the sun or bananas", partOfSpeech: "adjective", translation: "黄色", examples: [{ sentence: "Bananas are yellow.", translation: "バナナは黄色い。" }], tags: ["colors"] },
      { term: "orange", definition: "A color between red and yellow", partOfSpeech: "adjective", translation: "オレンジ", examples: [{ sentence: "The sunset is orange.", translation: "夕日はオレンジ色だ。" }], tags: ["colors"] },
      { term: "purple", definition: "A color made by mixing red and blue", partOfSpeech: "adjective", translation: "紫", examples: [{ sentence: "She wore a purple dress.", translation: "彼女は紫のドレスを着ていた。" }], tags: ["colors"] },
      { term: "pink", definition: "A light red color", partOfSpeech: "adjective", translation: "ピンク", examples: [{ sentence: "Cherry blossoms are pink.", translation: "桜はピンク色だ。" }], tags: ["colors"] },
      { term: "white", definition: "The color of snow or milk", partOfSpeech: "adjective", translation: "白", examples: [{ sentence: "Snow is white.", translation: "雪は白い。" }], tags: ["colors"] },
      { term: "black", definition: "The absence of all color", partOfSpeech: "adjective", translation: "黒", examples: [{ sentence: "The night sky is black.", translation: "夜空は黒い。" }], tags: ["colors"] },
      { term: "brown", definition: "A dark orange-red color", partOfSpeech: "adjective", translation: "茶色", examples: [{ sentence: "The bear is brown.", translation: "クマは茶色い。" }], tags: ["colors"] },
    ],
  },
  {
    slug: "days-of-week",
    nameEn: "Days of the Week",
    nameJa: "曜日",
    emoji: "📅",
    language: "EN",
    words: [
      { term: "Monday", definition: "The first day of the work week", partOfSpeech: "noun", translation: "月曜日", examples: [{ sentence: "I start work on Monday.", translation: "月曜日に仕事が始まる。" }], tags: ["time", "days"] },
      { term: "Tuesday", definition: "The second day of the work week", partOfSpeech: "noun", translation: "火曜日", examples: [{ sentence: "We have a meeting on Tuesday.", translation: "火曜日に会議がある。" }], tags: ["time", "days"] },
      { term: "Wednesday", definition: "The middle of the work week", partOfSpeech: "noun", translation: "水曜日", examples: [{ sentence: "Wednesday is hump day.", translation: "水曜日は週の中日だ。" }], tags: ["time", "days"] },
      { term: "Thursday", definition: "The fourth day of the work week", partOfSpeech: "noun", translation: "木曜日", examples: [{ sentence: "I have gym on Thursday.", translation: "木曜日はジムに行く。" }], tags: ["time", "days"] },
      { term: "Friday", definition: "The last day of the work week", partOfSpeech: "noun", translation: "金曜日", examples: [{ sentence: "TGIF — Thank God it's Friday!", translation: "花金！" }], tags: ["time", "days"] },
      { term: "Saturday", definition: "The first day of the weekend", partOfSpeech: "noun", translation: "土曜日", examples: [{ sentence: "I sleep in on Saturday.", translation: "土曜日は寝坊する。" }], tags: ["time", "days"] },
      { term: "Sunday", definition: "The last day of the weekend", partOfSpeech: "noun", translation: "日曜日", examples: [{ sentence: "Sunday is a day of rest.", translation: "日曜日は休息の日だ。" }], tags: ["time", "days"] },
    ],
  },
  {
    slug: "months",
    nameEn: "Months",
    nameJa: "月",
    emoji: "🗓️",
    language: "EN",
    words: [
      { term: "January", definition: "The first month of the year", partOfSpeech: "noun", translation: "一月", examples: [{ sentence: "January is cold in many places.", translation: "多くの場所で1月は寒い。" }], tags: ["time", "months"] },
      { term: "February", definition: "The second month of the year", partOfSpeech: "noun", translation: "二月", examples: [{ sentence: "Valentine's Day is in February.", translation: "バレンタインデーは2月にある。" }], tags: ["time", "months"] },
      { term: "March", definition: "The third month of the year", partOfSpeech: "noun", translation: "三月", examples: [{ sentence: "Spring begins in March.", translation: "3月に春が始まる。" }], tags: ["time", "months"] },
      { term: "April", definition: "The fourth month of the year", partOfSpeech: "noun", translation: "四月", examples: [{ sentence: "April showers bring May flowers.", translation: "4月の雨が5月の花をもたらす。" }], tags: ["time", "months"] },
      { term: "May", definition: "The fifth month of the year", partOfSpeech: "noun", translation: "五月", examples: [{ sentence: "Flowers bloom beautifully in May.", translation: "5月には花が美しく咲く。" }], tags: ["time", "months"] },
      { term: "June", definition: "The sixth month of the year", partOfSpeech: "noun", translation: "六月", examples: [{ sentence: "Many weddings happen in June.", translation: "6月には多くの結婚式がある。" }], tags: ["time", "months"] },
      { term: "July", definition: "The seventh month of the year", partOfSpeech: "noun", translation: "七月", examples: [{ sentence: "July is hot in the Northern Hemisphere.", translation: "北半球では7月が暑い。" }], tags: ["time", "months"] },
      { term: "August", definition: "The eighth month of the year", partOfSpeech: "noun", translation: "八月", examples: [{ sentence: "August is vacation season.", translation: "8月は休暇シーズンだ。" }], tags: ["time", "months"] },
      { term: "September", definition: "The ninth month of the year", partOfSpeech: "noun", translation: "九月", examples: [{ sentence: "School starts again in September.", translation: "9月に学校が再開する。" }], tags: ["time", "months"] },
      { term: "October", definition: "The tenth month of the year", partOfSpeech: "noun", translation: "十月", examples: [{ sentence: "Halloween is in October.", translation: "ハロウィンは10月にある。" }], tags: ["time", "months"] },
      { term: "November", definition: "The eleventh month of the year", partOfSpeech: "noun", translation: "十一月", examples: [{ sentence: "Leaves fall in November.", translation: "11月に葉が落ちる。" }], tags: ["time", "months"] },
      { term: "December", definition: "The twelfth and last month of the year", partOfSpeech: "noun", translation: "十二月", examples: [{ sentence: "Christmas is in December.", translation: "クリスマスは12月にある。" }], tags: ["time", "months"] },
    ],
  },
  {
    slug: "family",
    nameEn: "Family Members",
    nameJa: "家族",
    emoji: "👨‍👩‍👧‍👦",
    language: "EN",
    words: [
      { term: "mother", definition: "A female parent", partOfSpeech: "noun", translation: "お母さん", examples: [{ sentence: "My mother cooks every day.", translation: "お母さんは毎日料理する。" }], tags: ["family"] },
      { term: "father", definition: "A male parent", partOfSpeech: "noun", translation: "お父さん", examples: [{ sentence: "My father works hard.", translation: "お父さんは一生懸命働く。" }], tags: ["family"] },
      { term: "sister", definition: "A female sibling", partOfSpeech: "noun", translation: "姉妹", examples: [{ sentence: "My sister is older than me.", translation: "姉は私より年上だ。" }], tags: ["family"] },
      { term: "brother", definition: "A male sibling", partOfSpeech: "noun", translation: "兄弟", examples: [{ sentence: "My brother plays football.", translation: "兄はフットボールをする。" }], tags: ["family"] },
      { term: "grandmother", definition: "The mother of your parent", partOfSpeech: "noun", translation: "おばあさん", examples: [{ sentence: "My grandmother tells great stories.", translation: "おばあさんは素晴らしい話をする。" }], tags: ["family"] },
      { term: "grandfather", definition: "The father of your parent", partOfSpeech: "noun", translation: "おじいさん", examples: [{ sentence: "My grandfather is 80 years old.", translation: "おじいさんは80歳だ。" }], tags: ["family"] },
      { term: "aunt", definition: "The sister of your parent", partOfSpeech: "noun", translation: "おばさん", examples: [{ sentence: "My aunt lives in Tokyo.", translation: "おばさんは東京に住んでいる。" }], tags: ["family"] },
      { term: "uncle", definition: "The brother of your parent", partOfSpeech: "noun", translation: "おじさん", examples: [{ sentence: "My uncle is a doctor.", translation: "おじさんは医者だ。" }], tags: ["family"] },
    ],
  },
  {
    slug: "food-basics",
    nameEn: "Basic Foods",
    nameJa: "基本的な食べ物",
    emoji: "🍱",
    language: "EN",
    words: [
      { term: "rice", definition: "A grain that is a staple food in many countries", partOfSpeech: "noun", translation: "ご飯", examples: [{ sentence: "I eat rice every day.", translation: "私は毎日ご飯を食べる。" }], tags: ["food"] },
      { term: "bread", definition: "A baked food made from flour", partOfSpeech: "noun", translation: "パン", examples: [{ sentence: "I had bread for breakfast.", translation: "朝食にパンを食べた。" }], tags: ["food"] },
      { term: "water", definition: "A clear liquid essential for life", partOfSpeech: "noun", translation: "水", examples: [{ sentence: "Drink more water.", translation: "もっと水を飲んで。" }], tags: ["food", "drinks"] },
      { term: "meat", definition: "The flesh of an animal used as food", partOfSpeech: "noun", translation: "肉", examples: [{ sentence: "He prefers meat over vegetables.", translation: "彼は野菜より肉が好きだ。" }], tags: ["food"] },
      { term: "fish", definition: "An aquatic animal eaten as food", partOfSpeech: "noun", translation: "魚", examples: [{ sentence: "She grilled the fish.", translation: "彼女は魚を焼いた。" }], tags: ["food"] },
      { term: "egg", definition: "An oval food item laid by hens", partOfSpeech: "noun", translation: "卵", examples: [{ sentence: "I had two eggs for breakfast.", translation: "朝食に卵を2つ食べた。" }], tags: ["food"] },
      { term: "milk", definition: "A white liquid from cows", partOfSpeech: "noun", translation: "牛乳", examples: [{ sentence: "Children need milk to grow.", translation: "子供は成長に牛乳が必要だ。" }], tags: ["food", "drinks"] },
      { term: "fruit", definition: "Sweet natural food from plants", partOfSpeech: "noun", translation: "果物", examples: [{ sentence: "Eating fruit is healthy.", translation: "果物を食べるのは健康的だ。" }], tags: ["food"] },
      { term: "vegetable", definition: "An edible plant or part of a plant", partOfSpeech: "noun", translation: "野菜", examples: [{ sentence: "Eat more vegetables.", translation: "もっと野菜を食べて。" }], tags: ["food"] },
    ],
  },
  {
    slug: "greetings",
    nameEn: "Greetings",
    nameJa: "挨拶",
    emoji: "👋",
    language: "EN",
    words: [
      { term: "hello", definition: "A greeting used when meeting someone", partOfSpeech: "interjection", translation: "こんにちは", examples: [{ sentence: "Hello! How are you?", translation: "こんにちは！元気ですか？" }], tags: ["greetings"] },
      { term: "goodbye", definition: "A farewell expression", partOfSpeech: "interjection", translation: "さようなら", examples: [{ sentence: "Goodbye! See you tomorrow.", translation: "さようなら！また明日。" }], tags: ["greetings"] },
      { term: "thank you", definition: "An expression of gratitude", partOfSpeech: "phrase", translation: "ありがとう", examples: [{ sentence: "Thank you for your help.", translation: "助けてくれてありがとう。" }], tags: ["greetings"] },
      { term: "please", definition: "A polite request word", partOfSpeech: "adverb", translation: "お願いします", examples: [{ sentence: "Please sit down.", translation: "座ってください。" }], tags: ["greetings"] },
      { term: "sorry", definition: "An expression of apology", partOfSpeech: "interjection", translation: "ごめんなさい", examples: [{ sentence: "I am sorry for being late.", translation: "遅れてごめんなさい。" }], tags: ["greetings"] },
      { term: "good morning", definition: "A greeting used in the morning", partOfSpeech: "phrase", translation: "おはようございます", examples: [{ sentence: "Good morning! Did you sleep well?", translation: "おはようございます！よく眠れましたか？" }], tags: ["greetings"] },
      { term: "good night", definition: "A farewell used before going to sleep", partOfSpeech: "phrase", translation: "おやすみなさい", examples: [{ sentence: "Good night! Sweet dreams.", translation: "おやすみなさい！良い夢を。" }], tags: ["greetings"] },
    ],
  },
  {
    slug: "emotions",
    nameEn: "Emotions",
    nameJa: "感情",
    emoji: "😊",
    language: "EN",
    words: [
      { term: "happy", definition: "Feeling joy or contentment", partOfSpeech: "adjective", translation: "幸せな", examples: [{ sentence: "She is happy today.", translation: "彼女は今日幸せだ。" }], tags: ["emotions"] },
      { term: "sad", definition: "Feeling sorrow or unhappiness", partOfSpeech: "adjective", translation: "悲しい", examples: [{ sentence: "He felt sad after the loss.", translation: "彼は負けた後、悲しんだ。" }], tags: ["emotions"] },
      { term: "angry", definition: "Feeling strong displeasure", partOfSpeech: "adjective", translation: "怒った", examples: [{ sentence: "She was angry at the mistake.", translation: "彼女はミスに怒った。" }], tags: ["emotions"] },
      { term: "scared", definition: "Feeling fear", partOfSpeech: "adjective", translation: "怖い", examples: [{ sentence: "The child was scared of the dark.", translation: "子供は暗闇が怖かった。" }], tags: ["emotions"] },
      { term: "surprised", definition: "Feeling sudden wonder or shock", partOfSpeech: "adjective", translation: "驚いた", examples: [{ sentence: "I was surprised by the gift.", translation: "贈り物に驚いた。" }], tags: ["emotions"] },
      { term: "tired", definition: "Feeling a need to rest", partOfSpeech: "adjective", translation: "疲れた", examples: [{ sentence: "I am very tired today.", translation: "今日はとても疲れた。" }], tags: ["emotions"] },
      { term: "excited", definition: "Feeling enthusiastic and eager", partOfSpeech: "adjective", translation: "興奮した", examples: [{ sentence: "She was excited about the trip.", translation: "彼女は旅行にわくわくしていた。" }], tags: ["emotions"] },
      { term: "bored", definition: "Feeling uninterested or tired of routine", partOfSpeech: "adjective", translation: "退屈な", examples: [{ sentence: "He was bored in the meeting.", translation: "彼は会議で退屈していた。" }], tags: ["emotions"] },
    ],
  },
  {
    slug: "animals",
    nameEn: "Animals",
    nameJa: "動物",
    emoji: "🐾",
    language: "EN",
    words: [
      { term: "dog", definition: "A domestic animal kept as a pet or for work", partOfSpeech: "noun", translation: "犬", examples: [{ sentence: "The dog barked loudly.", translation: "犬が大きく吠えた。" }], tags: ["animals"] },
      { term: "cat", definition: "A small domestic animal with fur", partOfSpeech: "noun", translation: "猫", examples: [{ sentence: "The cat sat on the mat.", translation: "猫はマットに座った。" }], tags: ["animals"] },
      { term: "bird", definition: "A feathered animal that can usually fly", partOfSpeech: "noun", translation: "鳥", examples: [{ sentence: "The bird sang beautifully.", translation: "鳥が美しく歌った。" }], tags: ["animals"] },
      { term: "fish", definition: "An animal that lives and breathes in water", partOfSpeech: "noun", translation: "魚", examples: [{ sentence: "The fish swam upstream.", translation: "魚は上流に泳いだ。" }], tags: ["animals"] },
      { term: "rabbit", definition: "A small furry animal with long ears", partOfSpeech: "noun", translation: "うさぎ", examples: [{ sentence: "The rabbit hopped across the field.", translation: "うさぎは野原を跳び回った。" }], tags: ["animals"] },
      { term: "horse", definition: "A large animal used for riding", partOfSpeech: "noun", translation: "馬", examples: [{ sentence: "She rides her horse every morning.", translation: "彼女は毎朝馬に乗る。" }], tags: ["animals"] },
      { term: "elephant", definition: "The largest land animal with a trunk", partOfSpeech: "noun", translation: "ゾウ", examples: [{ sentence: "Elephants never forget.", translation: "ゾウは忘れない。" }], tags: ["animals"] },
      { term: "lion", definition: "A large wild cat known as the king of animals", partOfSpeech: "noun", translation: "ライオン", examples: [{ sentence: "The lion roared in the savanna.", translation: "ライオンはサバンナで吼えた。" }], tags: ["animals"] },
    ],
  },
  {
    slug: "transport",
    nameEn: "Transportation",
    nameJa: "交通",
    emoji: "🚌",
    language: "EN",
    words: [
      { term: "car", definition: "A motor vehicle for transporting people", partOfSpeech: "noun", translation: "車", examples: [{ sentence: "She drives a red car.", translation: "彼女は赤い車を運転する。" }], tags: ["transport"] },
      { term: "bus", definition: "A large vehicle that carries many passengers", partOfSpeech: "noun", translation: "バス", examples: [{ sentence: "I take the bus to work.", translation: "仕事へはバスで行く。" }], tags: ["transport"] },
      { term: "train", definition: "A vehicle that runs on tracks", partOfSpeech: "noun", translation: "電車", examples: [{ sentence: "The train is on time.", translation: "電車は時刻通りだ。" }], tags: ["transport"] },
      { term: "airplane", definition: "A flying vehicle with wings", partOfSpeech: "noun", translation: "飛行機", examples: [{ sentence: "We fly by airplane to Paris.", translation: "パリへは飛行機で行く。" }], tags: ["transport"] },
      { term: "bicycle", definition: "A two-wheeled vehicle powered by pedals", partOfSpeech: "noun", translation: "自転車", examples: [{ sentence: "He rides his bicycle to school.", translation: "彼は自転車で学校へ行く。" }], tags: ["transport"] },
      { term: "taxi", definition: "A car that carries passengers for a fare", partOfSpeech: "noun", translation: "タクシー", examples: [{ sentence: "I called a taxi.", translation: "タクシーを呼んだ。" }], tags: ["transport"] },
    ],
  },
  {
    slug: "time-expressions",
    nameEn: "Time Expressions",
    nameJa: "時間表現",
    emoji: "⏰",
    language: "EN",
    words: [
      { term: "today", definition: "On this current day", partOfSpeech: "adverb", translation: "今日", examples: [{ sentence: "What are you doing today?", translation: "今日は何をしますか？" }], tags: ["time"] },
      { term: "tomorrow", definition: "The day after today", partOfSpeech: "adverb", translation: "明日", examples: [{ sentence: "See you tomorrow.", translation: "また明日。" }], tags: ["time"] },
      { term: "yesterday", definition: "The day before today", partOfSpeech: "adverb", translation: "昨日", examples: [{ sentence: "I was sick yesterday.", translation: "昨日は病気だった。" }], tags: ["time"] },
      { term: "morning", definition: "The early part of the day", partOfSpeech: "noun", translation: "朝", examples: [{ sentence: "I drink coffee in the morning.", translation: "朝にコーヒーを飲む。" }], tags: ["time"] },
      { term: "afternoon", definition: "The time from noon to evening", partOfSpeech: "noun", translation: "午後", examples: [{ sentence: "She has a meeting this afternoon.", translation: "彼女は今日の午後に会議がある。" }], tags: ["time"] },
      { term: "evening", definition: "The late part of the day before night", partOfSpeech: "noun", translation: "夕方", examples: [{ sentence: "We have dinner in the evening.", translation: "夕方に夕食を食べる。" }], tags: ["time"] },
      { term: "night", definition: "The period of darkness after sunset", partOfSpeech: "noun", translation: "夜", examples: [{ sentence: "The stars shine at night.", translation: "夜に星が輝く。" }], tags: ["time"] },
      { term: "now", definition: "At this present moment", partOfSpeech: "adverb", translation: "今", examples: [{ sentence: "I am busy right now.", translation: "今、忙しい。" }], tags: ["time"] },
    ],
  },
  // Japanese sets
  {
    slug: "jlpt-n5-verbs",
    nameEn: "JLPT N5 Verbs",
    nameJa: "JLPT N5動詞",
    emoji: "🇯🇵",
    language: "JA",
    words: [
      { term: "食べる", reading: "たべる", definition: "To eat", partOfSpeech: "verb", translation: "eat", examples: [{ sentence: "毎日ご飯を食べる。", translation: "I eat rice every day." }], tags: ["jlpt-n5", "verbs"] },
      { term: "飲む", reading: "のむ", definition: "To drink", partOfSpeech: "verb", translation: "drink", examples: [{ sentence: "水を飲む。", translation: "I drink water." }], tags: ["jlpt-n5", "verbs"] },
      { term: "行く", reading: "いく", definition: "To go", partOfSpeech: "verb", translation: "go", examples: [{ sentence: "学校に行く。", translation: "I go to school." }], tags: ["jlpt-n5", "verbs"] },
      { term: "来る", reading: "くる", definition: "To come", partOfSpeech: "verb", translation: "come", examples: [{ sentence: "友達が来る。", translation: "A friend is coming." }], tags: ["jlpt-n5", "verbs"] },
      { term: "する", reading: "する", definition: "To do", partOfSpeech: "verb", translation: "do", examples: [{ sentence: "宿題をする。", translation: "I do homework." }], tags: ["jlpt-n5", "verbs"] },
      { term: "見る", reading: "みる", definition: "To see / to watch", partOfSpeech: "verb", translation: "see, watch", examples: [{ sentence: "テレビを見る。", translation: "I watch TV." }], tags: ["jlpt-n5", "verbs"] },
      { term: "聞く", reading: "きく", definition: "To listen / to hear", partOfSpeech: "verb", translation: "listen, hear", examples: [{ sentence: "音楽を聞く。", translation: "I listen to music." }], tags: ["jlpt-n5", "verbs"] },
      { term: "話す", reading: "はなす", definition: "To speak / to talk", partOfSpeech: "verb", translation: "speak, talk", examples: [{ sentence: "日本語を話す。", translation: "I speak Japanese." }], tags: ["jlpt-n5", "verbs"] },
      { term: "読む", reading: "よむ", definition: "To read", partOfSpeech: "verb", translation: "read", examples: [{ sentence: "本を読む。", translation: "I read a book." }], tags: ["jlpt-n5", "verbs"] },
      { term: "書く", reading: "かく", definition: "To write", partOfSpeech: "verb", translation: "write", examples: [{ sentence: "手紙を書く。", translation: "I write a letter." }], tags: ["jlpt-n5", "verbs"] },
      { term: "買う", reading: "かう", definition: "To buy", partOfSpeech: "verb", translation: "buy", examples: [{ sentence: "りんごを買う。", translation: "I buy an apple." }], tags: ["jlpt-n5", "verbs"] },
      { term: "寝る", reading: "ねる", definition: "To sleep / to go to bed", partOfSpeech: "verb", translation: "sleep", examples: [{ sentence: "早く寝る。", translation: "I go to sleep early." }], tags: ["jlpt-n5", "verbs"] },
    ],
  },
  {
    slug: "jlpt-n5-adjectives",
    nameEn: "JLPT N5 Adjectives",
    nameJa: "JLPT N5形容詞",
    emoji: "🇯🇵",
    language: "JA",
    words: [
      { term: "大きい", reading: "おおきい", definition: "Big / large", partOfSpeech: "i-adjective", translation: "big, large", examples: [{ sentence: "大きい犬がいる。", translation: "There is a big dog." }], tags: ["jlpt-n5", "adjectives"] },
      { term: "小さい", reading: "ちいさい", definition: "Small / little", partOfSpeech: "i-adjective", translation: "small, little", examples: [{ sentence: "小さい猫だ。", translation: "It's a small cat." }], tags: ["jlpt-n5", "adjectives"] },
      { term: "新しい", reading: "あたらしい", definition: "New", partOfSpeech: "i-adjective", translation: "new", examples: [{ sentence: "新しい靴を買った。", translation: "I bought new shoes." }], tags: ["jlpt-n5", "adjectives"] },
      { term: "古い", reading: "ふるい", definition: "Old (for objects)", partOfSpeech: "i-adjective", translation: "old", examples: [{ sentence: "古い本がある。", translation: "There is an old book." }], tags: ["jlpt-n5", "adjectives"] },
      { term: "いい", reading: "いい", definition: "Good / fine", partOfSpeech: "i-adjective", translation: "good", examples: [{ sentence: "天気がいい。", translation: "The weather is good." }], tags: ["jlpt-n5", "adjectives"] },
      { term: "悪い", reading: "わるい", definition: "Bad", partOfSpeech: "i-adjective", translation: "bad", examples: [{ sentence: "天気が悪い。", translation: "The weather is bad." }], tags: ["jlpt-n5", "adjectives"] },
      { term: "高い", reading: "たかい", definition: "Tall / high / expensive", partOfSpeech: "i-adjective", translation: "tall, expensive", examples: [{ sentence: "この店は高い。", translation: "This store is expensive." }], tags: ["jlpt-n5", "adjectives"] },
      { term: "安い", reading: "やすい", definition: "Cheap / inexpensive", partOfSpeech: "i-adjective", translation: "cheap, inexpensive", examples: [{ sentence: "安いレストランがある。", translation: "There is a cheap restaurant." }], tags: ["jlpt-n5", "adjectives"] },
      { term: "長い", reading: "ながい", definition: "Long", partOfSpeech: "i-adjective", translation: "long", examples: [{ sentence: "長い映画だ。", translation: "It's a long movie." }], tags: ["jlpt-n5", "adjectives"] },
      { term: "短い", reading: "みじかい", definition: "Short", partOfSpeech: "i-adjective", translation: "short", examples: [{ sentence: "短い話だ。", translation: "It's a short story." }], tags: ["jlpt-n5", "adjectives"] },
    ],
  },
  {
    slug: "hiragana-basics",
    nameEn: "Hiragana Basics",
    nameJa: "ひらがな基礎",
    emoji: "あ",
    language: "JA",
    words: [
      { term: "あ", reading: "a", definition: "Hiragana character 'a'", partOfSpeech: "character", translation: "a", examples: [{ sentence: "あめ (ame) — rain", translation: "Rain" }], tags: ["hiragana"] },
      { term: "い", reading: "i", definition: "Hiragana character 'i'", partOfSpeech: "character", translation: "i", examples: [{ sentence: "いぬ (inu) — dog", translation: "Dog" }], tags: ["hiragana"] },
      { term: "う", reading: "u", definition: "Hiragana character 'u'", partOfSpeech: "character", translation: "u", examples: [{ sentence: "うみ (umi) — sea", translation: "Sea" }], tags: ["hiragana"] },
      { term: "え", reading: "e", definition: "Hiragana character 'e'", partOfSpeech: "character", translation: "e", examples: [{ sentence: "えき (eki) — train station", translation: "Train station" }], tags: ["hiragana"] },
      { term: "お", reading: "o", definition: "Hiragana character 'o'", partOfSpeech: "character", translation: "o", examples: [{ sentence: "おかし (okashi) — snack", translation: "Snack" }], tags: ["hiragana"] },
      { term: "か", reading: "ka", definition: "Hiragana character 'ka'", partOfSpeech: "character", translation: "ka", examples: [{ sentence: "かさ (kasa) — umbrella", translation: "Umbrella" }], tags: ["hiragana"] },
      { term: "き", reading: "ki", definition: "Hiragana character 'ki'", partOfSpeech: "character", translation: "ki", examples: [{ sentence: "きって (kitte) — stamp", translation: "Stamp" }], tags: ["hiragana"] },
      { term: "く", reading: "ku", definition: "Hiragana character 'ku'", partOfSpeech: "character", translation: "ku", examples: [{ sentence: "くるま (kuruma) — car", translation: "Car" }], tags: ["hiragana"] },
      { term: "け", reading: "ke", definition: "Hiragana character 'ke'", partOfSpeech: "character", translation: "ke", examples: [{ sentence: "けいたい (keitai) — mobile phone", translation: "Mobile phone" }], tags: ["hiragana"] },
      { term: "こ", reading: "ko", definition: "Hiragana character 'ko'", partOfSpeech: "character", translation: "ko", examples: [{ sentence: "こども (kodomo) — child", translation: "Child" }], tags: ["hiragana"] },
      { term: "さ", reading: "sa", definition: "Hiragana character 'sa'", partOfSpeech: "character", translation: "sa", examples: [{ sentence: "さかな (sakana) — fish", translation: "Fish" }], tags: ["hiragana"] },
      { term: "し", reading: "shi", definition: "Hiragana character 'shi'", partOfSpeech: "character", translation: "shi", examples: [{ sentence: "しごと (shigoto) — work", translation: "Work" }], tags: ["hiragana"] },
      { term: "す", reading: "su", definition: "Hiragana character 'su'", partOfSpeech: "character", translation: "su", examples: [{ sentence: "すし (sushi) — sushi", translation: "Sushi" }], tags: ["hiragana"] },
      { term: "せ", reading: "se", definition: "Hiragana character 'se'", partOfSpeech: "character", translation: "se", examples: [{ sentence: "せんせい (sensei) — teacher", translation: "Teacher" }], tags: ["hiragana"] },
      { term: "そ", reading: "so", definition: "Hiragana character 'so'", partOfSpeech: "character", translation: "so", examples: [{ sentence: "そら (sora) — sky", translation: "Sky" }], tags: ["hiragana"] },
    ],
  },
];

// ─── Main Seed Function ───────────────────────────────────────────────────────

async function main() {
  console.log("🌱 Seeding database...");

  // Seed achievements
  console.log("  Creating achievements...");
  for (const achievement of ACHIEVEMENTS) {
    await prisma.achievement.upsert({
      where: { slug: achievement.slug },
      update: achievement,
      create: achievement,
    });
  }
  console.log(`  ✓ ${ACHIEVEMENTS.length} achievements created`);

  // Seed word sets
  let totalWords = 0;
  for (const setData of WORD_SETS) {
    console.log(`  Creating set: ${setData.nameEn}...`);

    const wordSet = await prisma.wordSet.upsert({
      where: { slug: setData.slug },
      update: {
        nameEn: setData.nameEn,
        nameJa: setData.nameJa,
        emoji: setData.emoji,
        language: setData.language,
      },
      create: {
        slug: setData.slug,
        nameEn: setData.nameEn,
        nameJa: setData.nameJa,
        emoji: setData.emoji,
        language: setData.language,
        isOfficial: true,
      },
    });

    for (let i = 0; i < setData.words.length; i++) {
      const wd = setData.words[i];

      const word = await prisma.word.upsert({
        where: { term_language: { term: wd.term, language: setData.language } },
        update: {
          reading: wd.reading ?? null,
          definition: wd.definition,
          partOfSpeech: wd.partOfSpeech ?? null,
        },
        create: {
          term: wd.term,
          reading: wd.reading ?? null,
          language: setData.language,
          definition: wd.definition,
          partOfSpeech: wd.partOfSpeech ?? null,
        },
      });

      // Examples
      await prisma.wordExample.deleteMany({ where: { wordId: word.id } });
      await prisma.wordExample.createMany({
        data: wd.examples.map((ex) => ({
          wordId: word.id,
          sentence: ex.sentence,
          translation: ex.translation,
        })),
      });

      // Translation
      const targetLang = setData.language === "EN" ? "JA" : "EN";
      await prisma.wordTranslation.upsert({
        where: {
          wordId_targetLang: {
            wordId: word.id,
            targetLang: targetLang,
          } as { wordId: string; targetLang: string },
        },
        update: { translation: wd.translation },
        create: {
          wordId: word.id,
          targetLang,
          translation: wd.translation,
        },
      });

      // Tags
      await prisma.wordTag.deleteMany({ where: { wordId: word.id } });
      await prisma.wordTag.createMany({
        data: wd.tags.map((tag) => ({ wordId: word.id, tag })),
      });

      // Link word to set
      await prisma.wordSetWord.upsert({
        where: { setId_wordId: { setId: wordSet.id, wordId: word.id } },
        update: { position: i },
        create: { setId: wordSet.id, wordId: word.id, position: i },
      });

      totalWords++;
    }

    console.log(`  ✓ ${setData.nameEn}: ${setData.words.length} words`);
  }

  console.log(`\n✅ Seed complete!`);
  console.log(`   ${ACHIEVEMENTS.length} achievements`);
  console.log(`   ${WORD_SETS.length} word sets`);
  console.log(`   ${totalWords} words`);
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
