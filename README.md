# 京都教育大学附属高等学校 パンフレット連携型3Dキャンパスガイド

GitHub Pages でそのまま公開・運用できる、完全静的サイト構成の3Dキャンパスガイドです。

## ディレクトリ構成

- `index.html` — エントリーポイント（相対パス構成・`<iframe>` 全画面埋め込み対応）
- `css/style.css` — グラスモーフィズムUI・建築ビジュアライゼーション風ラベル・モバイルボトムシート対応CSS
- `js/campus-scene.js` — Three.js 3D校舎・地形・道路・グラウンド・3フェーズ時間帯ライティング＆スカイドーム・天文台発光演出・AEDマップ3Dレイヤー・階層切替・教室検索・経路案内・距離測定エンジン
- `js/pdf-viewer.js` — PDF.js を用いたインパネルPDF閲覧コンポーネント（未配置時のインタラクティブ・ダミープレビュー付き）
- `js/app.js` — URLモード分岐・JSONデータ読み込み・時間スライダー・ドロワーUI制御
- `data/spots.json` — 時間帯別スポット情報・PDFページ番号・写真パス（毎年の改訂時はここを編集）
- `js/aed-data.js` — AEDマップ用 AED設置場所データ（事務室・体育館前の2箇所）
- `assets/pamphlet.pdf` — 学校パンフレットPDF配置先（任意）
- `assets/photos/` — 夕焼け写真・スポット写真配置先（任意）

## URLモードの使い分け

- **通常（パンフレット・広報モード）**: `https://<user>.github.io/<repo>/`
- **教職員・校内実務モード**: `https://<user>.github.io/<repo>/?mode=staff`（昼間固定・距離測定／視点／階層／京教ロード／ラベルを画面下部に常時表示）
- **AEDマップ**: `https://<user>.github.io/<repo>/?mode=aed`（旧 `?mode=bousai` も可）

## 学校公式HPへの `<iframe>` 埋め込み例

```html
<iframe
  src="https://<user>.github.io/<repo>/"
  title="京都教育大学附属高等学校 3Dキャンパスガイド"
  style="width: 100%; height: 80vh; min-height: 540px; border: 0; display: block;"
  allowfullscreen
  loading="lazy"
></iframe>
```
