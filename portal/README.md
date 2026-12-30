# 宜中樹木碳匯調查讚｜角色入口
新增只負責導覽的靜態入口，正式學生、教師成人限定 AI TEST、免登入照片 GPS TEST 分流。無密碼、資料、金鑰、API、第三方追蹤或新增資料庫。教師端保留 Google 端和伺服器權限，並不因入口公開而放寬。照片 GPS TEST 與正式資料庫獨立，不混用；內部審核後台不出現在公開入口。
- index.html：獨立靜態來源
- Code.gs：由相同 HTML 包裝執行，無其他 RPC
- appsscript.json：不要求 OAuth scope

## 已部署（2026-12-30 16:21 Asia/Taipei）
公開入口：https://script.google.com/macros/s/AKfycbzlW2hL3IQOf0TgFf96ml_OH1mg24pbf2GlDRXdT1Wfognj7RMe_XXOH9AQq-L3ZIW-/exec
獨立 GAS 專案「樹木碳匯調查讚｜統一角色入口」，immutable deployment v1，execute as T231、access 所有人。來源從匿名 live response 的 userHtml 取回，獨立重建 Code.gs；manifest 僅為建議復原設定（未讀取正式 manifest）。匿名 HTTP 200，桌面實際點兩張身份卡都成功帶到正確表單；學生 v10 畫面無需登入、AI 按鈕停用、可儲存（舊合成驗收，不新增正式列），教師 v12 既有 T231 登入畫面與 AI 按鈕確認，未重跑 Gemini 或實寫資料，也未做其他教師實際登入。學生照片/GPS v13 TEST 獨立，教師 v14 管理審核入口不對外連結。舊網站、部署、權限、資料不變。原專案維持現有成人教師白名單，不因入口而放寬。手機 CSS 採單欄 620px 以下；本次未做 iPhone 真機。
