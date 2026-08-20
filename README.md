# AI Inquiry Manager

企業向けの問い合わせ管理コンソールです。届いた問い合わせを一覧・詳細で扱い、担当者がステータスを更新できます。AIによる要約・分類・返信案は **担当者が検証したうえで使う** 前提で設計していますが、モデル接続はまだ行っていません。

学習用の簡易デモではなく、公開URL・GitHub・設計・テストまで企業の選考資料として提示することを目的としています。

## Project Overview

| 項目 | 内容 |
| --- | --- |
| 名称 | AI Inquiry Manager |
| 想定ユーザー | 企業の問い合わせ対応担当者 |
| 形態 | Webアプリケーション（PC中心、最低限レスポンシブ） |
| 現在の段階 | Phase 1 実装済み / Phase 1.5 実環境検証は未完了 |

## Purpose

問い合わせ対応では、内容の把握・優先順位付け・返信文面の作成に時間がかかります。このシステムは次を同時に満たすことを目的とします。

- 問い合わせの状態をチームで共有できる
- 未ログインの第三者は管理データに触れない
- AIの提案を使うが、モデル出力をそのまま信用しない（Phase 2）
- APIキーや顧客データをクライアントへ不用意に出さない

## Current Features

Phase 1 で **実装済み** です。下の「Verification」を見てください。実Supabaseでの動作確認は未完了です。

- Email / Password ログインとログアウト（Supabase Auth）
- 未ログイン時の管理画面遮断（`src/proxy.ts` + Server Component）
- ダッシュボード（件数、未対応、対応中、完了、高/緊急、最近5件、カテゴリ別）
- 問い合わせ一覧（Status / Priority Badge、詳細リンク、Empty State）
- 問い合わせ詳細（顧客情報、本文、分類、ステータス更新）
- ステータス更新（Server Action + Zod 検証 + revalidate）
- 架空のデモ問い合わせデータ（`supabase/seed.sql`）

## Planned Features

未実装です。完成済みとして扱わないでください。

- OpenAI API 接続
- 問い合わせの自動要約 / カテゴリ / 優先度 / 返信案生成
- 高度な検索、ページネーション
- ユーザー管理、招待、マルチテナント
- 公開デプロイ

初期カテゴリ: `SALES` / `SUPPORT` / `BILLING` / `PARTNERSHIP` / `OTHER`  
優先度: `LOW` / `MEDIUM` / `HIGH` / `URGENT`  
ステータス: `NEW` / `IN_PROGRESS` / `COMPLETED`

## Tech Stack

| 層 | 採用 | 理由 |
| --- | --- | --- |
| UI | Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 | サーバ側で秘密情報を扱える |
| DB / Auth | PostgreSQL + Supabase | Auth と RLS を同じ基盤で扱う |
| Validation | Zod 3 | 入力と DB 行を実行時に検証する |
| Supabase client | `@supabase/ssr` + `@supabase/supabase-js` | Cookie セッションを Server / Browser で正しく扱う |
| AI | OpenAI API（未接続） | Phase 2。キーはサーバのみ |

## Architecture

```text
Browser
  Login form / Status form / Sidebar など最小の Client Component
        |
        v
Next.js proxy.ts
  getUser() でセッション更新。未ログインなら /login へ
        |
        v
Server Components / Server Actions
  requireUser() → services → repository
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
| `inquiries` | 問い合わせ本体 |
| `ai_analysis_runs` | AI実行履歴（Phase 2 で使用） |

Schema は `supabase/migrations/20260820120000_init.sql` が正です。Phase 1 では既存 migration を書き換えず、seed のみ拡充しています。

## RLS

`anon` には GRANT していません。RLS は全テーブルで有効です。

| テーブル | authenticated | anon |
| --- | --- | --- |
| `inquiries` | SELECT / INSERT / UPDATE。DELETE ポリシーなし | 不可 |
| `inquiry_categories` | SELECT のみ | 不可 |
| `profiles` | SELECT、自分の行の UPDATE | 不可 |
| `ai_analysis_runs` | SELECT / INSERT。UPDATE/DELETE なし | 不可 |

アプリケーションの問い合わせ CRUD は publishable key を使い、Service Role では迂回しません。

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
    ai/                    AI parse（未接続）
  proxy.ts                 Next.js 16 の認証プロキシ
  services/
    auth/                  login / logout / session
    inquiries/             repository 実装
    dashboard/             集計
supabase/
  migrations/              スキーマと RLS
  seed.sql                 架空のデモデータ
```

## Routing

| Path | 公開 | 実装状況 |
| --- | --- | --- |
| `/` | 公開 | プロダクト概要 |
| `/login` | 公開 | ログイン |
| `/dashboard` | 要ログイン | 実装済み。実データ表示は未検証 |
| `/inquiries` | 要ログイン | 実装済み。実データ表示は未検証 |
| `/inquiries/[id]` | 要ログイン | 実装済み。実データ表示は未検証 |
| `/settings` | 要ログイン | ログイン中アカウントとカテゴリ確認 |

## Verification

ステータスを混同しないでください。

| 区分 | 意味 |
| --- | --- |
| 設計済み | SQL / 型 / ルートとして定義されている |
| 実装済み | アプリコードが存在する |
| Verified | 実Supabase環境で動作を確認した |

| 項目 | 状態 |
| --- | --- |
| 認証・一覧・詳細・ステータス更新のコード | 実装済み |
| RLS policy の SQL | 設計済み / 実装済み（migration） |
| `.env.local` の Supabase URL / publishable key | **未設定** |
| 実プロジェクトへの接続 | **未接続。実環境検証不可** |
| Migration 適用 | **未確認** |
| Seed 投入 | ファイルは実装済み。DB投入は **未確認** |
| Demo User | **未確認**（Dashboard での手動作成が必要） |
| Login / Logout / 実データ表示 / Status の DB 保存 / RLS 実測 | **未検証** |

ローカルで環境変数が無い状態では、保護ルート `/dashboard` `/inquiries` `/settings` は `/login` へ 307 redirect します。これは fail-closed の実装確認であり、Authenticated + RLS の実測ではありません。

実環境検証を完了するには:

1. `.env.example` を `.env.local` にコピーし、Supabase URL と publishable key を入れる
2. SQL Editor で migration と seed を実行する
3. Authentication > Users で Demo User を **Add user** し、Auto Confirm User をオンにする
4. Confirm email を使う場合は、ユーザーを Confirmed にするか、Auth 設定で Confirm email をオフにする
5. `npm run dev` のあと `/login` から入り、Dashboard → 一覧 → 詳細 → Status 変更 → Logout を確認する

パスワードは README にもリポジトリにも書きません。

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
4. 続けて `supabase/seed.sql` を実行する
5. Authentication > Users から Demo User を作成する（Email confirm 済み）
6. Authentication の設定で、メール確認が不要な場合は Confirm email をオフにする

Service Role Key はアプリの問い合わせ操作には使いません。SQL Editor での migration / seed 実行はダッシュボード上の管理者権限です。

## Demo Data

`supabase/seed.sql` は架空の氏名・会社・`.example` メールのみを使います。実在の人物・企業は含みません。

カテゴリ（SALES / SUPPORT / BILLING / PARTNERSHIP / OTHER）と優先度（LOW / MEDIUM / HIGH / URGENT）が分かる件数を入れています。

Demo User のパスワードはリポジトリに書きません。

## Environment Variables

| 変数 | Phase 1 | 公開範囲 | 用途 |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | 任意 | ブラウザ可 | アプリURL |
| `NEXT_PUBLIC_SUPABASE_URL` | 必須 | ブラウザ可 | Supabase URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | 必須 | ブラウザ可 | RLS 前提の publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | 未使用 | サーバのみ | CRUD に使わない |
| `OPENAI_API_KEY` | 未使用 | サーバのみ | Phase 2 |
| `OPENAI_MODEL` | 未使用 | サーバのみ | Phase 2 |

`.env.local` は Git 管理しません。

## Security

- API キーをソースコードへ書いていない
- 通常CRUDは Service Role を使わない
- Anonymous は inquiries を読めない（SQL上。実測は未完了）
- 保護ルートは proxy と `requireUser()` の両方で見る（コード実装済み。Authenticated セッションでの実測は未完了）
- ステータス更新は Server Action + Zod。クライアントの任意値をそのまま書かない
- URL の ID は UUID として検証し、不正なら 404
- AI モジュールは残しているが OpenAI は呼び出さない

## Development Roadmap

| Phase | 状態 | 内容 |
| --- | --- | --- |
| 0 | 完了 | 要件、型、スキーマ、AI入出力契約、初期構成 |
| 1 | 実装済み | 認証、RLS SQL、一覧、詳細、ステータス更新、ダッシュボード |
| 1.5 | 未完了 | 実Supabase接続、Login/RLS/データ更新の実証 |
| 2 | 未着手 | OpenAI 接続。Phase 1.5 完了後 |
| 3 | 未着手 | 公開デプロイ、スクリーンショット、README 仕上げ |

## License

Private portfolio project. 再配布前提のライセンスは未設定です。
