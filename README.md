# 月汐食堂 · Moon Tide

[直接在瀏覽器試玩](https://yu-0312.github.io/moontide-game/) · [驗收報告](https://yu-0312.github.io/moontide-game/report.html) · [製作流程 skill](https://github.com/Yu-0312/build-verify-release)

以海港貓廚師為主角的單人 3D 短篇。這是一個獨立設計的瀏覽器遊戲，場景、模型、音效與配樂由程式產生。開啟同層的 [index.html](index.html) 即可在離線狀態遊玩，完整驗收見 [report.html](report.html)。

![月汐食堂料理畫面](evidence/kitchen.png)

本 repo 提供可玩的網頁版、原始碼、測試與截圖。沒有放入 iOS 簽章、Apple 帳號資料或 App Store 交付檔。遊戲原創內容 © 2026 Max Wang；第三方 Three.js 授權見 [THIRD-PARTY-LICENSE.txt](THIRD-PARTY-LICENSE.txt)。

## 第一輪怎麼玩

1. 在餐攤前按 E 或點「開始料理」。選扇貝和海苔，開火後決定上菜或自己吃。選擇上菜會解鎖海苔烤扇貝，取得 9 枚金幣。
2. 點金色的「夜鈴」走到右邊。花 8 枚升級煎鍋，保留提籃，按「開始夜巡」。白天不倒數，也能先逛島、試其他配方。
3. 夜巡時點地上的食材，或靠近後按 E 採集。按住 J 可連擊附近敵人，紅圈出現時用空白鍵閃避。按住觸控畫面右下角的鍋子也能連擊。
4. 點左邊「入庫」，等貓咪走到木箱。第一晚至少存一份，建議存三份，隔天能直接做菜。達標後點右邊「收工」。沒入庫的材料不會帶到隔天。
5. 第二、三晚各要入庫三份，第三晚還要打倒寄居蟹王。每晚 75 秒，達標後若撐到天亮也能回家。倒下會回到出發前，可以重整裝備或直接重試。

## 操作

| 功能 | 桌機 | 觸控 |
| --- | --- | --- |
| 移動 | WASD、方向鍵或點擊地面 | 左側搖桿或點地面 |
| 採集與互動 | E 或點食材、站點名稱 | 點場景物件或下方互動鈕 |
| 料理 | 1 到 4 選材料、E 開火、E 上菜或 F 自己吃 | 點選材料和動作 |
| 戰鬥 | 按住 J 連擊，空白鍵閃避 | 長按攻擊，閃電鍵閃避 |
| 食譜與暫停 | Tab 看食譜，Esc 暫停或關閉 | 右上角圖示 |
| 選單 | Tab 切換，Enter 確定 | 輕觸按鈕 |

每道菜由兩份食材組成，可重複選同一種。第一次上菜或吃掉後才記進圖鑑。自己吃的效果持續到當晚，後吃的菜會取代前一道。煎鍋強化近戰，提籃增加容量，提燈照明並減緩附近敵人。若雙手拿提籃和提燈，就用光束攻擊。

## 存檔和執行環境

需要支援 WebGL 2、開啟圖形加速的現代瀏覽器。音效由第一次互動啟動。遊戲不需要登入和連線，白天或通關時把進度存進目前瀏覽器的 localStorage。夜巡中重開會回到白天出發前。用不同瀏覽器、移動檔案、使用私密視窗或清除網站資料都可能令進度無法沿用。從壓縮檔遊玩請先解壓縮。手機若只開啟檔案預覽，請改用可執行 JavaScript 的瀏覽器。

## 重建及驗收

遊玩不需要安裝下列工具。要修改遊戲，請在本資料夾使用 Node.js 22 或更新版。測試過的本機使用 Node.js 24、Chrome 和 Three.js r180。建置流程會把程式、樣式與 Three.js 授權一起封裝到 index.html。

```sh
npm ci
npm run build
npm test
npm run test:mutations
npx playwright install chromium
npm run test:browser
```

瀏覽器腳本預設使用 Playwright 的 Chromium，未安裝時在 macOS 可改用已安裝的 Chrome。也可用 CHROME_PATH 指定可執行檔。桌機測試使用 1100 × 720，觸控使用 390 × 844。截圖存到 evidence 資料夾，設定 QA_DIR 可以改變輸出位置。故障注入測試會建立暫存副本，結束時只移除該副本。

## 檔案分工

- src/game.js 負責日夜、物品、裝備、戰鬥與結局。
- src/main.js 負責鍵盤、觸控、介面、存檔及遊戲主迴圈。
- src/view.js、src/island.js、src/stall.js 和 src/actors.js 負責鏡頭、島嶼、餐攤、角色與動畫。
- src/icons.js、src/style.css 和 src/sound.js 負責圖示、排版、配樂與音效。
- test/rules.test.js、test/mutations.mjs、test/play.mjs 和 test/touch.mjs 分別驗證規則、測試能否攔截錯誤、瀏覽器通關和觸控操作。
- 第三方程式庫 Three.js 的授權可見 THIRD-PARTY-LICENSE.txt。
