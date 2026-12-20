# アセット配置ガイド (`./assets/`)

## 1. 学校パンフレットPDFの差し替え
毎年パンフレットを改訂する際は、以下のパスにPDFファイルを配置・上書きするだけで自動的に3Dマップ内のPDFビューアへ反映されます。

- `./assets/pamphlet.pdf`

※各スポットが最初に開くページ番号は `./data/spots.json` の `"pdfPage"` で指定します。
※`pamphlet.pdf` が未配置の場合でもエラーにならず、ダミーのパンフレットプレビューが表示されます。

## 2. 夕焼け・スポット写真の追加
`./data/spots.json` の `"photo"` に指定した相対パスへ画像を配置してください（推奨：横長 16:9 / 4:3、幅 1200px 以下の JPEG または WebP）。

- `./assets/photos/observatory_twilight.jpg`
- `./assets/photos/sunset_ground.jpg`
- `./assets/photos/sunset_corridor.jpg`
- `./assets/photos/sunset_rotary.jpg`
