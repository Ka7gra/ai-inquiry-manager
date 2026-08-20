# AI Inquiry Manager

企業の問い合わせ対応担当者向けの **B2B SaaS ポートフォリオ**です。届いた問い合わせを一覧・詳細で管理し、AIが要約・分類・優先度判定・返信案作成を支援します。

AIは判断支援であり、顧客への自動送信は行いません。担当者が確認・編集・コピーしてから使います。

見どころ: Next.js App Router、Supabase Auth / RLS、Zod による入出力検証、OpenAI Structured Output、Human-in-the-loop。

**Production Demo:** [https://ai-inquiry-manager.vercel.app/](https://ai-inquiry-manager.vercel.app/)

Production 環境で実 OpenAI API 呼び出しと Structured Output の正常動作を確認済みです。

## Screenshots

### Public Top

公開トップです。何をするシステムか、主な特徴、管理画面への導線を短く示します。

![Public Top](docs/screenshots/public-top.png)

### Login

Email / Password でサインインする画面です。Demo credentials are provided separately.

![Login](docs/screenshots/login.png)

### Dashboard

対応状況の概要です。件数、最近の問い合わせ、カテゴリ別内訳を確認できます。

![Dashboard](docs/screenshots/dashboard.png)

### Inquiry List

問い合わせ一覧です。顧客・件名・ステータス・優先度を確認し、検索と絞り込みができます。

![Inquiry List](docs/screenshots/inquiries.png)

### Inquiry Detail

問い合わせ詳細です。顧客情報、本文、分類、ステータス更新を一つの画面で扱います。

![Inquiry Detail](docs/screenshots/inquiry-detail.png)

### AI Assistant

実 OpenAI API による分析成功後の画面です。要約、カテゴリ、優先度、返信案を担当者が確認します。

![AI Assistant](docs/screenshots/ai-assistant.png)

## Demo

- Production Demo: [https://ai-inquiry-manager.vercel.app/](https://ai-inquiry-manager.vercel.app/)
- Demo credentials are provided separately.
- パスワードはリポジトリ、`.env`、README に書きません。

## Features

実装済みのみ記載しています。

- Email / Password 認証（Supabase Auth）
- 保護ルート（`proxy.ts` + Server `requireUser()`）
- 問い合わせ一覧 / 詳細
- ステータス更新（Server Action + Zod）
- ダッシュボード指標（全件、未対応、対応中、完了、高・緊急）
- 検索 / ステータス / 優先度フィルタ（Client-side）
- AI要約、カテゴリ分類、優先度分類、返信案
- OpenAI Structured Output + アプリ側 Zod 検証
- AI実行履歴（`ai_analysis_runs`）
- PostgreSQL Row Level Security
- 安全なエラー表示（内部詳細を UI に出さない）
- PC中心の管理画面 UI（Tablet で崩壊しない程度）

## AI Workflow

```text
Inquiry
  ↓
Server Action（inquiryId のみ受け取る）
  ↓
Input Validation / DBから本文を再取得
  ↓
OpenAI Structured Output（Server のみ）
  ↓
Application Zod Validation
  ↓
ai_analysis_runs に監査履歴
  ↓
PostgreSQL function で latest snapshot を同一トランザクション更新
  ↓
Human Review（確認 / 編集 / コピー）
```

- AI出力を検証前に Database の最新スナップショットへ書きません。
- 返信案の自動送信機能はありません。
- 問い合わせ本文は untrusted content として扱います。
- Production 環境で実 OpenAI API 呼び出しと Structured Output の正常動作を確認済みです。

## Architecture

```text
Browser
  ↓
Next.js App Router（proxy.ts でセッション更新）
  ↓
Server Components / Server Actions
  ↓
Service Layer
  ├─ Supabase（publishable key + RLS）
  └─ OpenAI（server-only）
```

Page から Supabase / OpenAI を直接呼びません。通常の問い合わせ CRUD に Service Role は使いません。

## Tech Stack

| 層 | 採用 |
| --- | --- |
| UI | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Auth / DB | Supabase Auth, PostgreSQL, Row Level Security |
| Validation | Zod 3 |
| AI | OpenAI Node SDK, Structured Outputs, `gpt-4o-mini`（既定） |

## Security

実装している範囲です。「完全に安全」とは書いていません。

- Supabase Auth の `getUser()` によるセッション確認
- 保護ルートは proxy と Server Component の両方
- RLS。`anon` には inquiries を GRANT していない
- OpenAI は Server からのみ。API Key は `NEXT_PUBLIC_` 禁止
- Zod で Status 更新と AI 入出力を検証
- 通常 CRUD に Service Role を使わない
- 問い合わせ本文を Prompt Injection 対策付きの untrusted 領域として渡す
- 顧客への自動返信なし

## Database

| テーブル | 役割 |
| --- | --- |
| `profiles` | 認証ユーザーの拡張 |
| `inquiry_categories` | カテゴリマスタ |
| `inquiries` | 問い合わせ本体と AI の latest snapshot |
| `ai_analysis_runs` | AI 実行履歴。再分析しても過去行は残す |

Schema: `supabase/migrations/`。Seed: `supabase/seed.sql`（架空データ、`.example` メール）。

## Testing

ローカル検証結果:

```text
typecheck: PASS
lint: PASS
tests: 25 PASS
build: PASS
```

代表的なテスト:

- Domain validation（不正な Status）
- AI schema（正当な出力、不正カテゴリ、不正優先度、malformed JSON）
- 空入力 / 文字数超過（モデル未呼び出し）
- Prompt injection 風入力の wrapping
- Server Action の UUID 検証

自動テストは OpenAI を mock し、実 API を呼びません。実 API の確認は Production 環境で別途実施しています。

## Getting Started

必要環境: Node.js 20 以上、npm。

```bash
cp .env.example .env.local
npm install
npm.cmd run dev
```

`.env.local` に Supabase URL と publishable key を入れます。OpenAI Key は AI 実行時のみ必要です。

```bash
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
```

Supabase SQL Editor で migration を順に実行し、続けて `supabase/seed.sql` を投入します。Demo User は Dashboard で作成します。

## Environment Variables

| 変数 | 必須 | 公開範囲 | 用途 |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | 本番・ローカル | ブラウザ可 | Supabase URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | 本番・ローカル | ブラウザ可 | RLS 前提の publishable key |
| `OPENAI_API_KEY` | AI実行時 | サーバのみ | OpenAI。未設定時は安全なエラーを表示 |
| `OPENAI_MODEL` | 任意 | サーバのみ | 未設定時は `gpt-4o-mini` |
| `NEXT_PUBLIC_APP_URL` | 任意 | ブラウザ可 | 現在のランタイムでは未使用 |
| `SUPABASE_SERVICE_ROLE_KEY` | 未使用 | サーバのみ | CRUD に使わない |

実値は README に書きません。

## Demo Flow

1. [Production Demo](https://ai-inquiry-manager.vercel.app/) で概要を確認する
2. `/login` から別途共有された Demo User で入る
3. ダッシュボードで件数を見る
4. 一覧から 1 件を開き、ステータスを更新する
5. AI分析を実行し、要約・分類・返信案を確認する

## Project Structure

```text
src/app/            ルートとページ
src/components/     共通 UI / レイアウト
src/features/       画面固有 UI
src/services/       認証・問い合わせ・AI・永続化
src/lib/            検証、DB client、AI provider
src/proxy.ts        認証プロキシ
supabase/           migrations と seed
docs/screenshots/   README 用スクリーンショット
```

## Design Decisions

- 管理画面は PC 中心。派手な Gradient や自動返信は採用しない
- AI は Structured Output と Zod の二段検証
- 公開デモの画面上表示名は `Demo Operator`。認証メールは UI に出さない
- MVP として単一テナント。組織分割は後続

## Current Limitations

意図的な MVP の範囲です。

- 一覧の絞り込みは Client-side
- 単一テナント MVP
- スマートフォン向けの最適化は未実施

## Roadmap

| Phase | 状態 |
| --- | --- |
| 0–1.5 認証・CRUD・実Supabase検証 | 完了 |
| 2 AI分析 | 完了。Production で実 OpenAI API と Structured Output を確認済み |
| 3 UI/UX | 完了 |
| 4 GitHub / Vercel 公開 | 完了 |
| スクリーンショット掲載 | 完了 |

## License

ライセンスは未設定です。公開時に MIT などを付ける場合は別途判断してください。
