-- Fictional demo inquiries for portfolio review.
-- No real personal data. Safe to load in a development Supabase project.
-- Run after 20260820120000_init.sql.
-- Emails use the reserved .example TLD.

insert into public.inquiries (
  customer_name,
  customer_email,
  company_name,
  subject,
  body,
  status,
  category_id,
  priority,
  created_at
)
values
  (
    '佐藤 美咲',
    'misaki.sato@northblue.example',
    '株式会社ノースブルー',
    '料金プランの見積依頼',
    'お世話になっております。現在30名規模で問い合わせ管理を検討しています。年額契約の見積と、導入までの標準スケジュールを共有いただけますでしょうか。',
    'NEW',
    (select id from public.inquiry_categories where code = 'SALES'),
    'MEDIUM',
    now() - interval '2 hours'
  ),
  (
    '高橋 蓮',
    'ren.takahashi@kawashiro.example',
    '川城製作所',
    'ログインできない',
    '今朝から管理画面に入れません。パスワード再設定メールも届いていません。業務が止まっているため、優先して確認をお願いします。',
    'NEW',
    (select id from public.inquiry_categories where code = 'SUPPORT'),
    'URGENT',
    now() - interval '5 hours'
  ),
  (
    '伊藤 結衣',
    'yui.ito@harborbooks.example',
    'ハーバーブックス株式会社',
    '請求書の再発行',
    '7月分の請求書PDFが開かない状態です。宛名は経理部宛てで再発行をお願いできますか。支払期限が今週末のため急いでいます。',
    'IN_PROGRESS',
    (select id from public.inquiry_categories where code = 'BILLING'),
    'HIGH',
    now() - interval '1 day'
  ),
  (
    '山本 大輝',
    'daiki.yamamoto@midori-lab.example',
    'ミドリ研究所',
    '公開資料のダウンロードについて',
    '製品紹介資料を社内説明会で使いたいです。二次利用の可否と、最新版の共有方法を教えてください。',
    'NEW',
    (select id from public.inquiry_categories where code = 'OTHER'),
    'LOW',
    now() - interval '2 days'
  ),
  (
    '中村 彩',
    'aya.nakamura@aozora-agency.example',
    'あおぞらエージェンシー',
    '代理店契約について',
    '地方の中小企業向けに販売代理店として扱いたいと考えています。条件と審査の流れを案内してください。',
    'NEW',
    (select id from public.inquiry_categories where code = 'PARTNERSHIP'),
    'MEDIUM',
    now() - interval '3 days'
  ),
  (
    '小林 隼人',
    'hayato.kobayashi@shirouma.example',
    '白馬ロジスティクス',
    '導入後のサポート範囲',
    'オンボーディング後に、管理者向け勉強会を依頼できますか。オンライン1時間を想定しています。',
    'COMPLETED',
    (select id from public.inquiry_categories where code = 'SUPPORT'),
    'LOW',
    now() - interval '6 days'
  ),
  (
    '藤田 海里',
    'kairi.fujita@kiso-foods.example',
    '木曽フーズ株式会社',
    '有料プランへの切り替え',
    '無料トライアル後に有料プランへ移行したいです。請求開始日と、ユーザー追加の単価を確認させてください。',
    'IN_PROGRESS',
    (select id from public.inquiry_categories where code = 'SALES'),
    'HIGH',
    now() - interval '8 hours'
  ),
  (
    '岡本 千尋',
    'chihiro.okamoto@nanaumi.example',
    '七海デザイン合同会社',
    'カード決済の失敗',
    '契約更新の決済が失敗した通知が届きました。再決済の手順と、サービス停止の有無を至急知りたいです。',
    'NEW',
    (select id from public.inquiry_categories where code = 'BILLING'),
    'URGENT',
    now() - interval '40 minutes'
  );
