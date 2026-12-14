# ブログ スターター（Astro + Cloudflare Workers）

構成: .comドメイン（Cloudflare Registrar）+ Astro（Markdownで記事）+ Cloudflare Workers静的配信（無料）。
合計コストはドメイン代のみ年$10前後。

## 公開までの手順

1. GitHubにリポジトリを作成（例: `my-blog`、Public/Privateどちらでも可）
2. MuseのSSH公開鍵を GitHub Settings → SSH and GPG keys に登録
   → Museがこの一式をpushできるようになる
3. Cloudflareアカウントを作成し、Workers → GitHubリポジトリを接続
   - ビルドコマンド: `npm run build` / デプロイ: `npx wrangler deploy`
   - pushするたび自動で公開される
4. まず `*.workers.dev` のURLで表示確認
5. Cloudflare Registrarで `.com` ドメインを取得し、Workersのカスタムドメインに紐付け
6. `astro.config.mjs` の `site` を実際のドメインに書き換えてpush

## 記事の書き方

`src/content/blog/` にMarkdownファイルを追加するだけ。

```markdown
---
title: "記事タイトル"
pubDate: 2026-12-14
---

本文をここに。
```

下書きは frontmatter に `draft: true` を付けると公開されない。

## 後で認証・IP制限に挑戦するとき

ブログのコードはそのままで、Cloudflare側の設定だけで足せる。

- 認証: Cloudflare Access（Zero Trust、無料枠50ユーザーまで）。
  管理用パスや下書き確認ページだけをGoogleアカウント／メールワンタイムコードで守れる
- IP制限: AccessのポリシーやWAFルールで特定IP以外を弾ける
- 動的機能: 同じWorkerにAPIを足したり、D1（DB、無料枠あり）を後付けできる
