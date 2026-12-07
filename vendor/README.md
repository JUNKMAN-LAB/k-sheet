# vendor(借りている部品)

Kシートは、文字認識の部品を外部の CDN から読み込まず、このフォルダに置いて自分のサイトから配っています。
圏外でも動かすため、また外部サイトが書き換えられても影響を受けないためです。

| フォルダ | 中身 | 出どころ(npm) | ライセンス |
|---|---|---|---|
| tesseract/ | tesseract.min.js, worker.min.js | tesseract.js 5.1.1 | Apache-2.0 |
| tesseract-core/ | tesseract-core-simd-lstm.wasm.js, tesseract-core-lstm.wasm.js | tesseract.js-core 5.1.1 | Apache-2.0 |
| lang/ | jpn.traineddata.gz, eng.traineddata.gz(4.0.0_best_int) | @tesseract.js-data/jpn 1.0.0, @tesseract.js-data/eng 1.0.0 | パッケージは MIT、学習データは Tesseract(tessdata_best)由来で Apache-2.0 |

Apache-2.0 の全文は LICENSE-Apache-2.0.txt、同梱ライブラリの表示は tesseract/*.LICENSE.txt にあります。

## SHA-256(差し替えたときの確認用)

```
a8e29918d098b2b06e1012bdaeffb4aec0445c5d5654709023e0bd1f442a80e8  tesseract/tesseract.min.js
aca1229639fc9907d86f96e825955a2b7c5716d17f3bc3acd71f9c7ab66181fc  tesseract/worker.min.js
8f04aa0cc81e7bde33f80e92fa01a7a665f0b4884d098acf5de9c7104a11dfaa  tesseract-core/tesseract-core-lstm.wasm.js
ce20eda9533cbed1e6c2b4276fbae1e0adc61b6754b5513084be601787b457cf  tesseract-core/tesseract-core-simd-lstm.wasm.js
45b4cb346724ac1774f1c36f42f182b887bcdb28ebe63e6fff90ac41f3fcff91  lang/eng.traineddata.gz
2b63ebfbf1484de4a08ce53b29ef98a1c17658a93cbd38acb665d7d316d0be88  lang/jpn.traineddata.gz
```

確認コマンド(k-sheet フォルダで):`cd vendor && sha256sum -c SHA256SUMS`
