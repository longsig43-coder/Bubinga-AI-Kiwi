Bubinga AI Kiwi v4.12.12

変更点
- モバイルでページまたは入れ子のチャート領域をスクロールした際、既存SVGオーバーレイの位置を実ローソク足キャンバスの表示矩形へ追随させます。
- 位置追随処理はrequestAnimationFrameでまとめ、インジケーターパス再計算やキャンバス全体のピクセル読取を行いません。
- visualViewportのscroll/resizeにも対応します。
- manifest、AIパネル、Signal Deskの表示バージョンを4.12.12に統一しました。

注意
- 静的検査のみ実施。実機Pixel 7a / Kiwi / Bubingaでの実チャート検証は未実施です。
- currency_switcher.js は変更していません。
