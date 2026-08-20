# AI Inquiry Manager

企業向けの問い合わせ管理コンソールです。届いた問い合わせを一覧・詳細で扱い、担当者がステータスを更新できます。AIは **要約・カテゴリ・優先度・返信案を提案する判断支援** であり、顧客への自動送信は行いません。

学習用の簡易デモではなく、公開URL・GitHub・設計・テストまで企業の選考資料として提示することを目的としています。

## Project Overview

| 項目 | 内容 |
| --- | --- |
| 名称 | AI Inquiry Manager |
| 想定ユーザー | 企業の問い合わせ対応担当者 |
| 形態 | Webアプリケーション（PC中心、最低限レスポンシブ） |
| 現在の段階 | Phase 3 UI仕上げ済み / 実OpenAI成功確認は利用枠不足により未完了 |

## Purpose

問い合わせ対応では、内容の把握・優先順位付け・返信文面の作成に時間がかかります。このシステムは次を同時に満たすことを目的とします。

- 問い合わせの状態をチームで共有できる
- 未ログインの第三者は管理データに触れない
- AIの提案を使うが、モデル出力をそのまま信用しない
- APIキーや顧客データをクライアントへ不用意に出さない
- 担当者が確認・編集・コピーしてから返信する（Human-in-the-loop）

## Current Features

### Phase 1 / 1.5（実装済み）

オペレータにより実Supabase環境での検証が完了しています（Demo Login、Dashboard、一覧・詳細、Status 永続化、Logout、Protected Route）。

- Email / Password ログインとログアウト（Supabase Auth）
- 未ログイン時の管理画面遮断（`src/proxy.ts` + Server Component）
- ダッシュボード（件数、未対応、対応中、完了、高/緊急、最近5件、カテゴリ別）
- 問い合わせ一覧（Status / Priority Badge、詳細リンク、Empty State）
- 問い合わせ詳細（顧客情報、本文、分類、ステータス更新）
- ステータス更新（Server Action + Zod 検証 + revalidate）
- 架空のデモ問い合わせデータ（`supabase/seed.sql`）

### Phase 2（実装済み）

- 問い合わせ詳細からの AI 分析実行 / 再実行
- OpenAI Structured Output + アプリ側 Zod 検証
- 要約・カテゴリ・優先度・返信案の表示（`AI generated` ラベル）
- 返信案のクリップボードコピー（メール送信なし）
- `ai_analysis_runs` への実行履歴追加と `inquiries` の latest snapshot 更新

### Phase 3（実装済み）

- 公開トップ、ログイン、ダッシュボード、一覧、詳細、設定の UI 統一
- 検索 / ステータス / 優先度の軽量な絞り込み（Client-side）
- Loading Skeleton、Empty State、Error UI の整理

### 未実装（予定）

完成済みとして扱わないでください。

- 公開デプロイ
- スクリーンショット画像の README 掲載
- 高度な検索、ページネーション
- ユーザー管理、招待、マルチテナント
- 返信の自動送信、メール連携

初期カテゴリ: `SALES` / `SUPPORT` / `BILLING` / `PARTNERSHIP` / `OTHER`  
優先度: `LOW` / `MEDIUM` / `HIGH` / `URGENT`  
ステータス: `NEW` / `IN_PROGRESS` / `COMPLETED`

## AI Features

実装済みです。AIが顧客へ直接返信することはありません。

| 機能 | 状態 |
| --- | --- |
| 日本語要約 | 実装済み |
| カテゴリ推定（許可リストのみ） | 実装済み |
| 優先度推定（許可リストのみ） | 実装済み |
| 日本語返信案 | 実装済み |
| 返信案コピー | 実装済み |
| 再分析（履歴は追記、削除しない） | 実装済み |
| 顧客への自動送信 | **実装しない** |

## AI Architecture

```text
Inquiry Detail
  「AI分析を実行」
        |
        v
Server Action（inquiryId のみ受け取る）
  問い合わせを DB から再取得（本文をクライアントから信頼しない）
        |
        v
analyzeInquiry service
  Input validation → Prompt → OpenAI Structured Output → Zod
        |
        v
PostgreSQL function apply_ai_analysis_success
  ai_analysis_runs を SUCCEEDED に更新
  inquiries の category / priority / summary / reply を同一トランザクションで更新
        |
        v
revalidate → 詳細画面へ表示
```

- OpenAI 呼び出しは Server のみ（`src/lib/ai/openai-provider.ts`）
- Client Component は Server Action を呼ぶだけで、API Key もモデルクライアントも持たない
- テストは model を mock し、実 API を呼ばない

## Model

既定モデルは `src/lib/ai/limits.ts` の `defaultModel`（`gpt-4o-mini`）です。コード各所へモデル名を散在させていません。上書きする場合はサーバ専用の `OPENAI_MODEL` を使います。

選定理由:

- Chat Completions の Structured Outputs（`json_schema`）に対応
- 問い合わせ分類・短文の日本語下書きに十分な品質
- ポートフォリオ用途として API コストが現実的
- 現在の OpenAI API で利用可能な標準モデル

## Structured Output

「JSONで返してください」という Prompt だけには依存しません。

1. OpenAI `chat.completions.parse` + `zodResponseFormat`
2. アプリ側で既存の `createAIAnalysisSchema()` を再検証

検証前の出力は Database の latest snapshot に書きません。

## Human-in-the-loop

- UI に `AI generated` を表示する
- 返信案は確認・編集・コピーの対象
- 送信ボタン、メール API、自動返信ジョブは無い

## Data sent to AI

送信するのは分析に必要な範囲だけです。

| 送る | 送らない |
| --- | --- |
| 件名（subject） | 顧客氏名 |
| 本文（body） | 顧客メールアドレス |
| 会社名（ある場合） | API Key、社内シークレット、担当者アカウント |

本文は untrusted content として delimiters で囲みます。最大 4,000 文字です。

## Failure handling

内部コードで原因を区別します。UI には安全なメッセージだけを出します。

| 内部コード | 意味 |
| --- | --- |
| `CONFIGURATION_ERROR` | API Key 未設定など |
| `INVALID_INPUT` | 空、または入力上限超過 |
| `TIMEOUT` | モデル応答タイムアウト |
| `RATE_LIMIT` | レート制限 |
| `INVALID_JSON` | Structured Output 欠落 |
| `VALIDATION_FAILED` | Zod 検証失敗（未知カテゴリ等） |
| `MODEL_ERROR` | その他のモデルエラー |
| `DATABASE_ERROR` | 保存失敗 |
| `IN_PROGRESS` | 同一問い合わせの分析が進行中 |

ユーザー向けの既定文: 「AI分析に失敗しました。時間をおいて再度お試しください。」  
API Key、Stack Trace、OpenAI 生レスポンスは UI に出しません。

## Cost control

- 既定モデル `gpt-4o-mini`
- 入力: subject 200 / body 4,000 / company 200 文字
- 出力: `max_tokens` 700、タイムアウト 25 秒、OpenAI SDK `maxRetries: 0`
- 実行中ボタン disabled、直近 PENDING run がある場合はサーバ側で拒否

## Tech Stack

| 層 | 採用 | 理由 |
| --- | --- | --- |
| UI | Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 | サーバ側で秘密情報を扱える |
| DB / Auth | PostgreSQL + Supabase | Auth と RLS を同じ基盤で扱う |
| Validation | Zod 3 | 入力と DB 行を実行時に検証する |
| Supabase client | `@supabase/ssr` + `@supabase/supabase-js` | Cookie セッションを Server / Browser で正しく扱う |
| AI | OpenAI Node SDK（サーバのみ） | Structured Output。キーはサーバのみ |

## Architecture

```text
Browser
  Login form / Status form / AI analysis form / Sidebar
        |
        v
Next.js proxy.ts
  getUser() でセッション更新。未ログインなら /login へ
        |
        v
Server Components / Server Actions
  requireUser() → services → repository / OpenAI
        |
        v
Supabase (publishable key + RLS)
  inquiries / inquiry_categories / profiles / ai_analysis_runs
```

設計上の境界:

- **Domain** (`src/types`, `src/lib/validations`) — 状態・カテゴリ・優先度の契約
- **Application** (`src/services`) — 画面に依存しないユースケース
- **UI** (`src/app`, `src/components`, `src/features`) — ルーティングと表示
- **DB access** (`src/lib/db`, `src/services/inquiries`) — Page から Supabase を直接呼ばない
- **AI** (`src/lib/ai`, `src/services/ai`) — モデル呼び出しと永続化を分離
- **Service Role は通常CRUDに使わない** — 認証ユーザー + RLS のみ

## Authentication

- 方式: Supabase Auth の Email + Password
- 新規登録画面は用意していません。Demo User は Supabase Dashboard で事前作成します
- セッション確認は `getSession()` ではなく `getUser()` を使います
- 保護対象: `/dashboard`, `/inquiries`, `/inquiries/*`, `/settings`
- ログイン済みユーザーが `/login` に来た場合は `/dashboard` へ戻します
- `next` クエリは内部パスだけ許可し、オープンリダイレクトを防ぎます

## Database

| テーブル | 役割 |
| --- | --- |
| `profiles` | `auth.users` の拡張 |
| `inquiry_categories` | カテゴリマスタ |
| `inquiries` | 問い合わせ本体。AI の latest snapshot を保持 |
| `ai_analysis_runs` | AI 実行履歴。再分析しても過去行は残す |

Schema:

- `supabase/migrations/20260820120000_init.sql` — 初期スキーマ
- `supabase/migrations/20260820220000_ai_analysis_apply.sql` — run の UPDATE と成功時の原子的反映

既存 migration は直接変更していません。

## RLS

`anon` には GRANT していません。RLS は全テーブルで有効です。

| テーブル | authenticated | anon |
| --- | --- | --- |
| `inquiries` | SELECT / INSERT / UPDATE。DELETE ポリシーなし | 不可 |
| `inquiry_categories` | SELECT のみ | 不可 |
| `profiles` | SELECT、自分の行の UPDATE | 不可 |
| `ai_analysis_runs` | SELECT / INSERT / UPDATE。DELETE なし | 不可 |

成功時の snapshot 更新は `apply_ai_analysis_success`（`security invoker`）で run と inquiry を同一トランザクションにします。アプリケーションの問い合わせ CRUD は publishable key を使い、Service Role では迂回しません。

## Directory Structure

```text
src/
  app/                     ページ。データ取得は services 経由
  components/              画面横断 UI
  features/                画面固有の表示とフォーム
  lib/
    db/                    Supabase server / browser client
    auth/                  保護ルートとリダイレクト安全化
    validations/           Zod
    ai/                    prompt / parse / OpenAI provider
  proxy.ts                 Next.js 16 の認証プロキシ
  services/
    auth/                  login / logout / session
    inquiries/             repository 実装
    dashboard/             集計
    ai/                    分析パイプラインと永続化
supabase/
  migrations/              スキーマと RLS
  seed.sql                 架空のデモデータ
```

## Routing

| Path | 公開 | 実装状況 |
| --- | --- | --- |
| `/` | 公開 | プロダクト概要 |
| `/login` | 公開 | ログイン |
| `/dashboard` | 要ログイン | 実装済み |
| `/inquiries` | 要ログイン | 実装済み |
| `/inquiries/[id]` | 要ログイン | 実装済み。AI 分析 UI を含む |
| `/settings` | 要ログイン | ログイン中アカウントとカテゴリ確認 |

## Verification

ステータスを混同しないでください。

| 区分 | 意味 |
| --- | --- |
| 設計済み | SQL / 型 / ルートとして定義されている |
| 実装済み | アプリコードが存在する |
| Verified | 実環境で動作を確認した |

| 項目 | 状態 |
| --- | --- |
| 認証・一覧・詳細・ステータス更新 | 実装済み / 実Supabaseはオペレータ検証済み |
| AI 分析コード・Zod・履歴保存 | 実装済み |
| 実 OpenAI API での分析 | **未完了**。開発アカウントの API 利用枠不足（429 `insufficient_quota`） |
| 公開デプロイ | **未実装** |
| UI / UX 仕上げ | 実装済み |

実環境で AI 分析を確認するには:

1. `.env.local` に Supabase URL / publishable key と **サーバ専用** `OPENAI_API_KEY` を入れる
2. SQL Editor で `20260820120000_init.sql` のあと `20260820220000_ai_analysis_apply.sql` を実行する
3. 必要なら `supabase/seed.sql` を実行する
4. Demo User でログインし、問い合わせ詳細から「AI分析を実行」する

パスワードと API Key は README にもリポジトリにも書きません。

## Getting Started

必要環境: Node.js 20 以上、npm。

```bash
cp .env.example .env.local
npm install
npm run dev
```

[http://localhost:3000](http://localhost:3000) を開き、`/login` からデモアカウントで入ります。

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

## Supabase Setup

1. Supabase プロジェクトを作成する
2. Project Settings > API から URL と **publishable key** を `.env.local` へ入れる
3. SQL Editor で `supabase/migrations/20260820120000_init.sql` を実行する
4. 続けて `supabase/migrations/20260820220000_ai_analysis_apply.sql` を実行する
5. 続けて `supabase/seed.sql` を実行する
6. Authentication > Users から Demo User を作成する（Email confirm 済み）
7. Authentication の設定で、メール確認が不要な場合は Confirm email をオフにする

Service Role Key はアプリの問い合わせ操作には使いません。SQL Editor での migration / seed 実行はダッシュボード上の管理者権限です。

## Demo Data

`supabase/seed.sql` は架空の氏名・会社・`.example` メールのみを使います。実在の人物・企業は含みません。

カテゴリ（SALES / SUPPORT / BILLING / PARTNERSHIP / OTHER）と優先度（LOW / MEDIUM / HIGH / URGENT）が分かる件数を入れています。

Demo User のパスワードはリポジトリに書きません。

## Environment Variables

| 変数 | Phase | 公開範囲 | 用途 |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | 任意 | ブラウザ可 | アプリURL |
| `NEXT_PUBLIC_SUPABASE_URL` | 必須 | ブラウザ可 | Supabase URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | 必須 | ブラウザ可 | RLS 前提の publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | 未使用 | サーバのみ | CRUD に使わない |
| `OPENAI_API_KEY` | Phase 2 実行に必須 | サーバのみ | OpenAI。`NEXT_PUBLIC_` 禁止 |
| `OPENAI_MODEL` | 任意 | サーバのみ | 未設定時は `gpt-4o-mini` |

`.env.local` は Git 管理しません。API Key を README・クライアント bundle・API レスポンス・console log に出さないでください。

## Security

- API キーをソースコードへ書いていない
- OpenAI は Server からのみ呼び出す
- 問い合わせ本文は untrusted として扱い、System Instruction の上書きを前提にしない
- 通常CRUDは Service Role を使わない
- Anonymous は inquiries を読めない
- 保護ルートは proxy と `requireUser()` の両方で見る
- ステータス更新と AI 実行は Server Action + Zod
- URL の ID は UUID として検証し、不正なら 404
- AI 失敗時に内部エラー詳細を UI へ出さない
- `ai_analysis_runs` に API Key を保存しない

## UX Design Principles

- B2B SaaS / Professional / Minimal / Calm
- 白・グレーを基調とし、ステータスと優先度など意味のある箇所だけ色を使う
- 画面間で Header 高さ、余白、カード、ボタン階層を揃える
- AI は判断支援として明示し、自動送信しない
- 事実でない「本番運用済み」「AI精度」などの表現は置かない

## Demo Flow

1. `/` でプロダクト概要を確認する
2. `/login` から Demo User で入る
3. ダッシュボードで件数と最近の問い合わせを見る
4. 一覧から 1 件を開き、ステータスを更新する
5. AI分析を実行する（利用枠がある場合）。失敗時は安全なエラー文が表示される

## Screenshots

画像は後から追加します。撮影対象:

1. Public Top (`/`)
2. Login (`/login`)
3. Dashboard (`/dashboard`)
4. Inquiry List (`/inquiries`)
5. Inquiry Detail (`/inquiries/[id]`)
6. AI Section（詳細画面内）

個人メール、Secret、開発用エラー、未完成プレースホルダが映らない状態を前提にしています。

## Portfolio Notes

選考資料として次がコードと画面から読み取れることを意図しています。

- Authentication（Email/Password、保護ルート）
- Database と RLS
- Domain Modeling（Status / Category / Priority）
- Validation（Zod、Server Action）
- AI Integration（Structured Output、Human-in-the-loop）
- Error Handling と Auditability（`ai_analysis_runs`）

UI に技術説明を大量表示せず、詳細は README に置いています。

## Current Limitations

- OpenAI API Runtime success verification is pending because the development account currently has insufficient API quota.
- 公開デプロイは未実施です。
- 一覧の絞り込みは Client-side です。ページネーションはありません。
- マルチテナントとユーザー招待はありません。
- AI は返信を自動送信しません。

## Development Roadmap

| Phase | 状態 | 内容 |
| --- | --- | --- |
| 0 | 完了 | 要件、型、スキーマ、AI入出力契約、初期構成 |
| 1 | 完了 | 認証、RLS SQL、一覧、詳細、ステータス更新、ダッシュボード |
| 1.5 | 完了 | 実Supabase接続、Login/RLS/データ更新の実証（オペレータ検証） |
| 2 | 実装済み | OpenAI 接続、Structured Output、分析 UI。実API成功確認は利用枠不足で未完了 |
| 3 | 実装済み | UI/UX 仕上げ、ポートフォリオ品質化 |
| 4 | 未着手 | 公開デプロイ、スクリーンショット掲載 |

## License

Private portfolio project. 再配布前提のライセンスは未設定です。
