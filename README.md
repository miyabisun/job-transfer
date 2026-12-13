# job-transfer

HTML / CSS（`@page` print CSS）と標準 Node.js（ESM・外部 npm 依存ゼロ）で、就職・転職活動に使う応募書類の HTML および PDF を生成するテンプレート集です。

- **履歴書（厚生労働省履歴書様式例準拠）**: A4 縦 2 枚構成。性別は任意記載（空なら未記載）、通勤時間や扶養家族などの項目を強制しない柔軟な構成です。
- **内定承諾書**: A4 縦 1 枚で端正に収まるビジネス文書様式。時候の挨拶・入社予定日・同封書類・署名押印欄に対応します。

## サンプル PDF

`data-template/` のダミーデータから生成したサンプルです。

- [履歴書（examples/resume.pdf）](examples/resume.pdf)
- [内定承諾書（examples/decision-acceptance.pdf）](examples/decision-acceptance.pdf)

## 動作環境

- **Node.js 22 以上**（標準モジュールのみで動作するため `npm install` は不要です）
- **PDF 自動生成を使う場合**: `chrome-headless-shell`、`chromium`、または `google-chrome` のいずれか（`CHROME_PATH` 環境変数での明示指定にも対応）

## 使い方

### 1. データを準備する

`data-template/` を `data/` にコピーして自分の内容へ編集します（`data/` は `.gitignore` 対象です）。`data/` が存在しない場合は `data-template/` が使われます。

```bash
git clone https://github.com/miyabisun/job-transfer.git
cd job-transfer
cp -R data-template data
```

### 2. ローカルプレビューで確認する

```bash
npm run dev
# または npm start
```

`http://127.0.0.1:3000/` をブラウザで開くと、履歴書（`/resume`）と内定承諾書（`/decision-acceptance`）を確認できます。`data/` を編集してリロードすると即座に反映され、ブラウザの印刷（`Ctrl+P` / `Cmd+P`）からそのまま PDF 保存できます。

### 3. 静的 HTML を出力する

```bash
npm run build
```

`dist/` 配下に自己完結した静的 HTML（`index.html`、`resume.html`、`decision-acceptance.html`）が出力されます。

### 4. PDF を自動生成する

```bash
npm run pdf
```

Headless Chrome / Chromium を自動検出し、`dist/resume.pdf` と `dist/decision-acceptance.pdf` を生成します。

CLI オプションでデータディレクトリ・出力先・基準日を指定できます。

```bash
node bin/pdf.mjs --data data --out dist --date 2026-04-01
```

### 5. テストを実行する

```bash
npm test
```

## データファイル仕様（`data/`）

すべての入力値は HTML エスケープされたうえでテンプレートへ差し込まれます。

| ファイル | 用途 | 主なフィールド |
|---|---|---|
| `personal.json` | 個人情報（共通） | `name`, `name_kana`, `birthday` (`YYYY-MM-DD`), `sex`（任意・空欄可）, `zip_code`, `address`, `address_kana`, `phone`, `mail`, `contact`（任意・連絡先オブジェクト） |
| `photo.jpg` | 履歴書の証明写真（任意） | `.jpg` / `.jpeg` / `.png` / `.webp` に対応。未配置時は貼付枠を表示 |
| `histories.json` | 学歴・職歴 | `[{ name, histories: [{ year, month, detail }] }]` |
| `licenses.json` | 免許・資格 | `[{ year, month, name }]` |
| `requests.json` | 志望動機・自己PR・希望欄 | `reasons`（配列）, `PR`（配列）, `requests`（配列） |
| `target.json` | 内定承諾書の宛先・条件 | `name`, `charge`（任意）, `joining_date`（任意・`YYYY-MM-DD`）, `items`（任意・配列） |
| `seasonal_greetings.json` | 月別の時候の挨拶 | `"1"`〜`"12"` をキーとする文字列マップ |

## 構成

```text
bin/
  build.mjs          # 静的 HTML 生成 CLI
  serve.mjs          # ローカル HTTP プレビューサーバ
  pdf.mjs            # Headless Chrome による PDF 生成 CLI
src/
  format.mjs         # HTML エスケープ・日付整形・満年齢計算
  data.mjs           # JSON・画像データ読み込み
  browser.mjs        # Headless Chrome / Chromium 検出・PDF 出力
  build.mjs          # ビルド処理本体
  render-*.mjs       # 履歴書・内定承諾書・一覧ページの HTML 生成
  styles/*.css       # @page print CSS・画面プレビュー用スタイル
test/                # node:test による単体・統合テスト
data-template/       # サンプル用ダミーデータ
examples/            # 生成済みサンプル PDF
```

## 参考資料

- [新たな履歴書様式例の作成について（厚生労働省）](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyou/jakunen/rirekisho.html)
