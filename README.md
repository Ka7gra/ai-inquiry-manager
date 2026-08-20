# AI Inquiry Manager

企業の問い合わせ対応担当者向けの **B2B SaaS ポートフォリオ**です。届いた問い合わせを一覧・詳細で管理し、AIが要約・分類・優先度判定・返信案作成を支援します。

AIは判断支援であり、顧客への自動送信は行いません。担当者が確認・編集・コピーしてから使います。

見どころ: Next.js App Router、Supabase Auth / RLS、Zod による入出力検証、OpenAI Structured Output、Human-in-the-loop。

## Screenshots

撮影後、`docs/screenshots/` に次のファイル名で配置します。画像がリポジトリに存在するまで README からはリンクしません。

- `public-top.png`
- `login.png`
- `dashboard.png`
- `inquiries.png`
- `inquiry-detail.png`
- `ai-assistant.png`

## Demo

- 公開URLと GitHub を企業担当者へ渡す想定です。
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
- OpenAI は Server からのみ。API Key は `NEXT_PUBLIC_` 禁止、`.env.local` のみ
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

テストは OpenAI を mock し、実 API を呼びません。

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
| `OPENAI_API_KEY` | AI実行時 | サーバのみ | OpenAI。未設定や quota 不足時は安全なエラーを表示 |
| `OPENAI_MODEL` | 任意 | サーバのみ | 未設定時は `gpt-4o-mini` |
| `NEXT_PUBLIC_APP_URL` | 任意 | ブラウザ可 | 現在のランタイムでは未使用 |
| `SUPABASE_SERVICE_ROLE_KEY` | 未使用 | サーバのみ | CRUD に使わない |

実値は README に書きません。

## Demo Flow

1. `/` で概要を確認する
2. `/login` から別途共有された Demo User で入る
3. ダッシュボードで件数を見る
4. 一覧から 1 件を開き、ステータスを更新する
5. AI分析を実行する（利用枠がある場合）

## Project Structure

```text
src/app/            ルートとページ
src/components/     共通 UI / レイアウト
src/features/       画面固有 UI
src/services/       認証・問い合わせ・AI・永続化
src/lib/            検証、DB client、AI provider
src/proxy.ts        認証プロキシ
supabase/           migrations と seed
docs/screenshots/   README 用画像（撮影後）
```

## Design Decisions

- 管理画面は PC 中心。派手な Gradient や自動返信は採用しない
- AI は Structured Output と Zod の二段検証
- 公開デモの画面上表示名は `Demo Operator`。認証メールは UI に出さない
- MVP として単一テナント。組織分割は後続

## Current Limitations

意図的な MVP の範囲です。

- OpenAI API runtime success verification is pending due to insufficient development API quota
- 一覧の絞り込みは Client-side
- 単一テナント MVP
- スマートフォン向けの最適化は未実施
- 公開デプロイ先 URL は、Vercel 設定後に追記する

## Roadmap

| Phase | 状態 |
| --- | --- |
| 0–1.5 認証・CRUD・実Supabase検証 | 完了 |
| 2 AI分析 | 実装済み。実API成功確認は quota 待ち |
| 3 UI/UX | 完了 |
| 4 GitHub / Vercel 公開準備 | 本ドキュメント |
| 公開デプロイとスクリーンショット掲載 | ユーザー操作 |

## License

ライセンスは未設定です。公開時に MIT などを付ける場合は別途判断してください。
