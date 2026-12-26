// Every string the app shows, in both languages. Add a key to both; TypeScript reports one that is missing.

export type Locale = 'zh-HK' | 'en'

const zhHK = {
  back: '返回 {brand}',
  loading: '正在準備課堂材料…',
  needsJs: '請啟用 JavaScript，再重新載入。',
  loadFailed: '課堂材料未能載入。請檢查連線或重新由入口網站開啟。',
  retry: '重新載入',
  starter: '這是開發範本。請先完成實際活動及測試，再加入課堂目錄。',
  credit: 'AI 額度 剩 {percent}%',
  source: '在 GitHub 查看原始碼',
  newTab: '（在新分頁開啟）',
  promptLabel: '想問 AI 甚麼？',
  send: '傳送',
  stop: '停止',
  answer: '回應',
  creditExhausted: '免費額度已用完',
  copyApp: '你可以在 GitHub 複製這個 App，用自己的 AI 服務（網址、金鑰和模型）執行。',
  aiPaused: 'AI 暫時停用',
  aiPausedWhy: '本網站這個月的免費 AI 預算已經用完，下個月會恢復。',
  rateLimited: '太頻密，請稍後再試',
  usageUnavailable: '用量服務暫時未能使用，請稍後再試。',
  accountInactive: '這個帳戶已停用。',
  reload: '登入已過期，請重新載入頁面。',
  invalidPrompt: '請輸入 1 至 4000 字。',
  error: '出現問題，請再試一次。',
  openFrom: '請由 {brand} 進入',
  openLink: '前往 {brand} 打開這個 App',
  notConfigured: '這個 App 尚未完成設定',
}

export type Key = keyof typeof zhHK

const en: Record<Key, string> = {
  back: 'Back to {brand}',
  loading: 'Preparing the activity…',
  needsJs: 'Enable JavaScript and reload the page.',
  loadFailed: 'Could not load the activity. Check the connection or reopen it from the portal.',
  retry: 'Reload',
  starter: 'Development starter. Complete and test the activity before adding it to a class catalogue.',
  credit: 'AI credit {percent}% left',
  source: 'View the source on GitHub',
  newTab: ' (opens in a new tab)',
  promptLabel: 'What would you like to ask the AI?',
  send: 'Send',
  stop: 'Stop',
  answer: 'Answer',
  creditExhausted: 'Your free AI credit is used up',
  copyApp: 'You can copy this app from GitHub and run it with your own AI service (its address, key and model).',
  aiPaused: 'AI is paused for now',
  aiPausedWhy: 'This site\'s free AI budget for this month is used up; it comes back next month.',
  rateLimited: 'Too many requests. Please try again shortly.',
  usageUnavailable: 'The usage service is not available at the moment. Please try again shortly.',
  accountInactive: 'This account is not active.',
  reload: 'Your session has expired. Please reload the page.',
  invalidPrompt: 'Please type between 1 and 4000 characters.',
  error: 'Something went wrong. Please try again.',
  openFrom: 'Please open this app from {brand}',
  openLink: 'Open this app from {brand}',
  notConfigured: 'This app is not set up yet',
}

const messages: Record<Locale, Record<Key, string>> = { 'zh-HK': zhHK, en }

/**
 * The first language in an Accept-Language header (browsers list them by preference) that the app knows, else Chinese.
 * Cantonese, which has a tag of its own (`yue`), is Chinese here.
 */
export function localeFrom(acceptLanguage: string | null): Locale {
  const known = (acceptLanguage ?? '').split(',').map((s) => /^\s*(zh|yue|en)\s*(?:[-;]|$)/i.exec(s)?.[1].toLowerCase())
  return known.find(Boolean) === 'en' ? 'en' : 'zh-HK'
}

/** The text for `key` in `locale`, with `{name}` placeholders filled from `values`. */
export function t(locale: Locale, key: Key, values: Record<string, string> = {}): string {
  return messages[locale][key].replace(/\{(\w+)\}/g, (m, name: string) => values[name] ?? m)
}

// Classroom interface. Question data is in the activity folder.
export const classroomTexts: Record<string,Record<Locale,string>> = {
  "k66e559ab12b0": {
    "zh-HK": "關閉",
    "en": "Close"
  },
  "kdbf2f1a0fb32": {
    "zh-HK": "已建立工作檔，可在本作品重新開啟。",
    "en": "Open the saved file here to resume."
  },
  "k5902114c52bf": {
    "zh-HK": "載入工作檔",
    "en": "Open project"
  },
  "k636f4f38bd61": {
    "zh-HK": "載入後會取代目前的進度。如要保留，請先下載原有工作檔。",
    "en": "Opening this file replaces this session. Save your current work first if you want to keep it."
  },
  "k97dd8d6de73f": {
    "zh-HK": "先儲存",
    "en": "Save first"
  },
  "k1800e4dbf3b7": {
    "zh-HK": "取消",
    "en": "Cancel"
  },
  "k454e67ce328c": {
    "zh-HK": "載入",
    "en": "Open"
  },
  "k4caa36f5d05c": {
    "zh-HK": "已載入工作檔。",
    "en": "Project opened."
  },
  "kdf10c5d6c7b4": {
    "zh-HK": "這份檔案不適用。請選擇本作品匯出的工作檔。",
    "en": "Choose a valid file previously saved from this activity."
  },
  "kc65c933569a5": {
    "zh-HK": "作品與顯示",
    "en": "Work and display"
  },
  "k559de1991d13": {
    "zh-HK": "匯出圖卡",
    "en": "Export a card"
  },
  "k89fa1b6c7de2": {
    "zh-HK": "下載工作檔",
    "en": "Save project"
  },
  "kade0b2af36a6": {
    "zh-HK": "開啟工作檔",
    "en": "Open project"
  },
  "k9901af49ec96": {
    "zh-HK": "教師手記與資料來源",
    "en": "Teaching notes and sources"
  },
  "k8ab674115cc3": {
    "zh-HK": "退出全螢幕",
    "en": "Exit full screen"
  },
  "kf46fc0c3957d": {
    "zh-HK": "全螢幕",
    "en": "Full screen"
  },
  "kf5acf9a9eed1": {
    "zh-HK": "重新開始",
    "en": "Start over"
  },
  "ka09f973fdea4": {
    "zh-HK": "活動內容只在這一頁處理。離開前請另存工作檔，在共用裝置上使用後請關閉分頁。",
    "en": "All activity data stays on this page. Save before leaving. Close the tab on a shared device."
  },
  "k8f3710caaef7": {
    "zh-HK": "教師手記",
    "en": "Teaching notes"
  },
  "k1017c63cd0b2": {
    "zh-HK": "資料來源",
    "en": "References"
  },
  "kfede16efe167": {
    "zh-HK": "作品圖卡",
    "en": "Your card"
  },
  "k46f9544fda95": {
    "zh-HK": "下載圖卡",
    "en": "Save PNG"
  },
  "k62ad7f590e2b": {
    "zh-HK": "列印",
    "en": "Print"
  },
  "k52e42641d4e4": {
    "zh-HK": "分享",
    "en": "Share"
  },
  "k1ab23415058a": {
    "zh-HK": "工作檔",
    "en": "Project"
  },
  "kf380772ecfb4": {
    "zh-HK": "分享前請核對畫面及文字，避免包含個人資料。",
    "en": "Check the picture and text for personal details before sharing."
  },
  "kab10523f10ed": {
    "zh-HK": "可先下載，再傳送圖卡。",
    "en": "Download the card to share it."
  },
  "kfd22e67bd4fb": {
    "zh-HK": "暫時未能匯出，請再試一次。",
    "en": "Could not export. Please try again."
  },
  "kef8921a9b938": {
    "zh-HK": "教師手記",
    "en": "Notes"
  },
  "kabe77e262114": {
    "zh-HK": "活動",
    "en": "Activities"
  },
  "k003afa5c8d12": {
    "zh-HK": "匯出",
    "en": "Export"
  },
  "kdc927c5c41c8": {
    "zh-HK": "更多選項",
    "en": "More"
  },
  "k8955ba2df942": {
    "zh-HK": "此裝置未能切換全螢幕。",
    "en": "Full screen is unavailable."
  },
  "ke9a6c94317f8": {
    "zh-HK": "重新開始？",
    "en": "Start over?"
  },
  "kfe2b2612ed6d": {
    "zh-HK": "這次活動的紀錄將會清除。",
    "en": "This clears the current activity."
  },
  "k832848281683": {
    "zh-HK": "軀幹已到",
    "en": "Crossed"
  },
  "k2ff5a13f5b26": {
    "zh-HK": "尚未到達",
    "en": "Before"
  },
  "ka3204b56e92a": {
    "zh-HK": "自備側面片段",
    "en": "Your side-on video"
  },
  "k0ca3fece9c69": {
    "zh-HK": "移除影片",
    "en": "Remove video"
  },
  "kd309291d5487": {
    "zh-HK": "按畫面標記軀幹",
    "en": "Tap to mark torso"
  },
  "k13f0da45c27a": {
    "zh-HK": "向前一步",
    "en": "Previous step"
  },
  "k06ef902f069c": {
    "zh-HK": "播放或暫停",
    "en": "Play or pause"
  },
  "k4f0dd4327b6d": {
    "zh-HK": "向後一步",
    "en": "Next step"
  },
  "k4cf4a4daebb4": {
    "zh-HK": "影片時間",
    "en": "Video position"
  },
  "k5b7b76e3d0be": {
    "zh-HK": "按軀幹前緣作記號，可標兩點。短按左右箭咀約移動一格，實際解碼可能不同。",
    "en": "Mark up to two torso edges. A step is an approximate seek. The actual frame depends on the video decoder."
  },
  "k1ecbcaf79ece": {
    "zh-HK": "選擇本機短片",
    "en": "Choose a local clip"
  },
  "keca4a9e55b62": {
    "zh-HK": "請使用獲准在課堂展示的片段",
    "en": "Use a clip you have permission to show."
  },
  "k5ff684bb2184": {
    "zh-HK": "畫出終點前沿",
    "en": "Align the near edge"
  },
  "k4c19b1ba6367": {
    "zh-HK": "選擇由側面拍攝的短片，先對齊跑手首先接觸的白線邊緣。鏡頭若有移動，請重新校準。",
    "en": "Use a side view. Align the first edge reached by the runners and realign if the camera moves."
  },
  "ke521c85fbf07": {
    "zh-HK": "參考線位置",
    "en": "Reference line"
  },
  "kc61e691b15ea": {
    "zh-HK": "估計每秒格數",
    "en": "Estimated frame rate"
  },
  "kda34664dc7d2": {
    "zh-HK": "保留這一格",
    "en": "Pin still"
  },
  "k52ae8d8e7d94": {
    "zh-HK": "清除標記",
    "en": "Clear dots"
  },
  "kb6165cd24230": {
    "zh-HK": "影片只在此分頁播放，不會加入工作檔。匯出的比較圖會包括所選畫面，請先取得同意。普通影片只供學習。",
    "en": "The clip remains in this tab and stays out of the project file. Get consent before exporting selected stills. Classroom use only."
  },
  "k26ee7eaaf38e": {
    "zh-HK": "請選用少於 300 MB 的短片。",
    "en": "Choose a video below 300 MB."
  },
  "k12269bfd1595": {
    "zh-HK": "瀏覽器未能讀取此短片。請選擇支援的格式。",
    "en": "Choose a clip supported by this browser."
  },
  "k6e5acba9e504": {
    "zh-HK": "請使用相容的短片。",
    "en": "Try a compatible video."
  },
  "kfa4821c569ff": {
    "zh-HK": "請保留兩個不同時刻的畫面。",
    "en": "Pin two different moments."
  },
  "k5529c5f1d78a": {
    "zh-HK": "兩個時刻，能否分出先後？",
    "en": "Is there enough evidence?"
  },
  "k345360fbe68f": {
    "zh-HK": "本機截圖 · 時間為瀏覽器讀數",
    "en": "Local stills · browser playhead times"
  },
  "k7b86fcc2abdf": {
    "zh-HK": "觀察",
    "en": "Observe"
  },
  "kc4b446f7ad24": {
    "zh-HK": "哪個軀幹先到達終點線前沿的垂直面？",
    "en": "Which torso reached the plane of the near edge first?"
  },
  "k2341af72c8ad": {
    "zh-HK": "限制",
    "en": "Limits"
  },
  "kc964c8adf39e": {
    "zh-HK": "鏡頭角度、取樣間隔及模糊程度會否影響判讀？",
    "en": "Could perspective, frame interval or blur affect the decision?"
  },
  "k34075f3c15b7": {
    "zh-HK": "課堂觀察，不作正式裁決。",
    "en": "Classroom study only."
  },
  "k4fc929cff730": {
    "zh-HK": "證據不足",
    "en": "Unclear"
  },
  "k4c90666bee58": {
    "zh-HK": "最後一步",
    "en": "Final stride"
  },
  "k81ab82b3f99b": {
    "zh-HK": "壓線動作",
    "en": "The lean"
  },
  "kc94331067883": {
    "zh-HK": "十二格的限制",
    "en": "Twelve frames"
  },
  "kccc315dbfd23": {
    "zh-HK": "另一個角度",
    "en": "Another angle"
  },
  "ke7dc06c89f09": {
    "zh-HK": "百分之一秒",
    "en": "Hundredths"
  },
  "k616ea566ad14": {
    "zh-HK": "攝影隊的難題",
    "en": "The replay"
  },
  "k4a811ac4731e": {
    "zh-HK": "斜角鏡頭受視差影響，請換到正側面核對。",
    "en": "Oblique footage has parallax. Check the side view."
  },
  "kd00587e9d1dc": {
    "zh-HK": "兩人的軀幹仍未觸及前沿。向後推進一格，再找證據。",
    "en": "Neither torso has reached the plane yet. Step forward."
  },
  "k7b86fd925ade": {
    "zh-HK": "上一格已經有人到達，請往前倒一格再核對。",
    "en": "Someone already reached the plane in the previous sample. Step back."
  },
  "ke53eaa8af2ea": {
    "zh-HK": "先看上一格，再看本格。這一次只有一人到達，還是兩人都到達？",
    "en": "Compare these two samples. Did one runner reach the plane or both?"
  },
  "k5c5e74aeb7eb": {
    "zh-HK": "兩格已能支持你的判讀。",
    "en": "The two frames support this decision."
  },
  "k69a095a318c3": {
    "zh-HK": "在較早一格，兩人都未到達。下一格兩人的軀幹都已到達。這段紀錄不能確定先後，也不能證明是平手。",
    "en": "Both torsos reach the plane between the same two samples. This does not establish who was first or prove a tie."
  },
  "k891b76819420": {
    "zh-HK": " 的軀幹到達前沿的垂直面。鞋尖、頭部和手臂不計。",
    "en": " has reached the near plane with their torso. Ignore feet, head and arms."
  },
  "kf948895fea73": {
    "zh-HK": "正側面",
    "en": "Side"
  },
  "k6c556e4114c3": {
    "zh-HK": "斜角",
    "en": "Angle"
  },
  "kcc45221985b6": {
    "zh-HK": "窄帶回看",
    "en": "Strip"
  },
  "kbf90eb245a3f": {
    "zh-HK": "兩線同步短跑模型，可按左右鍵逐格查看",
    "en": "Two synchronised lanes. Use left and right arrows."
  },
  "k6ce3fbd80415": {
    "zh-HK": "重播慢鏡",
    "en": "Replay in slow motion"
  },
  "ke12e79ff4277": {
    "zh-HK": "上一格",
    "en": "Previous frame"
  },
  "k7432985194a0": {
    "zh-HK": "下一格",
    "en": "Next frame"
  },
  "k85f6fd4aed5b": {
    "zh-HK": "畫格",
    "en": "Frame"
  },
  "kbe6d50fa6926": {
    "zh-HK": "顯示全身",
    "en": "Full body"
  },
  "k5378c2b52a5d": {
    "zh-HK": "只看軀幹",
    "en": "Torso only"
  },
  "kaa1d3a28f5f6": {
    "zh-HK": "放大軀幹",
    "en": "Enlarge torso"
  },
  "k616f1b071fde": {
    "zh-HK": "保留前後兩格",
    "en": "Pin frame pair"
  },
  "k7600ef393ddc": {
    "zh-HK": "斜拍時虛線只供對照，不能代表不同跑道的終點平面。",
    "en": "The dashed guide cannot represent the finish in both lanes."
  },
  "kc6f1b33288f0": {
    "zh-HK": "每欄是同一位置在一個取樣時刻的窄條影像，按時間排列。沒有補格。",
    "en": "Each column is a narrow vertical strip from one recorded frame. No interpolated frames."
  },
  "kdbe8459a6c41": {
    "zh-HK": "白線左邊是終點前沿。兩條片段時間同步，均為教學模型。",
    "en": "The left edge of the white stripe is the finish. Both lanes share the same clock. Simulated race."
  },
  "k1de9b8c15d53": {
    "zh-HK": "判讀席",
    "en": "Judging desk"
  },
  "k9a488ec687d7": {
    "zh-HK": "場已核對",
    "en": "verified"
  },
  "k3c972114f1a1": {
    "zh-HK": "誰先衝線？",
    "en": "Who finished first?"
  },
  "k7846da0697b6": {
    "zh-HK": "先憑第一眼投票，再找出第一個軀幹到達的一格。",
    "en": "Vote at first sight, then find the first frame in which a torso reaches the line."
  },
  "k3b725e32e461": {
    "zh-HK": "同學一",
    "en": "Partner 1"
  },
  "k764738e5230b": {
    "zh-HK": "同學二",
    "en": "Partner 2"
  },
  "k7b3ed5276e19": {
    "zh-HK": "把握判讀準則",
    "en": "The deciding edge"
  },
  "k174e356236fc": {
    "zh-HK": "判斷軀幹最先觸及終點線前沿垂直面的一刻。頭、頸、手臂、腿、手和腳都不計。",
    "en": "Judge the first part of the torso to reach the vertical plane of the near edge. Exclude the head, neck and limbs."
  },
  "kc4e907d59ba3": {
    "zh-HK": "查看操作提示",
    "en": "How to investigate"
  },
  "k9e8b1077f43e": {
    "zh-HK": "返回正側面",
    "en": "Return to side view"
  },
  "k8bb42f58d426": {
    "zh-HK": "第 ",
    "en": "Frame "
  },
  "kefafaca0d4f0": {
    "zh-HK": " 格",
    "en": ""
  },
  "k8831cf3bf4ae": {
    "zh-HK": "只按這兩格，可以作出哪個判斷？",
    "en": "What conclusion do just these two frames support?"
  },
  "k55f5dc13e350": {
    "zh-HK": "重選",
    "en": "Retry"
  },
  "ka5a51f77de03": {
    "zh-HK": "下一場",
    "en": "Next heat"
  },
  "kb1c320ff712c": {
    "zh-HK": "核對判讀",
    "en": "Verify"
  },
  "kcdbd3ec7a5dc": {
    "zh-HK": "紀錄已收錄在判讀冊",
    "en": "Saved to decisions"
  },
  "k5074e35ed9f7": {
    "zh-HK": "從第一印象到判讀",
    "en": "First impressions and evidence"
  },
  "kf3360ad9dfb9": {
    "zh-HK": "返回跑道",
    "en": "Track"
  },
  "kd4f7abb49485": {
    "zh-HK": "兩人預測",
    "en": "Votes"
  },
  "k25110eff202c": {
    "zh-HK": "尚未核對",
    "en": "Unverified"
  },
  "k24f34bccba12": {
    "zh-HK": "重看證據",
    "en": "Review"
  },
  "k2780c89048ac": {
    "zh-HK": "挑戰這一場",
    "en": "Investigate"
  },
  "kd72ddc170019": {
    "zh-HK": "選擇場次",
    "en": "Choose a heat"
  },
  "k49b50a5415d3": {
    "zh-HK": "怎樣找出第一格？",
    "en": "Find the decisive sample"
  },
  "k6666ad97ddf5": {
    "zh-HK": "先看正側面，按「只看軀幹」。",
    "en": "Use Side and Torso only."
  },
  "k04afaf989c15": {
    "zh-HK": "用箭咀逐格查看。找出至少一個軀幹剛到達，而上一格兩人都未到達的畫面。",
    "en": "Step to a sample with at least one torso at the plane, immediately after a sample with neither."
  },
  "k97b11ff3dd77": {
    "zh-HK": "保留這兩格。若兩人都在同一個間隔內到達，這段錄像不能證明先後。",
    "en": "Pin this pair. If both arrive in one interval, the recording cannot separate them."
  },
  "k8912327bcc1d": {
    "zh-HK": "判讀紀錄",
    "en": "Decision"
  },
  "k543a2ca1ebce": {
    "zh-HK": "觀察草稿",
    "en": "Observation"
  },
  "k6bd3a604a6b9": {
    "zh-HK": "正側面　前後兩格",
    "en": "Side view · consecutive frames"
  },
  "k8e922807e567": {
    "zh-HK": "同學預測",
    "en": "First votes"
  },
  "k6d0b4e30c494": {
    "zh-HK": "判讀",
    "en": "Decision"
  },
  "k9726bbb4af14": {
    "zh-HK": "已核對",
    "en": "Verified"
  },
  "k9c7c53f8780b": {
    "zh-HK": "待核對",
    "en": "Open"
  },
  "k3e84fc834fd3": {
    "zh-HK": "依據",
    "en": "Evidence"
  },
  "k7f512e0818fc": {
    "zh-HK": "哪一格首次出現軀幹到達白線前沿？能否從這兩格確定先後？",
    "en": "Which sampled frame first shows a torso at the near edge? Can this pair separate the runners?"
  },
  "k15b68ea9f80e": {
    "zh-HK": "以軀幹到達終點線前沿的垂直面為準。頭、頸及四肢不計。",
    "en": "Use the torso at the vertical plane over the near edge. Ignore head, neck and limbs."
  },
  "k96849eef2d50": {
    "zh-HK": "原創教學模型，只供課堂研習。",
    "en": "Original teaching model for discussion."
  },
  "k78a957710df4": {
    "zh-HK": "兩人一組，一人先看鞋尖，一人只看軀幹。把不同的第一印象變成可核對的判讀。",
    "en": "In pairs, attend to the feet or the torso first. Test your initial impressions against consecutive frames."
  },
  "kece8b5a0eb9b": {
    "zh-HK": "第一眼",
    "en": "First impressions"
  },
  "k7c2e49dcd359": {
    "zh-HK": "不加提示重播，再各自投票。斜拍中的虛線與跑道是否對齊？",
    "en": "Replay once before voting. Is the dashed guide aligned with each lane?"
  },
  "k4c220f7977ff": {
    "zh-HK": "核對",
    "en": "Inspect"
  },
  "k66e07e821164": {
    "zh-HK": "回到正側面，逐格找出第一個軀幹到達的時刻。保留前後兩格，再選擇判斷。",
    "en": "Return to the side view. Find the first sample of torso contact. Pin it with its predecessor and judge."
  },
  "kbbe00ecb2cdd": {
    "zh-HK": "反例",
    "en": "Counterexample"
  },
  "k482fb6cc0085": {
    "zh-HK": "換到第三場，看看低幀率失去了甚麼資料。窄帶回看只排列各取樣時刻的終點附近影像，沒有增添時間精度。",
    "en": "Try heat three. How does low sampling limit the evidence? The strip view uses only the recorded samples."
  },
  "k50c6a6133aba": {
    "zh-HK": "跑手及場地為教學模型。軀幹以運動衣範圍示意。片段時間是相對時間。正式判決由合資格裁判及比賽設備處理。",
    "en": "Illustrated runners and tracks. The vest represents the torso, and the time is relative. Official decisions require authorised judging and timing equipment."
  },
  "k760d3d7ac4d4": {
    "zh-HK": "終點重播",
    "en": "Replay"
  },
  "k031f20e1209b": {
    "zh-HK": "判讀冊",
    "en": "Decisions"
  },
  "kb63e32a13bd8": {
    "zh-HK": "自備影片",
    "en": "Your clip"
  }
}

// The two languages of the shared desk and the authored task prompts.
export const dd365Texts = {
  'zh-HK': {
    graphics: '繪圖方式',
    flat: '另開輕量版',
    depth: '另開立體版',
    alternate: '從示例開始，本頁保留。立體效果視裝置的圖像處理能力而定。',
    flatOn: '正在使用輕量繪圖。學習任務及計算方式維持不變。',
    chapters: '章節',
    back: '返回作品目錄',
    about: '作品資料',
    native: '顯示原有工具列',
    nativeOff: '收起原有工具列',
    home: '活動',
    common: '課堂工具',
    actions: '學科操作',
    undo: '復原',
    redo: '重做',
    restart: '另開一次活動',
    retry: '重新開始',
    retryBody: '另開一頁由示例開始，本頁的進度會保留至關閉為止。',
    fresh: '開啟新分頁',
    cancel: '取消',
    disabled: '目前沒有可以復原的步驟。',
    original: '原有工具',
    files: '檔案',
    desk: '教學',
    close: '關閉',
    return: '返回活動',
    done: '完成',
    lang: '切換課堂工具語言至英文',
    language: 'EN',
    frameOnly: '課堂工具已切換為繁體中文，原有教材保留原文。',
    fullLang: '已切換至繁體中文。',
    room: '教師桌',
    plan: '備課',
    send: '派題',
    review: '看回應',
    team1: '個人',
    team2: '二人一組',
    team3: '小組',
    length: '課堂時間',
    minutes: '分鐘',
    timed: '建議時間',
    step0: '想一想',
    step1: '動手做',
    step2: '說明發現',
    step: '步驟',
    next: '下一步',
    prev: '上一步',
    board: '投影題目',
    boardNow: '在本頁投影',
    second: '另開投影視窗',
    otherWindow: '投影視窗已開啟。請只分享題目視窗。',
    focus: '顯示投影視窗',
    end: '結束投影',
    hide: '遮蓋題目',
    reveal: '顯示題目',
    covered: '已暫停投影',
    free: '請看老師示範',
    start: '開始計時',
    pause: '暫停計時',
    clearTime: '重新計時',
    timeEnd: '時間到',
    pen: '畫筆',
    rubber: '清除筆畫',
    hideToolbar: '隱藏工具列',
    view: '檢視',
    question: '本節問題',
    penHint: '在題目上畫線，或點選起點和終點。切換步驟後可返回查看。',
    presentHint: '投影只顯示預設題目和課堂筆畫。請在返回教學頁前停止分享螢幕。',
    blocked: '視窗未能開啟。請選「在本頁投影」。',
    onPage: '結束後返回本頁活動。',
    showWork: '示範目前作品',
    showWorkHint: '這會顯示作品現有內容。請先檢查姓名、相片和答案。',
    nativeGuide: '原有教學指引',
    more: '教學提示與資料',
    expected: '學習成果',
    check: '課前留意',
    choose: '選擇開場步驟',
    handout: '下載任務紙',
    print: '列印或另存 PDF',
    assignBody: '學生開啟後會看見所選步驟，然後進入相同的活動示例。',
    link: '複製題目連結',
    qr: '學生題目二維碼',
    noLink: '這個版本只在本機使用。請投影題目或下載任務紙交給學生。',
    noState: '連結只包含預設步驟，不會傳送目前作品、姓名或答案。學生仍須有權使用學校入口。',
    copied: '已複製題目連結。',
    selectLink: '請複製已選取的網址。',
    openTask: '開始活動',
    safety: '不含作答資料',
    taskHint: '活動後，在「檔案」開啟「學習卡」，寫下自己的發現。',
    filesTitle: '作品與學習卡',
    work: '目前作品',
    continue: '繼續編輯',
    save: '下載工作檔',
    open: '開啟工作檔',
    solo: '課堂紀錄',
    card: '學習卡',
    cardHint: '寫下觀察，下載後交給老師。',
    fileHint: '工作檔和學習卡用途不同。離開前請另存所需檔案。',
    noFile: '目前畫面可另存學習卡。',
    tip: '只保留在這個分頁，不會自動交給老師。',
    safe: '毋須填寫姓名。請避免寫入個人資料。',
    a0: '我的想法',
    a1: '我做了甚麼',
    a2: '我的證據',
    ph0: '我原先認為……',
    ph1: '我改動了……',
    ph2: '我觀察到……因此……',
    openCard: '開啟學習卡',
    downloadCard: '下載學習卡',
    printCard: '列印學習卡',
    workCard: '交給老師的檔案為 .dd365card。原有作品請另存工作檔。',
    nothing: '請先寫下一項觀察。',
    wrong: '這份學習卡不適用。請核對作品編號、活動和檔案內容。',
    replace: '用檔案取代現有學習卡？',
    replaceHint: '目前這張學習卡的內容將會被取代，課堂作品維持不變。',
    confirm: '確認取代',
    ready: '已建立下載，請檢查下載資料夾。',
    opened: '已開啟本作品的學習卡。',
    reviewTitle: '比較同一題的回應',
    collect: '開啟學生學習卡',
    moreCards: '加入學習卡',
    how: '請學生從「檔案」下載學習卡，經學校原有渠道交回。可一次選取多份檔案，在本機並排閱讀。',
    accepts: '只讀取本活動的 .dd365card，每次課堂最多 50 份。關閉分頁後清除。',
    loaded: '已讀取',
    omit: '未能加入',
    badGroup: '只接受本活動的有效學習卡。請核對檔案、大小和數量。',
    clearGroup: '清除這批回應',
    areYouSure: '從本頁清除全部回應？',
    stillThere: '原來下載的檔案不會刪除。',
    clear: '清除',
    blank: '未填寫',
    side: '選兩份並排閱讀',
    response: '學習卡',
    prevCard: '上一份',
    nextCard: '下一份',
    error: '這個操作暫時未能使用，請查看原有工具。',
    challenge: '課堂任務紙',
    demo: '放大示範',
    stop: '停止',
    status: '投影中',
    notice: '資料只在本機處理',
    guide: '操作說明',
    shortcuts: '投影時可用左右鍵轉頁、空白鍵計時、P 鍵畫線、Esc 鍵離開。',
    fileClass: '下載及分享',
    report: '學習卡摘要',
    take: '用此步驟開始',
    join: '學生預覽',
    manual: '返回教師桌',
    nativeTip: '學科工具可在原有工作區使用。',
    mode: '顯示選項',
    tag: '課堂',
  },
  en: {
    graphics: 'Rendering',
    flat: 'Open a lighter view',
    depth: 'Open the 3D view',
    alternate: 'The example opens in a new tab. The current tab stays open. 3D depends on device support.',
    flatOn: 'The lighter view keeps the same task and calculations.',
    chapters: 'Chapters',
    back: 'Back to the collection',
    about: 'About this activity',
    native: 'Show original toolbar',
    nativeOff: 'Hide original toolbar',
    home: 'Activity',
    common: 'Class tools',
    actions: 'Activity controls',
    undo: 'Undo',
    redo: 'Redo',
    restart: 'Open a fresh activity',
    retry: 'Start over',
    retryBody: 'A fresh example will open in a new tab. Work in this tab stays here until you close it.',
    fresh: 'Open in a new tab',
    cancel: 'Cancel',
    disabled: 'There is nothing to undo yet.',
    original: 'Original tools',
    files: 'Files',
    desk: 'Teach',
    close: 'Close',
    return: 'Back to activity',
    done: 'Done',
    lang: 'Switch class tools to Traditional Chinese',
    language: '繁',
    frameOnly: 'Class tools are now in English. The lesson retains its original language.',
    fullLang: 'Switched to English.',
    room: 'Teacher desk',
    plan: 'Plan',
    send: 'Assign',
    review: 'Review',
    team1: 'Individual',
    team2: 'Pairs',
    team3: 'Groups',
    length: 'Lesson time',
    minutes: 'min',
    timed: 'Suggested time',
    step0: 'Think',
    step1: 'Try',
    step2: 'Explain',
    step: 'Step',
    next: 'Next',
    prev: 'Back',
    board: 'Present',
    boardNow: 'Present here',
    second: 'Open board window',
    otherWindow: 'Board open. Share only the question window.',
    focus: 'Show board window',
    end: 'End presentation',
    hide: 'Cover',
    reveal: 'Reveal',
    covered: 'Screen covered',
    free: 'Watch the demonstration',
    start: 'Start timer',
    pause: 'Pause timer',
    clearTime: 'Restart timer',
    timeEnd: 'Time is up',
    pen: 'Pen',
    rubber: 'Clear marks',
    hideToolbar: 'Hide tools',
    view: 'View',
    question: 'Lesson question',
    penHint: 'Draw, or tap two endpoints. Your marks stay with this step.',
    presentHint: 'The board shows preset prompts and marks only. Stop sharing before you return to the desk.',
    blocked: 'Window unavailable. Choose Present here.',
    onPage: 'Return to this activity after presenting.',
    showWork: 'Show current work',
    showWorkHint: 'The current work will be visible. Check names, photos and answers first.',
    nativeGuide: 'Activity guide',
    more: 'Notes and sources',
    expected: 'Outcome',
    check: 'Before class',
    choose: 'Start at',
    handout: 'Save task sheet',
    print: 'Print or save PDF',
    assignBody: 'Students see the chosen prompt, then enter the same example.',
    link: 'Copy task link',
    qr: 'Student task QR code',
    noLink: 'This version is local. Present the prompt or give students the task sheet.',
    noState:
      'Links contain a preset step only. No session, names or answers are sent. Students need access to the site.',
    copied: 'Link copied.',
    selectLink: 'Copy the selected address.',
    openTask: 'Start activity',
    safety: 'No responses included',
    taskHint: 'After the activity, open Response card in Files to record a finding.',
    filesTitle: 'Work and responses',
    work: 'Current work',
    continue: 'Keep editing',
    save: 'Save project',
    open: 'Open project',
    solo: 'Class record',
    card: 'Response card',
    cardHint: 'Record a finding and give the file to your teacher.',
    fileHint: 'Projects and response cards are separate. Save what you need before leaving.',
    noFile: 'Save a response card for this activity.',
    tip: 'Kept in this tab only. Nothing is sent automatically.',
    safe: 'No name needed. Leave out personal details.',
    a0: 'My prediction',
    a1: 'What I tried',
    a2: 'My evidence',
    ph0: 'At first I thought…',
    ph1: 'I changed…',
    ph2: 'I noticed… so…',
    openCard: 'Open response',
    downloadCard: 'Save response',
    printCard: 'Print response',
    workCard: 'Give the .dd365card file to your teacher. Save the project separately.',
    nothing: 'Add one observation first.',
    wrong: 'This card cannot be used here. Check the activity and the file.',
    replace: 'Replace this response with the selected file?',
    replaceHint: 'Only the response card will be replaced. Your activity stays intact.',
    confirm: 'Replace',
    ready: 'Download started. Check your Downloads.',
    opened: 'Response card opened.',
    reviewTitle: 'Compare responses',
    collect: 'Open student cards',
    moreCards: 'Add cards',
    how: 'Students save a card in Files and hand it in through your existing channel. Select several files to compare them here.',
    accepts: 'Only .dd365card files for this activity. Up to 50 in this tab. Closing the tab clears the list.',
    loaded: 'Loaded',
    omit: 'Skipped',
    badGroup: 'Check the activity, file size and the 50-card limit.',
    clearGroup: 'Clear these cards',
    areYouSure: 'Remove all responses from this tab?',
    stillThere: 'Your downloaded files will be untouched.',
    clear: 'Clear',
    blank: 'No response',
    side: 'Choose two to compare',
    response: 'Response',
    prevCard: 'Previous card',
    nextCard: 'Next card',
    error: 'This action is unavailable. Check the original toolbar.',
    challenge: 'Task sheet',
    demo: 'Enlarge activity',
    stop: 'Stop',
    status: 'Presenting',
    notice: 'Processed on this device',
    guide: 'Controls',
    shortcuts: 'On the board, use arrows to step, Space for the timer, P to mark and Esc to exit.',
    fileClass: 'Download and share',
    report: 'Response summary',
    take: 'Use this step',
    join: 'Preview as a student',
    manual: 'Return to desk',
    nativeTip: 'Use subject tools on the original stage.',
    mode: 'Display options',
    tag: 'Class',
  },
}
export const dd365Lessons = {
  main: {
    id: '016',
    view: 'main',
    slug: 'finish-line',
    area: 'explore',
    subject: {
      'zh-HK': '體育',
      en: 'Physical education',
    },
    team: 2,
    doIt: {
      'zh-HK': '兩人先各自判斷。逐格比較兩個鏡頭，停在軀幹最接近終點線的一格。',
      en: 'Make independent calls. Step through both angles and stop when the torso is closest to the line.',
    },
    explain: {
      'zh-HK': '哪一格足以支持你的判斷？如果仍然不能判定，還欠甚麼？',
      en: 'Which frame supports your call? If it is inconclusive, what is missing?',
    },
    expect: {
      'zh-HK': '一張記有格數和判斷依據的圖卡',
      en: 'A decision card with a frame reference',
    },
    limit: {
      'zh-HK': '一般影片的角度和每秒格數有限。課堂判讀不能代替正式賽事裁決。',
      en: 'Ordinary cameras have limited angles and frame rates. This is a classroom exercise.',
    },
    title: {
      'zh-HK': '衝線的一刻',
      en: 'At the Finish Line',
    },
    ask: {
      'zh-HK': '鞋尖先到，誰才贏了這一場？',
      en: 'Who wins if the first shoe belongs to the other runner?',
    },
    start: '',
    dark: true,
    accent: '#973526',
    feature: false,
  },
}

export const dd365Files = {
  main_primary_1: {
    'zh-HK': '匯出圖卡與列印',
    en: 'Export or print a card',
  },
}
