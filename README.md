# Cardify — 單字卡學習平台

透過間隔重複演算法與遊戲化機制，輕鬆記憶英文和日文單字。

---

## 功能總覽

### 學習模式（6 種）

| 模式 | 說明 |
|---|---|
| 單字卡 (Flashcard) | 翻牌作答，按 1–4 評分難度，Space 鍵翻面 |
| 選擇題 (Quiz) | 4 選 1，隨機干擾選項，即時顯示對錯 |
| 打字練習 (Typing) | 看定義打出單字，Levenshtein 距離寬容一個字符的誤差 |
| 配對遊戲 (Matching) | 8 張牌點選配對，計時，30 秒內完成解鎖 ⚡ 成就 |
| 聽力練習 (Listening) | 文字轉語音朗讀，聽音辨字，支援重播 |
| 填空練習 (Fill-in-the-Blank) | 例句中挖去目標單字，填入作答 |

所有模式均採 **SM-2 間隔重複演算法**，根據作答結果自動排定下次複習日期。

---

### 單字管理

- **瀏覽我的單字**：依加入時間排列，顯示自訂與預設單字總數
- **新增自訂單字**：可輸入單字、定義、讀音（日文假名）與個人記憶口訣
- **18 組主題單字集**：涵蓋英文與日文，可一鍵全部加入個人單字庫
- **挑戰模式**：混入「未知單字」挑戰自我，答對可直接加入單字庫

---

### 遊戲化系統

**XP 與等級**
- 每次學習依作答準確率獲得 XP
- 等級由 XP 累積換算，Dashboard 顯示進度條與距下一等級所需 XP

**連續學習 (Streak)**
- 記錄每日是否完成學習，中斷則歸零
- Dashboard 顯示當前連續天數、歷史最長記錄，並在連勝時出現提醒

**成就系統（45 項）**
| 分類 | 範例 |
|---|---|
| 🔥 連續學習 | 連續 7 天、30 天…… |
| 📚 詞彙量 | 加入 50、100 個單字…… |
| 🎯 學習次數 | 完成 10、50 次學習…… |
| 💎 正確率 | 單次 100% 正確…… |
| 🎮 遊戲 | 配對遊戲 ⚡ Lightning Match…… |
| ⭐ 特殊 | 各項特定里程碑 |

解鎖成就即時彈出通知，並獎勵額外 XP。

---

### 學習分析

- **學習紀錄**：最近 10 次課程，顯示模式、卡片數、準確率、獲得 XP
- **熱力圖**：GitHub 風格，呈現過去 52 週每日複習量
- **整體統計**：總 XP、總複習次數、等級進度

---

## 技術架構

| 層次 | 技術 |
|---|---|
| Framework | Next.js 15 (App Router) |
| 語言 | TypeScript |
| 樣式 | Tailwind CSS v4 |
| UI 元件 | Radix UI + shadcn/ui |
| 動畫 | Framer Motion |
| 認證 | NextAuth v5 (JWT + Credentials) |
| ORM | Prisma |
| 資料庫 | SQLite（本機開發） |
| 狀態管理 | Zustand |
| 表單驗證 | Zod |

---

## 快速開始

### 前置需求

- Node.js 18+
- pnpm

### 安裝與啟動

```bash
# 安裝依賴
pnpm install

# 建立資料庫結構並填入初始資料
pnpm setup

# 啟動開發伺服器（Port 8092）
pnpm dev
```

開啟瀏覽器前往 [http://localhost:8092](http://localhost:8092)

### 環境變數

複製 `.env` 並建立 `.env.local`，設定以下變數：

```env
DATABASE_URL="file:./prisma/cardify.db"
NEXTAUTH_SECRET="your-random-secret"
NEXTAUTH_URL="http://localhost:8092"
```

### 常用指令

```bash
pnpm dev          # 啟動開發伺服器
pnpm build        # 建置正式版本
pnpm db:push      # 同步資料庫 Schema
pnpm db:seed      # 填入初始單字資料
pnpm db:studio    # 開啟 Prisma Studio 管理介面
```

---

## 專案結構

```
app/
├── (auth)/           # 登入、註冊頁面
├── (dashboard)/      # 需登入的主要功能
│   ├── page.tsx      # Dashboard（首頁）
│   ├── vocabulary/   # 單字管理
│   ├── sets/         # 主題單字集
│   ├── study/        # 各學習模式
│   ├── challenge/    # 挑戰模式
│   ├── achievements/ # 成就頁面
│   ├── progress/     # 學習統計
│   └── settings/     # 帳號設定
└── api/              # API Routes
lib/
├── auth.ts           # NextAuth 設定
└── db.ts             # Prisma Client
prisma/
├── schema.prisma     # 資料模型
└── seed.ts           # 初始資料
```

---

## 支援語言

- **英文**：含例句、翻譯、TTS 朗讀（en-US）
- **日文**：含平假名讀音、例句、TTS 朗讀（ja-JP）
