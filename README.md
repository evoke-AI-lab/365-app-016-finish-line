# DD365 016　衝線的一刻 · At the Finish Line

轉換側面和斜角鏡頭，逐格找出軀幹越線的證據。比較兩格畫面，判斷是否足以分出先後。

本機候選版本。以 365-app-template 的 classroom game 範本建立。登記網址保留 `finish-line`。四個分頁共用一份作品，主要工具列提供操作教學、教師備課和檔案操作。操作教學不會預先填好答案。瀏覽器不會自動儲存。下載完成並確認擁有作品檔後才可離開，個別裝置上的媒體不會寫入作品。

| 課題 | 探究問題 | 交付 |
| --- | --- | --- |
| [判讀終點](http://localhost:3651/?tour=1#track) | 鞋尖先過終點，誰才贏了？ | 附畫格編號的判讀 |
| [全班裁判](http://localhost:3651/?tour=1#jury) | 換了鏡位，全班的判斷如何改變？ | 兩輪票數比較、放大的兩格終點證據及判決理由 |
| [重看證據](http://localhost:3651/?tour=1#book) | 哪次第一印象與最後判斷不同？ | 判讀前後對照 |
| [自選片段](http://localhost:3651/?tour=1#local) | 自己的短片足以分辨先後嗎？ | 兩格影像與限制說明 |

原活動的資料與授權見 `notices/`、`lesson/week-three/` 及 `SUBJECT.md`。此版介面、題目及存檔以現行應用為準。

## Development

Step through synchronised sprint views. Isolate the torsos and collect two frames to support a decision or explain why it is too close to call.

Use Node 24 and pnpm 10.33.0. Run `pnpm install --frozen-lockfile`, `pnpm test` and `pnpm dev`. Build standalone with `pnpm build` and verify the subpath with `PORTAL_URL=https://portal.example.invalid pnpm build`. Run `node scripts/preview.mjs /absolute/path/to/a/new/folder` for a local review. No login, credential or external API is required for the activity.

The original subject and tests live under `lesson/week-three/src/`. Edit bilingual subject strings in `lib/subject.ts` and task plans in `lib/i18n.ts`. The subject's validated .dd365 activity format remains readable. The current lesson response is a separate artefact. Exercise changes in both languages and narrow, tablet and desktop views. The local package contains no site configuration or student work.

## 全班裁判

[直達全班裁判](http://localhost:3651/#jury)。本機預覽可在 `index.html` 或 `en.html` 後加上 `#jury`。

投影前可按喇叭鍵靜音，字幕會保留。按播放聽「各就各位」「預備」，發令才開始計時。聽聽起步與途中跑的腳步有何不同。慢放後，腳步相隔多久？觀眾在終點前歡呼，覆核時鼓聲漸強。廣播員讀出選手字母時，畫面公布勝方，全場再次歡呼。按暫停或離開播放器會停止聲音。兩個全程播放器共用本次的靜音設定。雙人短片和自備影片不加聲效。

1. 選一場四人短跑，按「播放全程」從起跑看至衝線。跟隨一位跑手，在 10、30 和 50 米時觀察他的位置。可點按畫面暫停、調節速度或回到起點。先看第一鏡，想想誰的軀幹先抵達終點。
2. 畫面在賽後返回衝線一刻。可按「重看衝線」看四分之一倍速慢鏡。每人舉手一次，老師在 A 至 D 或「證據不足」直接輸入票數，也可逐票加減。無須填寫姓名，未選的項目留零。
3. 按「鎖定第一輪」隱藏票數。播放第二鏡，從另一方向重看同一場 60 米短跑。各人重新判斷，老師再點票。按「比較兩輪票數」，比較同一刻度的兩欄，找出升跌最多的選項。若總數有差別，請先核對。只看匿名總數，能否知道誰改了票？
4. 在「並看」比較同一刻的兩個斜角。遠近如何影響畫面中跑手的位置？老師按「重播揭曉」後，慢鏡依次播放兩個斜角，再同步定格。獨立的每秒 250 格終點鏡頭會沿終點線拍攝。覆核時可暫停，切換鏡位會顯示最接近該時刻的原片格。按播放可繼續覆核。
5. 勝方在覆核結束後公布。比較「前一格」及「抵達」的軀幹放大圖。綠線表示終點垂直面。兩格相隔 4 毫秒，不能據此量出勝負時差。按「查看原片」後再退一格。第 2 場的原片能否分出先後？證據不足時，不可判作平手。
6. 六場各自保留匿名票數、輪次和揭曉狀態。揭曉前可匯出兩輪比較，揭曉後會加入判決及兩格證據。也可在課堂回應加入觀察，另存 PDF。老師可更正任一輪票數，或重新投票。舊作品如只記錄一次表決，會保留單次結果。要比較兩輪，請重新投票。這是本機教學模擬，不能代替正式裁判。

## 雙人試玩

1. 兩人重看同步慢鏡。按「全程 60 米」可從起跑觀看。關閉後返回原來的終點片段，保留原畫格編號和選票。第一人投票時，第二人先移開視線。第二票投下後，畫面才會一起顯示兩票。隱藏只適用於活動畫面，作品檔會記下進度。
2. 切換斜角，觀察虛線能否同時對準兩條跑道。回到正側面，按「只看軀幹」。逐格找出首次有軀幹到達白線前沿的一格，保留本格和上一格。按放大鏡可細看背心前緣。接近白線時出現的四倍圖只放大當前畫格。
3. 核對第 1 場後，按「把格率減半」。先保留全部畫格，再分別只留雙數格或單數格。讀出兩格的編號和時間，兩次每秒 25 格的判讀相同嗎？再挑戰每秒 12 格的第 3 場。若兩人都在同一個取樣間隔內到達，請保留「證據不足」。現有畫格無法證明平手。課堂活動不能代替正式裁判。

畫面時間顯示至千分之一秒。取樣間隔按原畫格編號和格率計算，無法據此量出兩人相差多少時間。可在「判讀冊」重看兩票和已核對的畫格，再匯出圖卡。若要在課堂回應中引用觀察，可在作答時加入量度結果，寫下判讀理由後另存 PDF。

只選用獲准在課堂使用的本機短片。調整黃線和估計格率，按畫面標記軀幹前緣，再分別保留過線前後兩格。鍵盤使用者可用方向鍵移動準星，按空白鍵或 Enter 標記。影片步進和時間按瀏覽器解碼結果顯示，未必逐格準確。按截圖可重看該時刻及其標記。修正標記或參考線後，按「更新這一格」可保留修訂，另一張截圖不受影響。影片頁的復原和重做適用於片段內的編輯，最多保留 12 步。

影片、檔名、標記、截圖和片段設定不會寫入 `.dd365`。匯出的影片圖卡會包含所選畫面，須先取得同意。移除影片、重新開始或開啟另一份作品時，確認後才會清除本機片段。需要保留的圖卡請先另行下載。課堂回應 PDF 與作品檔分開儲存。

## Class jury

[Open Class jury](http://localhost:3651/#jury) or add `#jury` to `en.html` in the local preview.

Use the speaker button before projecting if you prefer captions only. Listen for “On your marks” and “Get set”. The signal starts the clock. Compare the runners’ footsteps as they accelerate. What changes when you slow down the replay? The crowd cheers near the line. After the final drum roll, the announcer names the winner and the stands erupt. Pause or leave the viewer to stop the sound. Both full-race viewers share the mute choice for this visit. No effects are added to short pair clips or local footage.

1. Choose a race. Play the full 60 m sprint at normal speed. Follow a runner at 10, 30 and 50 m. Pause, change speed or go back to the start. Whose torso reaches the line first?
2. After the run-through, the finish freezes. Replay the finish at quarter speed if needed. Each student raises a hand once for A, B, C, D or Unsure. The teacher can type each count or use the plus and minus buttons. Leave unused choices at zero.
3. Lock the first vote. Its counts stay hidden while the same race plays from a second angle. Vote independently, then compare the columns on a common scale. Which count changed most? Check any difference in totals. Anonymous counts cannot identify who changed their vote.
4. Compare both angles at the same instant. How do the distances from the camera change what you see? The teacher selects Reveal with replay to see both views, a synchronised freeze and an independent 250 FPS finish recording. Pause to discuss the evidence. Changing the angle during review returns to the nearest original frame. Press play to resume.
5. The winner appears at the end. Compare Before and Contact. The inset magnifies the actual torso edge at the green finish plane. The two frames are 4 ms apart. This cannot establish the winning margin. Choose Original clip in round 2 and go back one frame. Are those frames conclusive? Two arrivals between samples do not prove a tie.
6. Each of six rounds retains both anonymous counts and its stage. Reopen a project, edit either poll or start over. An older single poll remains a single poll unless you start afresh. Export a comparison before the review or a verdict with two frames afterwards. Include the observation in a response PDF. Classroom calls cannot replace official judging.

## Pair activity

Watch the synchronised replay together. Full 60 m plays the same race from the start. Close it to return to the original finish clip, frame numbers and votes. Partner 2 looks away while Partner 1 votes. Both calls appear after the second vote. This is an on-screen reveal. A project file retains the current progress.

Try the oblique view to investigate parallax. Return to Side, choose Torso only and step to the first recorded torso contact. Pin that frame and the previous one. The 4× inset magnifies the recorded vest contour near the line. After verifying heat 1, halve the frame rate. Compare all frames with even frames, then odd frames. At 25 FPS, does moving the starting frame change your call? Try heat 3 at 12 FPS. Two arrivals in one sampling interval can leave the order unclear without proving a tie. This activity cannot replace official judging.

The display rounds to milliseconds. The interval comes from the original frame numbers and recording rate. It does not give the winning margin. Revisit both votes and the verified pair in Decisions. Export an image card or add your measurements to a class response and explain the call in your own words before saving its PDF.

Use only authorised clips. Align the yellow guide, estimate the frame rate, mark the torso edges and pin two stills. Arrow keys move the crosshair and Space or Enter places a mark. Decoder-based steps are approximate. Select a still to revisit its time and marks. After changing the guide or dots, choose Update still. The other image stays in place. Undo and Redo on the clip page apply to up to 12 in-memory edits. Media, file names, marks, stills and clip settings stay out of `.dd365`. Get consent before exporting an image card with stills. Export it before confirming removal, resetting or opening another project. Save classroom response PDFs separately.

## 保留作品 · Keep work

在「檔案」可選擇保留作品，預設關閉。保留模擬賽事和評審記錄。自備影片、定格及其標記請另存。裝置副本只適用於同一瀏覽器。若管理員已為本程式開啟 365 帳戶儲存，使用者可另行確認保留帳戶副本，供同一帳戶跨裝置取回。請勿輸入私人資料。在共用電腦只用作品檔，並保留最新的下載檔案作備份。刪除副本後，已開啟的作品仍在本頁。

In Files, keeping work is off by default. Keeps the simulated races and jury records. Local video, stills and their annotations stay separate. A device copy stays in this browser. Where a portal administrator has enabled storage for this app, the user can confirm an account copy for use on another device. Use project files on shared computers. Keep personal details out of the work and download a backup. Removing a copy leaves the current page open.
