# NTU EDA 教師招生統計

台大電子工程學研究所 EDA 組教師招生資料的靜態統計網站。

## 網站

https://ning0331.github.io/ntu-eda-faculty-quota/

## 資料

資料來源：https://giee.ntu.edu.tw/tw/admissions/faculty-quota/

網站顯示資料查核時間。資料由 GitHub Actions 每小時自動查核，顯示最近成功更新的快照；剩餘名額由預計名額減已收人數計算，正式招生資訊以台大官方網站為準。

## 更新與部署

修改根目錄 `index.html` 後推送至 `main`，GitHub Pages 會自動重新部署。直接以瀏覽器開啟 `index.html` 即可本機預覽，不需安裝依賴。

## 每小時更新

GitHub Actions 於每小時第 17 分鐘抓取官方教師資料，驗證完整後儲存並部署。排程可能因 GitHub 負載延遲；抓取失敗時保留上次成功發布的資料與時間。可在 Actions 手動執行 Update EDA data and deploy。

