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

### JLPT 日語學習功能

| 功能 | 路由 | 說明 |
|---|---|---|
| 每日單字 | `/daily-word` | 每天依等級推送 3 個單字，翻牌學習並自動 TTS 朗讀 |
| 單字闖關 | `/level-challenge` | 10 題選擇／填空／聽力測驗，達 90% 自動升級 |
| 對話挑戰 | `/dialogue` | 依 JLPT 等級提供情境對話，支援語速控制（慢/正常/快） |
| 認證前哨 | `/jlpt-mock` | N5 模擬考：文字語彙 + 文法 + 讀解，60% 以上視為通過 |

首頁可切換學習語言（EN / JA）並手動調整 JLPT 等級（N5–N1）。

---

### 單字管理

- **瀏覽我的單字**：搜尋單字或定義，顯示 SRS 學習狀態（新 / 學習中 / 待複習 / 已熟悉）
- **新增自訂單字**：可輸入單字、定義、讀音（日文假名）與個人記憶口訣
- **18 組主題單字集**：涵蓋英文與日文，可一鍵全部加入個人單字庫

---

### 遊戲化系統

**XP 與等級**
- 每次學習依作答準確率獲得 XP（AGAIN=0、HARD=2、GOOD=5、EASY=8，連續 7 天以上額外 +2）
- 等級公式：`Math.floor(√(totalXP / 100)) + 1`

**連續學習 (Streak)**
- 記錄每日是否完成學習，中斷則歸零
- Dashboard 顯示當前連續天數、歷史最長記錄

**成就系統（45 項）**
| 分類 | 範例（中文趣味稱號） |
|---|---|
| 🔥 連續學習 | 你很火喔！（3天）、火山爆發啦！（30天） |
| 📚 詞彙量 | 詞彙達人上路了！（50個）、你根本是活字典！（500個） |
| 🎯 學習次數 | 開始上癮了嗎？（10次）、一百次！你已超凡入聖！ |
| 💎 正確率 | 完美！連老師都跪了！（100%全對） |
| 🎮 遊戲 | 閃電俠上身！（30秒配對）、耳朵是開過光的嗎？ |
| ⭐ 特殊 | 夜貓子快去睡覺！、太陽都還沒睡醒！ |

---

### 學習分析

- **學習紀錄**：最近 10 次課程，顯示模式、卡片數、準確率、獲得 XP
- **熱力圖**：GitHub 風格，呈現過去 52 週每日複習量
- **整體統計**：總 XP、總複習次數、等級進度

---

## 認證機制（Passkey）

本應用採用 **WebAuthn / Passkey** 無密碼認證：

- 系統**不儲存密碼**，改以裝置公鑰驗證身份
- 私鑰存放於裝置安全晶片（Secure Enclave），公鑰記錄於資料庫
- 支援指紋、臉部辨識、PIN 碼等裝置驗證方式
- 登入流程：輸入 email → 裝置彈出驗證 → 直接進入系統

```
註冊/登入流程：
  1. 瀏覽器 → POST /api/auth/passkey/register-options（取得 challenge）
  2. 裝置簽名 → startRegistration() / startAuthentication()
  3. 瀏覽器 → POST /api/auth/passkey/register-verify（驗證並取得 one-time code）
  4. signIn("passkey-code", { code }) → NextAuth JWT session
```

---

## 技術架構

| 層次 | 技術 |
|---|---|
| Framework | Next.js 15 (App Router) |
| 語言 | TypeScript |
| 樣式 | Tailwind CSS v4 |
| UI 元件 | Radix UI + shadcn/ui |
| 動畫 | Framer Motion |
| 認證 | NextAuth v5 (JWT) + WebAuthn (@simplewebauthn v13) |
| ORM | Prisma |
| 資料庫 | SQLite（本機開發） |
| 狀態管理 | Zustand |
| 表單驗證 | Zod |
| TTS | Web Speech API（優先選用 Google / Microsoft Neural 語音） |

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

# WebAuthn / Passkey
WEBAUTHN_RP_ID="localhost"
WEBAUTHN_RP_NAME="Cardify"
WEBAUTHN_ORIGIN="http://localhost:8092"
```

> **生產環境**：`WEBAUTHN_RP_ID` 設為網域（如 `cardify.app`），`WEBAUTHN_ORIGIN` 設為 `https://cardify.app`。

### 常用指令

```bash
pnpm dev          # 啟動開發伺服器
pnpm build        # 建置正式版本
pnpm db:push      # 同步資料庫 Schema（停 dev server 再執行，避免 DLL 鎖定）
pnpm db:seed      # 填入初始單字資料
pnpm db:studio    # 開啟 Prisma Studio 管理介面
```

---

## 專案結構

```
app/
├── (auth)/             # 登入、註冊頁面（Passkey 流程）
├── (dashboard)/        # 需登入的主要功能
│   ├── page.tsx        # Dashboard（語言切換 + JLPT 等級選擇）
│   ├── vocabulary/     # 單字管理
│   ├── sets/           # 主題單字集
│   ├── study/          # 6 種學習模式
│   ├── daily-word/     # 每日單字
│   ├── level-challenge/# JLPT 單字闖關
│   ├── dialogue/       # 對話挑戰
│   ├── jlpt-mock/      # 認證前哨（模擬考）
│   ├── achievements/   # 成就頁面
│   ├── progress/       # 學習統計
│   └── settings/       # 帳號設定
└── api/
    ├── auth/passkey/   # WebAuthn API（register-options/verify、login-options/verify）
    └── ...             # 其他 REST API
lib/
├── auth.ts             # NextAuth 設定（含 passkey-code provider）
├── passkey.ts          # WebAuthn 核心邏輯
├── passkey-codes.ts    # 一次性驗證碼（橋接 WebAuthn → NextAuth）
├── tts.ts              # TTS 語音朗讀工具
├── jlpt-words.ts       # JLPT N5–N1 單字資料
├── jlpt-dialogues.ts   # JLPT 對話腳本
└── db.ts               # Prisma Client
prisma/
├── schema.prisma       # 資料模型（含 Passkey、WebAuthnChallenge）
└── seed.ts             # 初始資料
```

---

## 支援語言

- **英文**：含例句、翻譯、TTS 朗讀（en-US）
- **日文**：含平假名讀音、例句、TTS 朗讀（ja-JP），並整合 JLPT N5–N1 學習功能
