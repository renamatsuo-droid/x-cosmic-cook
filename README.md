# X風 (x-cosmic-cook)

シンプルな X(旧Twitter)風サイト。Vite + React + TypeScript + Supabase。

## できること
- メール+パスワードでサインアップ / ログイン
- 280字以内の投稿 (つぶやき)
- 全員のタイムライン (リアルタイム反映)
- 自分の投稿のみ削除可能

## セットアップ

### 1. Supabase 側の準備
1. Supabase Dashboard → 対象プロジェクト → **SQL Editor** を開く
2. `supabase/schema.sql` の中身を貼り付けて Run
3. **Authentication → Providers → Email** で **"Confirm email"** を **OFF** にする (簡単ログインのため)

### 2. ローカル開発
```bash
npm install
cp .env.example .env
# .env を開いて自分の Supabase URL と anon key を記入
npm run dev
```
→ http://localhost:5173 を開く

> **重要**: `.env` は `.gitignore` に入れているので絶対にコミットされません。コミット前に `git status` で確認してください。

### 3. GitHub にデプロイ (GitHub Pages)
1. リポジトリを Public で push
   ```bash
   git init && git add . && git commit -m "initial commit"
   gh repo create x-cosmic-cook --public --source=. --push
   ```
2. **Secrets を登録** (環境変数は GitHub にのみ存在):
   ```bash
   gh secret set VITE_SUPABASE_URL
   gh secret set VITE_SUPABASE_ANON_KEY
   ```
3. **GitHub Pages を有効化**: リポジトリの Settings → Pages → Source を **GitHub Actions** に切替
4. main ブランチに push すると自動デプロイ
5. 公開 URL: `https://<USERNAME>.github.io/x-cosmic-cook/`

## セキュリティについて
- Supabase の **anon key** はブラウザに公開される設計。データ保護は **Row Level Security (RLS) ポリシー** で行う (`supabase/schema.sql` 参照)
- `.env` ファイルは絶対にコミットしないこと
- ソースコード内に URL / key をハードコードしないこと

## 構成
```
src/
├── lib/supabase.ts        # Supabase クライアント
├── components/
│   ├── AuthForm.tsx       # ログイン / 新規登録
│   ├── PostForm.tsx       # 投稿
│   └── Timeline.tsx       # タイムライン
└── App.tsx                # セッション分岐ルート
supabase/schema.sql        # DBスキーマ + RLS
.github/workflows/deploy.yml  # Pages デプロイ
```
