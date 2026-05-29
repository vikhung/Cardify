export type JLPTLevel = "N5" | "N4" | "N3" | "N2" | "N1";

export interface JLPTWord {
  id: string;
  term: string;
  reading: string;
  meaning: string;
  partOfSpeech: string;
  example: string;
  exampleReading: string;
  exampleMeaning: string;
  level: JLPTLevel;
}

export const JLPT_WORDS: JLPTWord[] = [
  // ─── N5 ───────────────────────────────────────────────────────────────────
  { id: "n5-01", term: "食べる", reading: "たべる", meaning: "吃", partOfSpeech: "動詞", example: "毎日ご飯を食べる。", exampleReading: "まいにちごはんをたべる。", exampleMeaning: "每天吃飯。", level: "N5" },
  { id: "n5-02", term: "飲む", reading: "のむ", meaning: "喝", partOfSpeech: "動詞", example: "水を飲む。", exampleReading: "みずをのむ。", exampleMeaning: "喝水。", level: "N5" },
  { id: "n5-03", term: "見る", reading: "みる", meaning: "看；觀看", partOfSpeech: "動詞", example: "テレビを見る。", exampleReading: "テレビをみる。", exampleMeaning: "看電視。", level: "N5" },
  { id: "n5-04", term: "行く", reading: "いく", meaning: "去；前往", partOfSpeech: "動詞", example: "学校に行く。", exampleReading: "がっこうにいく。", exampleMeaning: "去學校。", level: "N5" },
  { id: "n5-05", term: "来る", reading: "くる", meaning: "來；到來", partOfSpeech: "動詞", example: "友達が来る。", exampleReading: "ともだちがくる。", exampleMeaning: "朋友要來。", level: "N5" },
  { id: "n5-06", term: "読む", reading: "よむ", meaning: "讀；閱讀", partOfSpeech: "動詞", example: "本を読む。", exampleReading: "ほんをよむ。", exampleMeaning: "讀書。", level: "N5" },
  { id: "n5-07", term: "書く", reading: "かく", meaning: "寫；書寫", partOfSpeech: "動詞", example: "手紙を書く。", exampleReading: "てがみをかく。", exampleMeaning: "寫信。", level: "N5" },
  { id: "n5-08", term: "話す", reading: "はなす", meaning: "說話；講述", partOfSpeech: "動詞", example: "日本語で話す。", exampleReading: "にほんごではなす。", exampleMeaning: "用日語說話。", level: "N5" },
  { id: "n5-09", term: "聞く", reading: "きく", meaning: "聽；詢問", partOfSpeech: "動詞", example: "音楽を聞く。", exampleReading: "おんがくをきく。", exampleMeaning: "聽音樂。", level: "N5" },
  { id: "n5-10", term: "買う", reading: "かう", meaning: "買；購買", partOfSpeech: "動詞", example: "りんごを買う。", exampleReading: "りんごをかう。", exampleMeaning: "買蘋果。", level: "N5" },
  { id: "n5-11", term: "帰る", reading: "かえる", meaning: "回去；回家", partOfSpeech: "動詞", example: "家に帰る。", exampleReading: "いえにかえる。", exampleMeaning: "回家。", level: "N5" },
  { id: "n5-12", term: "起きる", reading: "おきる", meaning: "起床；起來", partOfSpeech: "動詞", example: "七時に起きる。", exampleReading: "しちじにおきる。", exampleMeaning: "七點起床。", level: "N5" },
  { id: "n5-13", term: "寝る", reading: "ねる", meaning: "睡覺；就寢", partOfSpeech: "動詞", example: "早く寝る。", exampleReading: "はやくねる。", exampleMeaning: "早點睡覺。", level: "N5" },
  { id: "n5-14", term: "水", reading: "みず", meaning: "水", partOfSpeech: "名詞", example: "水を飲む。", exampleReading: "みずをのむ。", exampleMeaning: "喝水。", level: "N5" },
  { id: "n5-15", term: "ご飯", reading: "ごはん", meaning: "飯；餐食", partOfSpeech: "名詞", example: "ご飯を食べる。", exampleReading: "ごはんをたべる。", exampleMeaning: "吃飯。", level: "N5" },
  { id: "n5-16", term: "車", reading: "くるま", meaning: "車；汽車", partOfSpeech: "名詞", example: "車で来る。", exampleReading: "くるまでくる。", exampleMeaning: "開車來。", level: "N5" },
  { id: "n5-17", term: "電車", reading: "でんしゃ", meaning: "電車；火車", partOfSpeech: "名詞", example: "電車に乗る。", exampleReading: "でんしゃにのる。", exampleMeaning: "搭電車。", level: "N5" },
  { id: "n5-18", term: "学校", reading: "がっこう", meaning: "學校", partOfSpeech: "名詞", example: "学校に行く。", exampleReading: "がっこうにいく。", exampleMeaning: "去學校。", level: "N5" },
  { id: "n5-19", term: "先生", reading: "せんせい", meaning: "老師；先生", partOfSpeech: "名詞", example: "先生に聞く。", exampleReading: "せんせいにきく。", exampleMeaning: "問老師。", level: "N5" },
  { id: "n5-20", term: "学生", reading: "がくせい", meaning: "學生", partOfSpeech: "名詞", example: "私は学生です。", exampleReading: "わたしはがくせいです。", exampleMeaning: "我是學生。", level: "N5" },
  { id: "n5-21", term: "友達", reading: "ともだち", meaning: "朋友", partOfSpeech: "名詞", example: "友達と遊ぶ。", exampleReading: "ともだちとあそぶ。", exampleMeaning: "和朋友玩耍。", level: "N5" },
  { id: "n5-22", term: "家", reading: "いえ", meaning: "家；住家", partOfSpeech: "名詞", example: "家に帰る。", exampleReading: "いえにかえる。", exampleMeaning: "回家。", level: "N5" },
  { id: "n5-23", term: "部屋", reading: "へや", meaning: "房間", partOfSpeech: "名詞", example: "部屋を掃除する。", exampleReading: "へやをそうじする。", exampleMeaning: "打掃房間。", level: "N5" },
  { id: "n5-24", term: "本", reading: "ほん", meaning: "書；書本", partOfSpeech: "名詞", example: "本を読む。", exampleReading: "ほんをよむ。", exampleMeaning: "讀書。", level: "N5" },
  { id: "n5-25", term: "名前", reading: "なまえ", meaning: "名字", partOfSpeech: "名詞", example: "お名前は何ですか。", exampleReading: "おなまえはなんですか。", exampleMeaning: "您叫什麼名字？", level: "N5" },
  { id: "n5-26", term: "猫", reading: "ねこ", meaning: "貓", partOfSpeech: "名詞", example: "猫が好きです。", exampleReading: "ねこがすきです。", exampleMeaning: "我喜歡貓。", level: "N5" },
  { id: "n5-27", term: "犬", reading: "いぬ", meaning: "狗", partOfSpeech: "名詞", example: "犬を飼う。", exampleReading: "いぬをかう。", exampleMeaning: "養狗。", level: "N5" },
  { id: "n5-28", term: "花", reading: "はな", meaning: "花", partOfSpeech: "名詞", example: "花がきれいです。", exampleReading: "はながきれいです。", exampleMeaning: "花很漂亮。", level: "N5" },
  { id: "n5-29", term: "山", reading: "やま", meaning: "山；山脈", partOfSpeech: "名詞", example: "山に登る。", exampleReading: "やまにのぼる。", exampleMeaning: "爬山。", level: "N5" },
  { id: "n5-30", term: "空", reading: "そら", meaning: "天空", partOfSpeech: "名詞", example: "空が青い。", exampleReading: "そらがあおい。", exampleMeaning: "天空是藍色的。", level: "N5" },
  { id: "n5-31", term: "大きい", reading: "おおきい", meaning: "大的；巨大的", partOfSpeech: "形容詞", example: "大きい犬です。", exampleReading: "おおきいいぬです。", exampleMeaning: "是一隻大狗。", level: "N5" },
  { id: "n5-32", term: "小さい", reading: "ちいさい", meaning: "小的；微小的", partOfSpeech: "形容詞", example: "小さい子供。", exampleReading: "ちいさいこども。", exampleMeaning: "小孩子。", level: "N5" },
  { id: "n5-33", term: "新しい", reading: "あたらしい", meaning: "新的", partOfSpeech: "形容詞", example: "新しい本を買った。", exampleReading: "あたらしいほんをかった。", exampleMeaning: "買了新書。", level: "N5" },
  { id: "n5-34", term: "古い", reading: "ふるい", meaning: "舊的；老舊的", partOfSpeech: "形容詞", example: "古い車を使う。", exampleReading: "ふるいくるまをつかう。", exampleMeaning: "使用舊車。", level: "N5" },
  { id: "n5-35", term: "高い", reading: "たかい", meaning: "高的；貴的", partOfSpeech: "形容詞", example: "高い山があります。", exampleReading: "たかいやまがあります。", exampleMeaning: "有很高的山。", level: "N5" },
  { id: "n5-36", term: "安い", reading: "やすい", meaning: "便宜的；廉價的", partOfSpeech: "形容詞", example: "安いりんごを買った。", exampleReading: "やすいりんごをかった。", exampleMeaning: "買了便宜的蘋果。", level: "N5" },
  { id: "n5-37", term: "楽しい", reading: "たのしい", meaning: "快樂的；有趣的", partOfSpeech: "形容詞", example: "楽しい授業です。", exampleReading: "たのしいじゅぎょうです。", exampleMeaning: "是有趣的課程。", level: "N5" },
  { id: "n5-38", term: "難しい", reading: "むずかしい", meaning: "困難的；難的", partOfSpeech: "形容詞", example: "難しい問題を解く。", exampleReading: "むずかしいもんだいをとく。", exampleMeaning: "解難題。", level: "N5" },
  { id: "n5-39", term: "今日", reading: "きょう", meaning: "今天", partOfSpeech: "名詞", example: "今日は晴れです。", exampleReading: "きょうははれです。", exampleMeaning: "今天是晴天。", level: "N5" },
  { id: "n5-40", term: "明日", reading: "あした", meaning: "明天", partOfSpeech: "名詞", example: "明日また会いましょう。", exampleReading: "あしたまたあいましょう。", exampleMeaning: "明天再見面吧。", level: "N5" },
  { id: "n5-41", term: "毎日", reading: "まいにち", meaning: "每天", partOfSpeech: "副詞", example: "毎日練習する。", exampleReading: "まいにちれんしゅうする。", exampleMeaning: "每天練習。", level: "N5" },
  { id: "n5-42", term: "お母さん", reading: "おかあさん", meaning: "媽媽；母親", partOfSpeech: "名詞", example: "お母さんが好きです。", exampleReading: "おかあさんがすきです。", exampleMeaning: "我喜歡媽媽。", level: "N5" },
  { id: "n5-43", term: "お父さん", reading: "おとうさん", meaning: "爸爸；父親", partOfSpeech: "名詞", example: "お父さんは医者です。", exampleReading: "おとうさんはいしゃです。", exampleMeaning: "爸爸是醫生。", level: "N5" },
  { id: "n5-44", term: "日本", reading: "にほん", meaning: "日本", partOfSpeech: "名詞", example: "日本に来ました。", exampleReading: "にほんにきました。", exampleMeaning: "來到日本了。", level: "N5" },
  { id: "n5-45", term: "海", reading: "うみ", meaning: "海；大海", partOfSpeech: "名詞", example: "海で泳ぐ。", exampleReading: "うみでおよぐ。", exampleMeaning: "在海裡游泳。", level: "N5" },

  // ─── N4 ───────────────────────────────────────────────────────────────────
  { id: "n4-01", term: "運動", reading: "うんどう", meaning: "運動；體育", partOfSpeech: "名詞", example: "毎朝運動します。", exampleReading: "まいあさうんどうします。", exampleMeaning: "每天早上運動。", level: "N4" },
  { id: "n4-02", term: "音楽", reading: "おんがく", meaning: "音樂", partOfSpeech: "名詞", example: "音楽を聞くのが好きです。", exampleReading: "おんがくをきくのがすきです。", exampleMeaning: "我喜歡聽音樂。", level: "N4" },
  { id: "n4-03", term: "映画", reading: "えいが", meaning: "電影", partOfSpeech: "名詞", example: "映画を見に行く。", exampleReading: "えいがをみにいく。", exampleMeaning: "去看電影。", level: "N4" },
  { id: "n4-04", term: "病院", reading: "びょういん", meaning: "醫院", partOfSpeech: "名詞", example: "病院に行く。", exampleReading: "びょういんにいく。", exampleMeaning: "去醫院。", level: "N4" },
  { id: "n4-05", term: "旅行", reading: "りょこう", meaning: "旅行；出遊", partOfSpeech: "名詞", example: "日本を旅行する。", exampleReading: "にほんをりょこうする。", exampleMeaning: "在日本旅行。", level: "N4" },
  { id: "n4-06", term: "料理", reading: "りょうり", meaning: "料理；烹飪", partOfSpeech: "名詞", example: "日本料理が好きです。", exampleReading: "にほんりょうりがすきです。", exampleMeaning: "我喜歡日本料理。", level: "N4" },
  { id: "n4-07", term: "電話", reading: "でんわ", meaning: "電話", partOfSpeech: "名詞", example: "電話をかける。", exampleReading: "でんわをかける。", exampleMeaning: "打電話。", level: "N4" },
  { id: "n4-08", term: "時間", reading: "じかん", meaning: "時間", partOfSpeech: "名詞", example: "時間がありません。", exampleReading: "じかんがありません。", exampleMeaning: "沒有時間。", level: "N4" },
  { id: "n4-09", term: "場所", reading: "ばしょ", meaning: "地點；場所", partOfSpeech: "名詞", example: "場所を確認する。", exampleReading: "ばしょをかくにんする。", exampleMeaning: "確認地點。", level: "N4" },
  { id: "n4-10", term: "練習", reading: "れんしゅう", meaning: "練習；訓練", partOfSpeech: "名詞", example: "毎日練習する。", exampleReading: "まいにちれんしゅうする。", exampleMeaning: "每天練習。", level: "N4" },
  { id: "n4-11", term: "生活", reading: "せいかつ", meaning: "生活；日常生活", partOfSpeech: "名詞", example: "日本での生活は楽しい。", exampleReading: "にほんでのせいかつはたのしい。", exampleMeaning: "在日本的生活很快樂。", level: "N4" },
  { id: "n4-12", term: "季節", reading: "きせつ", meaning: "季節", partOfSpeech: "名詞", example: "春は好きな季節です。", exampleReading: "はるはすきなきせつです。", exampleMeaning: "春天是我喜歡的季節。", level: "N4" },
  { id: "n4-13", term: "服", reading: "ふく", meaning: "衣服；服裝", partOfSpeech: "名詞", example: "新しい服を買った。", exampleReading: "あたらしいふくをかった。", exampleMeaning: "買了新衣服。", level: "N4" },
  { id: "n4-14", term: "説明", reading: "せつめい", meaning: "說明；解釋", partOfSpeech: "名詞", example: "先生が説明する。", exampleReading: "せんせいがせつめいする。", exampleMeaning: "老師說明。", level: "N4" },
  { id: "n4-15", term: "準備", reading: "じゅんび", meaning: "準備；預備", partOfSpeech: "名詞", example: "試験の準備をする。", exampleReading: "しけんのじゅんびをする。", exampleMeaning: "準備考試。", level: "N4" },
  { id: "n4-16", term: "自転車", reading: "じてんしゃ", meaning: "腳踏車；自行車", partOfSpeech: "名詞", example: "自転車で学校に行く。", exampleReading: "じてんしゃでがっこうにいく。", exampleMeaning: "騎腳踏車去學校。", level: "N4" },
  { id: "n4-17", term: "図書館", reading: "としょかん", meaning: "圖書館", partOfSpeech: "名詞", example: "図書館で本を読む。", exampleReading: "としょかんでほんをよむ。", exampleMeaning: "在圖書館讀書。", level: "N4" },
  { id: "n4-18", term: "注意", reading: "ちゅうい", meaning: "注意；小心", partOfSpeech: "名詞", example: "注意してください。", exampleReading: "ちゅういしてください。", exampleMeaning: "請注意。", level: "N4" },
  { id: "n4-19", term: "連絡", reading: "れんらく", meaning: "聯絡；聯繫", partOfSpeech: "名詞", example: "後で連絡します。", exampleReading: "あとでれんらくします。", exampleMeaning: "之後聯絡你。", level: "N4" },
  { id: "n4-20", term: "経験", reading: "けいけん", meaning: "經驗；體驗", partOfSpeech: "名詞", example: "いい経験になった。", exampleReading: "いいけいけんになった。", exampleMeaning: "成為了好的經驗。", level: "N4" },

  // ─── N3 ───────────────────────────────────────────────────────────────────
  { id: "n3-01", term: "文化", reading: "ぶんか", meaning: "文化", partOfSpeech: "名詞", example: "日本の文化を学ぶ。", exampleReading: "にほんのぶんかをまなぶ。", exampleMeaning: "學習日本文化。", level: "N3" },
  { id: "n3-02", term: "社会", reading: "しゃかい", meaning: "社會", partOfSpeech: "名詞", example: "社会のルールを守る。", exampleReading: "しゃかいのルールをまもる。", exampleMeaning: "遵守社會規則。", level: "N3" },
  { id: "n3-03", term: "技術", reading: "ぎじゅつ", meaning: "技術；技能", partOfSpeech: "名詞", example: "技術を磨く。", exampleReading: "ぎじゅつをみがく。", exampleMeaning: "磨練技術。", level: "N3" },
  { id: "n3-04", term: "方法", reading: "ほうほう", meaning: "方法；方式", partOfSpeech: "名詞", example: "良い方法を考える。", exampleReading: "よいほうほうをかんがえる。", exampleMeaning: "思考好方法。", level: "N3" },
  { id: "n3-05", term: "目的", reading: "もくてき", meaning: "目的；目標", partOfSpeech: "名詞", example: "目的を達成する。", exampleReading: "もくてきをたっせいする。", exampleMeaning: "達成目的。", level: "N3" },
  { id: "n3-06", term: "関係", reading: "かんけい", meaning: "關係；關聯", partOfSpeech: "名詞", example: "良い関係を築く。", exampleReading: "よいかんけいをきずく。", exampleMeaning: "建立良好關係。", level: "N3" },
  { id: "n3-07", term: "結果", reading: "けっか", meaning: "結果；成果", partOfSpeech: "名詞", example: "努力の結果が出た。", exampleReading: "どりょくのけっかがでた。", exampleMeaning: "努力有了結果。", level: "N3" },
  { id: "n3-08", term: "努力", reading: "どりょく", meaning: "努力；用功", partOfSpeech: "名詞", example: "努力が大切です。", exampleReading: "どりょくがたいせつです。", exampleMeaning: "努力很重要。", level: "N3" },
  { id: "n3-09", term: "計画", reading: "けいかく", meaning: "計劃；計畫", partOfSpeech: "名詞", example: "計画を立てる。", exampleReading: "けいかくをたてる。", exampleMeaning: "制定計劃。", level: "N3" },
  { id: "n3-10", term: "成長", reading: "せいちょう", meaning: "成長；成熟", partOfSpeech: "名詞", example: "子供の成長を見守る。", exampleReading: "こどものせいちょうをみまもる。", exampleMeaning: "見證孩子的成長。", level: "N3" },

  // ─── N2 ───────────────────────────────────────────────────────────────────
  { id: "n2-01", term: "概念", reading: "がいねん", meaning: "概念；觀念", partOfSpeech: "名詞", example: "概念を理解する。", exampleReading: "がいねんをりかいする。", exampleMeaning: "理解概念。", level: "N2" },
  { id: "n2-02", term: "影響", reading: "えいきょう", meaning: "影響", partOfSpeech: "名詞", example: "大きな影響を与える。", exampleReading: "おおきなえいきょうをあたえる。", exampleMeaning: "帶來很大的影響。", level: "N2" },
  { id: "n2-03", term: "判断", reading: "はんだん", meaning: "判斷；判定", partOfSpeech: "名詞", example: "正しい判断をする。", exampleReading: "ただしいはんだんをする。", exampleMeaning: "做出正確的判斷。", level: "N2" },
  { id: "n2-04", term: "評価", reading: "ひょうか", meaning: "評價；評估", partOfSpeech: "名詞", example: "高い評価を得る。", exampleReading: "たかいひょうかをえる。", exampleMeaning: "獲得高度評價。", level: "N2" },
  { id: "n2-05", term: "解決", reading: "かいけつ", meaning: "解決；解答", partOfSpeech: "名詞", example: "問題を解決する。", exampleReading: "もんだいをかいけつする。", exampleMeaning: "解決問題。", level: "N2" },

  // ─── N1 ───────────────────────────────────────────────────────────────────
  { id: "n1-01", term: "斬新", reading: "ざんしん", meaning: "嶄新的；革新的", partOfSpeech: "形容動詞", example: "斬新なアイデア。", exampleReading: "ざんしんなアイデア。", exampleMeaning: "嶄新的想法。", level: "N1" },
  { id: "n1-02", term: "顕著", reading: "けんちょ", meaning: "顯著的；明顯的", partOfSpeech: "形容動詞", example: "顕著な効果がある。", exampleReading: "けんちょなこうかがある。", exampleMeaning: "有顯著的效果。", level: "N1" },
  { id: "n1-03", term: "抑制", reading: "よくせい", meaning: "抑制；壓制", partOfSpeech: "名詞", example: "感情を抑制する。", exampleReading: "かんじょうをよくせいする。", exampleMeaning: "抑制感情。", level: "N1" },
  { id: "n1-04", term: "醸成", reading: "じょうせい", meaning: "培育；醞釀", partOfSpeech: "名詞", example: "信頼関係を醸成する。", exampleReading: "しんらいかんけいをじょうせいする。", exampleMeaning: "培育信賴關係。", level: "N1" },
  { id: "n1-05", term: "漸進", reading: "ぜんしん", meaning: "漸進；逐步推進", partOfSpeech: "名詞", example: "漸進的な改革を進める。", exampleReading: "ぜんしんてきなかいかくをすすめる。", exampleMeaning: "推進漸進式改革。", level: "N1" },
];

export function getWordsByLevel(level: JLPTLevel): JLPTWord[] {
  return JLPT_WORDS.filter((w) => w.level === level);
}

export function getRandomWords(level: JLPTLevel, count: number, seed?: number): JLPTWord[] {
  const words = getWordsByLevel(level);
  if (words.length <= count) return words;

  // Deterministic shuffle based on seed (date-based)
  const arr = [...words];
  const s = seed ?? Date.now();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.abs((s * (i + 1)) % (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, count);
}

export const LEVEL_ORDER: JLPTLevel[] = ["N5", "N4", "N3", "N2", "N1"];

export function getNextLevel(current: JLPTLevel): JLPTLevel | null {
  const idx = LEVEL_ORDER.indexOf(current);
  return idx < LEVEL_ORDER.length - 1 ? LEVEL_ORDER[idx + 1] : null;
}
