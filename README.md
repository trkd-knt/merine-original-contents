# Marine

`track` 向けコンテンツを作成・確認するためのアプリケーションです。

## 前提

- Docker がインストール済みであること

## セットアップ手順

### 1. Marine をクローン

```bash
git clone https://github.com/givery-technology/marine.git
cd marine
```

### 2. 問題リポジトリを `contents/original` 配下へ配置

```bash
# 例: 任意の問題リポジトリを取得
git clone <your-content-repo-url> /tmp/my-content

# Marine 配下へ配置
mkdir -p ./contents/original
cp -R /tmp/my-content ./contents/original/
```

`contents/original` 配下で、`book.yml` または `track.yml` を含むディレクトリが Marine に表示されます（再帰的に探索）。

### 3. Marine を起動

```bash
docker compose up -d
```

起動後、次のURLへアクセスしてください。

- `http://localhost:39000`

### 4. Marine を停止

```bash
docker compose down
```

## 補足

- コンテンツ作成関連ドキュメント: `./docs`
- サンプルコンテンツ: `./contents`
- トラブルシュート: https://github.com/givery-technology/marine/wiki/Troubleshooting

## ライセンス

Givery, inc. All Rights Reserved.

