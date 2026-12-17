# けんちゃんミュージック

黒をベースに色とりどりの美しい光が降り注ぎ、曲のリズムに合わせてタップして楽しむ、iPad・スマートフォン対応のリズムゲームです。

## オンラインで遊ぶ（GitHub Pages）
https://moracchi.github.io/kenchan-rhythm/

iPad・スマートフォンのブラウザ（Safari / Chrome）からそのまま遊べます。Safariの共有メニューから「ホーム画面に追加」すると、フルスクリーンアプリのように起動できます。

## 収録曲（全6曲・最初に選択可能）
1. **けんちゃんミュージック**（オリジナルポップ • 114 BPM • 3:29）
2. **Chess (Type Beat)**（joyful, Karen Hinosyan • 113 BPM • 2:22）
3. **トルコ行進曲**（W.A. モーツァルト • 120 BPM • 3:45 • Public Domain）
4. **天国と地獄（カンカン）**（J. オッフェンバック • 160–215 BPM • 1:47 • Public Domain）
5. **Neon Laser Horizon**（Kevin MacLeod • 160 BPM • 2:58 • CC BY 4.0）
6. **ハッピーバースデー トゥー ユー**（Luminous Prism Mix • 132 BPM 3/4 • 0:34 • Public Domain）

各曲とも **EASY / NORMAL / HARD** の3難易度と **AUTO 観賞** モードに対応しています。

## 楽曲ライセンス・クレジット
- **トルコ行進曲 (Rondo Alla Turca)**: W.A. Mozart — Public Domain (Wikimedia Commons)
- **天国と地獄（カンカン / Orpheus in the Underworld: Can-Can）**: J. Offenbach — Public Domain (Musopen / Wikimedia Commons)
- **Neon Laser Horizon**: Music by Kevin MacLeod (`incompetech.com`) — Licensed under [Creative Commons: By Attribution 4.0 License](https://creativecommons.org/licenses/by/4.0/)
- **ハッピーバースデー トゥー ユー**: Public Domain Melody (Patty & Mildred J. Hill, 1893) — Original Luminous Prism Mix

## 特徴
- **曲ごとのスコアランキング（プレイヤー名登録対応）**: 曲別に上位10件のスコアランキング（順位・プレイヤー名・スコア・ランク・難易度・精度・FC/AP・日時）を自動保存。タイトル画面でのプレイヤー切替（最近使った名前の1タップ選択対応）、リザルト画面での即時ニックネーム登録・変更、曲別ランキング一覧モーダル（難易度フィルター付き）に対応しています。
- **曲に完全同期した譜面と光の演出**: 楽曲のBPM・ビート構成に合わせて光が流星のように降り注ぎ、タップでプリズム衝撃波と光の粒子が弾けます。
- **iPad・スマホ最適化**: マルチタッチ対応（同時押し・長押し対応）、縦画面・横画面どちらにも自動で最適化。Bluetoothイヤホン向けのタイミング調整（±150ms）や落下スピード調整も搭載。

## ローカルで動かす場合（PC / 同一Wi-FiのiPad・スマホ）
1. プロジェクトフォルダでローカルサーバーを起動します：
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\start-server.ps1
   ```
2. 起動後に表示される URL をブラウザで開きます（PCではキーボード `D` `F` `J` `K` または矢印キーでも操作可能）。
