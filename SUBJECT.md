# 016　衝線的一刻 / At the Finish Line

轉換側面和斜角鏡頭，逐格找出軀幹越線的證據。比較兩格畫面，判斷是否足以分出先後。

Step through synchronised sprint views. Isolate the torsos and collect two frames to support a decision or explain why it is too close to call.

## 全班裁判　Class jury

`#jury` 以六場四線 60 米教學賽事呈現視差。兩個斜角按同一時鐘先後跟拍。每看完一個鏡位，全班獨立舉手表決一次。鎖定第一輪後隱藏票數。第二輪點票完成才可比較兩欄、總票數及升跌，再由老師手動揭曉。總數不代表個人改票紀錄。獨立的每秒 250 格終點鏡頭沿終點線取樣，原片沒有增加畫格。六場的票數和進度可儲存及復原。舊作品沒有 `jury` 或只記錄一次投票，均可開啟。

`#jury` uses six four-lane 60 m simulations to investigate parallax. Two oblique feeds track the same runners on the same clock. Watch one feed and lock the hand counts. The next view keeps the original counts hidden. Compare the two anonymous totals on one scale, then trigger the review manually. The totals cannot identify individual changes. An independent 250 FPS finish camera supplies its own samples. Counts and reveal status are saved per race. Earlier projects with one poll or no `jury` field remain readable.

全程畫格由起跑時計算，與原有終點模型相差整整 8 秒。雙人模式的全程播放器不會改變原本終點片段的畫格、選票或證據。The full race clock starts eight seconds before the existing finish model. In pairs the optional full replay leaves the original short clip, votes and saved frame references intact.

- `sprint.js`、`sprint.test.ts`　起跑、加速、跟拍及全程取樣 / starts, acceleration, camera travel and sampling
- `lesson/week-three/src/finish/jury-model.js`　賽事、投影、逐格時間、票數驗證 / races, projection, frame times and vote validation
- `jury-draw.js`　跑道、鏡位、軀幹局部放大 / stadium, camera views and torso detail
- `jury.js`　點票、重播、課堂回應與圖卡 / voting, review, classroom evidence and export
- `jury-model.test.ts`　取樣、視差、揭曉及驗證測試 / sampling, parallax, reveal and validation tests

## 賽場聲效與鏡位　Sound and camera movement

全程播放器只在使用者按播放後發聲。口令長 2.85 秒，發令時比賽時鐘才由零開始。短片、拖動時間軸與逐格判讀不會重發起跑口令。按喇叭鍵可切換靜音，字幕仍會顯示。聲音偏好只在本次頁面有效。

The starter holds the race clock for 2.85 seconds. A manual seek or single step never triggers another command. The speaker button keeps captions available while muted. Sound settings live only in the current page. Browsers without Web Audio can still run the race and review the evidence.

- 起跑口令及 A 至 D 的勝方廣播由 ElevenLabs `eleven_v4` 為本活動預先製作，共十段粵語及英語配音。作品只附成品，不包含服務憑證、聲線識別碼、模型或即時語音服務。
- `sound/spikes.mp3` 收錄八個自行合成的鞋釘觸地聲。`footfalls.js` 依跑手雙腿的實際步幅相位尋找落點，近道的腳步較響。換鏡改變左右聲位。慢放時每步間隔變長，原有音高不變。停播、拖曳、靜音或逐格時會取消已排定的腳步。請以軀幹畫面判讀到達次序。
- `signal.mp3` 為合成發令聲。`cheer.mp3` 是衝線前的觀眾聲，`roll.mp3` 在高速覆核時響起，`ovation.mp3` 是宣布勝方時另一段歡呼。這五類音效均為原創合成，沒有使用真槍錄音、音樂或賽事轉播。
- 鼓聲結束後，廣播員先說「冠軍得主……」。讀到選手字母的同一刻才顯示勝方、容許匯出判決並升起歡呼。字幕和靜音採用相同時序。重開作品不會發聲，按「重看慢鏡」可重播廣播。
- The ten starter and winner clips were generated for this activity using ElevenLabs `eleven_v4`. Only the finished Cantonese and English recordings ship with the app. Playback requires no credentials, voice identifiers, model, connection or voice service.
- The impact bank contains eight original synthetic shoe sounds. Each leg’s stride phase determines contact. Lane distance affects volume and the two angles place the steps in stereo. Slow motion separates the landings without changing pitch. Pausing, muting, seeking and single stepping cancel queued impacts.
- The signal, two separate crowd effects and drum roll are original synthetic effects. There is no sampled firearm, music or broadcast. After the roll, the caller says “And the winner is…”. The result and louder crowd arrive with the letter, on the same clock as the muted captions. The teacher can replay the call, while reopening a project is silent. Use the torso frames to judge the finish.

鏡頭在終點前後各 60 厘米鎖定。跟拍速度不會超越跑群，跑過終點後以淡化過場切回原片的衝線定格，不改變原片格號。The camera eases to rest for 60 cm on either side of the finish. Its speed never exceeds pack speed. A dissolve returns to the selected finish frame after the run-through. No interpolated frame is used for evidence.

## 使用方法

使用 Node.js 24 及 pnpm 10.33.0。獨立模式毋須登入，課堂操作在瀏覽器內完成。離開前請另存所需作品。請先以合成資料試用。

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm start
```

本機試用 <http://localhost:3651/>。開發時可使用 `pnpm dev`。修改 `lesson/` 後執行 `pnpm lesson` 並重新載入。`public/work` 是建置結果。

## 365 入口

建置和執行時設定同一個 `PORTAL_URL`。入口路徑是 `/finish-line`，健康檢查是 `/finish-line/api/health`。每次請求由入口簽發身分憑證。請勿把憑證、密鑰或學生資料放入前端。

```sh
PORTAL_URL=https://example.invalid pnpm build
PORTAL_URL=https://example.invalid pnpm start
```

本專案的 [GitHub 原始碼](https://github.com/evoke-AI-lab/365-app-016-finish-line) 與 `365.json` 的 `repoUrl` 相同。私人儲存庫只供獲授權成員使用。正式上架前須另行核對公開存取、素材授權、試教結果及入口設定。登記後保留原有 slug。課堂活動和作品存取方法見 [本版說明](README.md)。

## Development

Use Node.js 24 and pnpm 10.33.0. The first command block builds a standalone app with no login. Open the localhost link above. The second builds a portal app. Replace the example host at both build and run time. The portal signs each request. Identity credentials never belong in the browser. Health checks are on the app path followed by `/api/health`.

The language of the portal navigation follows the signed-in user or browser. The activities, classroom prompts and teaching notes are available in written Traditional Chinese and English. Use synthetic data for testing. Save work explicitly before closing the tab.

The learning activities are source modules, mounted directly on this Next.js page. Edit the entries below, run `pnpm lesson` and reload during development. Do not edit `public/work`. Keep the registered slug fixed. Check public access to `repoUrl` before portal registration. Clear media separately before redistribution.

- `main` → `lesson/room/main-boot.mjs` → `lesson/week-three/src/finish/main.js`

## Source

現行課堂遊戲範本 / Current classroom game starter · [365-app-template at a87e562](https://github.com/evoke-AI-lab/365-app-template/tree/a87e56224376c06cb071f1519522f79638ee5ccd)

原活動版本 / Earlier subject source · [https://github.com/evoke-AI-lab/365-app-template](https://github.com/evoke-AI-lab/365-app-template/tree/1ac2d7291f291a170032b360b342a7d3626c49c7) · 1ac2d7291f291a170032b360b342a7d3626c49c7

MIT 適用於程式碼。第三方程式、標誌、示例錄音、圖像和教材各有授權範圍。 / Code is MIT. Separate rights apply to third-party code, logos, sample recordings, artwork and classroom materials.

## 在課堂試用

<img src="lesson/resources/app-icon.svg" width="48" height="48" alt="">  [課堂畫面 / Activity preview](catalogue/preview.webp)

1. 兩人先看全身慢鏡，輪流獨立投票。由斜角轉至正側面，逐格檢查軀幹首次到達的一刻。開啟「教師備課」，選擇時間和步驟並投影題目。結束投影後檢查剛才的操作是否保留。
2. 「派題」只分享預設的活動和步驟。在同一裝置試用時可以列印任務紙。連結沿用入口的登入要求。
3. 學生可從「檔案」開啟「回答與交功課」，按「帶入這次觀察」加入已核對的畫格，再寫下判讀理由及下載功課 PDF。經學校原有渠道收回檔案後，在「教師備課」的「看功課」開啟同一活動的 PDF，最多 50 份。若要繼續編輯作品，請另存 `.dd365` 檔。自備影片及截圖須獲准使用，不會寫入作品檔。

教師桌和活動共用分頁，沒有獨立權限。只分享題目視窗。使用同頁投影時，先停止分享螢幕再返回回應。完成後清除回應、關閉分頁，並按校方指引處理已下載的檔案。

「壓線的跑鞋」是本作圖示。`lesson/mark.svg` 用於分頁，`catalogue/icon.png` 供目錄裁切。合併並公開後才可測試 `365.json` 的圖片網址。已登記作品須在入口另行核對圖示設定。修改提問請編輯 `lib/i18n.ts`，學科按鈕對應見 `lesson/room/routes.mjs`。

## Classroom check

1. Vote independently. Switch from Angle to Side and find the first frame showing a torso at the finish plane. Open For teachers, pick a duration and project a prompt. Return to the activity and check that the last change is still there.
2. Assign shares the preset and the step only. Print a task sheet for a local trial. Portal links keep the existing sign-in requirements.
3. From Files, open My response. Choose Include this observation to add verified frames, explain the call and download the PDF. Collect it through the school’s usual channel. Review opens up to 50 response PDFs from the same activity. Save an editable `.dd365` project separately. Authorised local footage and stills stay out of the project file.

The desk shares this tab with the learner and has no role gate. Share only the question window. Stop screen sharing before returning to responses. Clear responses, close the tab and handle downloaded files according to the school's policy.

The compact tab icon is `lesson/mark.svg`. The directory crops `catalogue/icon.png`. Check the image URLs in `365.json` after the reviewed branch is merged and public. For existing listings, verify the portal's own image fields too. Edit prompts in `lib/i18n.ts` and subject bindings in `lesson/room/routes.mjs`. The language control applies to the shared tools and supported lesson screens.
