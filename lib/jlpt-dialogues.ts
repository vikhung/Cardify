export type JLPTLevel = "N5" | "N4" | "N3" | "N2" | "N1";

export interface DialogueLine {
  speaker: string;
  japanese: string;
  reading: string;
  translation: string;
}

export interface Dialogue {
  id: string;
  title: string;
  situation: string;
  level: JLPTLevel;
  lines: DialogueLine[];
  vocabulary: { term: string; reading: string; meaning: string }[];
}

export const DIALOGUES: Dialogue[] = [
  // ─── N5 Dialogues ─────────────────────────────────────────────────────────
  {
    id: "n5-d1",
    title: "はじめまして",
    situation: "初次見面的自我介紹",
    level: "N5",
    lines: [
      { speaker: "A", japanese: "はじめまして。田中です。よろしくおねがいします。", reading: "はじめまして。たなかです。よろしくおねがいします。", translation: "初次見面。我是田中。請多指教。" },
      { speaker: "B", japanese: "はじめまして。リンです。よろしくおねがいします。", reading: "はじめまして。リンです。よろしくおねがいします。", translation: "初次見面。我是林。請多指教。" },
      { speaker: "A", japanese: "おくには どちらですか。", reading: "おくには どちらですか。", translation: "您是哪裡人？" },
      { speaker: "B", japanese: "台湾から来ました。", reading: "たいわんから きました。", translation: "我從台灣來的。" },
      { speaker: "A", japanese: "そうですか。日本語が上手ですね。", reading: "そうですか。にほんごが じょうずですね。", translation: "原來如此。您日語說得很好呢。" },
    ],
    vocabulary: [
      { term: "はじめまして", reading: "はじめまして", meaning: "初次見面" },
      { term: "よろしくおねがいします", reading: "よろしくおねがいします", meaning: "請多指教" },
      { term: "おくに", reading: "おくに", meaning: "家鄉；貴國" },
      { term: "上手", reading: "じょうず", meaning: "擅長；厲害" },
    ],
  },
  {
    id: "n5-d2",
    title: "買い物",
    situation: "在商店買東西",
    level: "N5",
    lines: [
      { speaker: "店員", japanese: "いらっしゃいませ。", reading: "いらっしゃいませ。", translation: "歡迎光臨。" },
      { speaker: "A", japanese: "すみません、このりんごはいくらですか。", reading: "すみません、このりんごは いくらですか。", translation: "不好意思，這個蘋果多少錢？" },
      { speaker: "店員", japanese: "100円です。", reading: "ひゃくえんです。", translation: "100日圓。" },
      { speaker: "A", japanese: "じゃあ、みっつください。", reading: "じゃあ、みっつ ください。", translation: "那麼，請給我三個。" },
      { speaker: "店員", japanese: "300円になります。ありがとうございます。", reading: "さんびゃくえんに なります。ありがとうございます。", translation: "總共300日圓。謝謝您。" },
    ],
    vocabulary: [
      { term: "いらっしゃいませ", reading: "いらっしゃいませ", meaning: "歡迎光臨" },
      { term: "いくら", reading: "いくら", meaning: "多少錢" },
      { term: "ください", reading: "ください", meaning: "請給我" },
      { term: "〜になります", reading: "〜になります", meaning: "共計〜；總共〜" },
    ],
  },
  {
    id: "n5-d3",
    title: "道を聞く",
    situation: "問路",
    level: "N5",
    lines: [
      { speaker: "A", japanese: "すみません、駅はどこですか。", reading: "すみません、えきは どこですか。", translation: "不好意思，車站在哪裡？" },
      { speaker: "B", japanese: "あのみちをまっすぐいってください。", reading: "あのみちを まっすぐ いってください。", translation: "請沿那條路直走。" },
      { speaker: "A", japanese: "どのくらいかかりますか。", reading: "どのくらい かかりますか。", translation: "大概要多久？" },
      { speaker: "B", japanese: "歩いて5分ぐらいです。", reading: "あるいて ごふん ぐらいです。", translation: "走路大約5分鐘。" },
      { speaker: "A", japanese: "ありがとうございます。", reading: "ありがとうございます。", translation: "謝謝您。" },
    ],
    vocabulary: [
      { term: "駅", reading: "えき", meaning: "車站" },
      { term: "まっすぐ", reading: "まっすぐ", meaning: "筆直；直走" },
      { term: "どのくらい", reading: "どのくらい", meaning: "大概多少；多久" },
      { term: "〜ぐらい", reading: "〜ぐらい", meaning: "大約〜" },
    ],
  },
  {
    id: "n5-d4",
    title: "レストランで",
    situation: "在餐廳點餐",
    level: "N5",
    lines: [
      { speaker: "店員", japanese: "いらっしゃいませ。何名様ですか。", reading: "いらっしゃいませ。なんめいさまですか。", translation: "歡迎光臨。請問幾位？" },
      { speaker: "A", japanese: "二人です。", reading: "ふたりです。", translation: "兩個人。" },
      { speaker: "店員", japanese: "こちらへどうぞ。ご注文はお決まりですか。", reading: "こちらへ どうぞ。ごちゅうもんは おきまりですか。", translation: "請往這邊走。請問決定要點什麼了嗎？" },
      { speaker: "A", japanese: "ラーメンをひとつと、餃子をひとつください。", reading: "ラーメンを ひとつと、ぎょうざを ひとつ ください。", translation: "請給我一碗拉麵和一份餃子。" },
      { speaker: "店員", japanese: "かしこまりました。少々お待ちください。", reading: "かしこまりました。しょうしょう おまちください。", translation: "好的。請稍等一下。" },
    ],
    vocabulary: [
      { term: "何名様", reading: "なんめいさま", meaning: "幾位（敬語）" },
      { term: "ご注文", reading: "ごちゅうもん", meaning: "點餐（敬語）" },
      { term: "かしこまりました", reading: "かしこまりました", meaning: "好的（非常禮貌）" },
      { term: "少々", reading: "しょうしょう", meaning: "稍微；少量" },
    ],
  },
  {
    id: "n5-d5",
    title: "天気の話",
    situation: "談論天氣",
    level: "N5",
    lines: [
      { speaker: "A", japanese: "今日はいい天気ですね。", reading: "きょうは いいてんきですね。", translation: "今天天氣真好呢。" },
      { speaker: "B", japanese: "そうですね。でも、明日は雨だそうですよ。", reading: "そうですね。でも、あしたは あめだ そうですよ。", translation: "是啊。但聽說明天要下雨喔。" },
      { speaker: "A", japanese: "えっ、ほんとうですか。傘を持っていきます。", reading: "えっ、ほんとうですか。かさを もっていきます。", translation: "咦，真的嗎？我要帶傘去。" },
      { speaker: "B", japanese: "そうしてください。寒くなるかもしれません。", reading: "そうしてください。さむくなる かもしれません。", translation: "對，這樣做吧。可能會變冷喔。" },
    ],
    vocabulary: [
      { term: "天気", reading: "てんき", meaning: "天氣" },
      { term: "〜そうです", reading: "〜そうです", meaning: "聽說〜；據說〜" },
      { term: "傘", reading: "かさ", meaning: "雨傘" },
      { term: "〜かもしれません", reading: "〜かもしれません", meaning: "也許〜；可能〜" },
    ],
  },

  // ─── N4 Dialogues ─────────────────────────────────────────────────────────
  {
    id: "n4-d1",
    title: "旅行の計画",
    situation: "計劃旅行",
    level: "N4",
    lines: [
      { speaker: "A", japanese: "来月、京都に旅行しようと思っています。", reading: "らいげつ、きょうとに りょこうしようと おもっています。", translation: "我在考慮下個月去京都旅行。" },
      { speaker: "B", japanese: "いいですね。どのくらい行くつもりですか。", reading: "いいですね。どのくらい いくつもりですか。", translation: "很好啊。你打算去多久？" },
      { speaker: "A", japanese: "3日間の予定です。おすすめの場所がありますか。", reading: "みっかかんの よていです。おすすめの ばしょが ありますか。", translation: "預計三天。你有推薦的地方嗎？" },
      { speaker: "B", japanese: "金閣寺や嵐山が有名ですよ。ぜひ行ってみてください。", reading: "きんかくじや あらしやまが ゆうめいですよ。ぜひ いってみてください。", translation: "金閣寺和嵐山很有名喔。一定要去看看。" },
    ],
    vocabulary: [
      { term: "〜しようと思っています", reading: "〜しようとおもっています", meaning: "正在考慮做〜" },
      { term: "つもり", reading: "つもり", meaning: "打算；預計" },
      { term: "予定", reading: "よてい", meaning: "預定；計劃" },
      { term: "ぜひ", reading: "ぜひ", meaning: "務必；一定要" },
    ],
  },
];

export function getDialoguesByLevel(level: JLPTLevel): Dialogue[] {
  return DIALOGUES.filter((d) => d.level === level);
}
