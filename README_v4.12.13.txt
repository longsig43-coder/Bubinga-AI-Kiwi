Bubinga AI Kiwi v4.12.13

変更点
- Bubingaがチャートの外枠を維持したまま内部Canvasだけを交換した場合も、MutationObserverで検出します。
- 新しいCanvasをResizeObserverの監視対象に追加し、チャート表示の再配置・復元要求を行います。
- チャート全体の交換時は従来どおり長めの待機後に復元し、Canvasのみの交換時は短い待機で復元します。
- manifest、AIパネル、Signal Deskの表示バージョンを4.12.13に統一しました。
- currency_switcher.js は変更していません。

注意
- ソース変更はGitHubの専用ブランチに作成しています。mainには直接反映していません。
- 実機Pixel 7a / Kiwi / Bubingaでの動作確認は未実施です。
- インストールZIPはこのブランチの最新ソースからまだ再生成されていません。
