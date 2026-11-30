import React from 'react';
import type { TournamentSettings } from '../types';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: TournamentSettings;
}

export const RulesModal: React.FC<RulesModalProps> = ({ isOpen, onClose, settings }) => {
  if (!isOpen) return null;

  const rulesFormatText = settings.gamesPerMatch === 4
    ? (settings.fourGameDeuceMode === 'extend-to-5'
      ? '比賽採4局NO-AD制，先達4局獲勝；若3:3則延長至先達5局'
      : '比賽採4局NO-AD制，先達4局獲勝；若3:3則Tie-break搶7決勝')
    : `比賽採${settings.gamesPerMatch}局NO-AD制，${settings.gamesPerMatch - 1}:${settings.gamesPerMatch - 1}時Tie-break搶7`;
  const activeRules = [
    settings.point1LevelAConstraint ? '第1點為 A 級男雙' : '',
    settings.points2To4AgeAscendingConstraint
      ? '兩人歲數總和需遞增（前面的規則優先）'
      : '',
    settings.point5WomenOrMixedConstraint ? `第${settings.pointsPerRound}點為女雙（不足兩位女性可混雙）` : '',
  ].filter(Boolean).join('；') || '目前未啟用特殊配對規則';

  const handleExportPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const content = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>錦和網球賽事系統 - 操作手冊</title>
        <style>
          @page { margin: 2cm; }
          body { font-family: "Microsoft JhengHei", "微軟正黑體", sans-serif; line-height: 1.6; color: #333; }
          h1 { color: #667eea; text-align: center; border-bottom: 3px solid #667eea; padding-bottom: 1rem; }
          h2 { color: #667eea; margin-top: 2rem; border-bottom: 2px solid #667eea; padding-bottom: 0.5rem; }
          ul { margin: 0.5rem 0; padding-left: 2rem; }
          li { margin: 0.5rem 0; }
          .sub-rule { display: block; color: #666; font-size: 0.9rem; margin-top: 0.25rem; margin-left: 1rem; }
          strong { color: #667eea; }
        </style>
      </head>
      <body>
        <h1>🎾 錦和網球賽事系統 - 操作手冊</h1>
        
        <h2>🏆 內部賽說明</h2>
        <ul>
          <li><strong>內部賽模式（4隊循環賽）：</strong><br/>
              <span class="sub-rule">適用於俱樂部內部4隊的完整循環比賽</span>
              <span class="sub-rule">依賽事設定選擇是否啟用年齡遞增、A級男雙及混雙/女雙規則</span>
              <span class="sub-rule">3輪時每隊與其他三隊各打一次</span>
          </li>
        </ul>

        <h2>📊 Excel 排名與自動分組</h2>
        <ul>
          <li>提供「排序」或「共識」欄位時，每位選手須填數字；兩欄都存在時使用「排序」。數字由小到大排序，相同數字依原始列順序。</li>
          <li>每四人隨機分至甲、乙、丙、丁各一人。排名分組優先於原隊伍、分組標籤、性別和原技術等級。</li>
          <li>排序後每四人依序設定為 A1、A2、B1、B2、B3、B4、B5、C1、C2、D1、D2；第45人起為 D2。</li>
          <li>沒有排名欄位時，保留指定隊伍及有效領隊標籤，其餘選手依技術等級分組。</li>
        </ul>
        
        <h2>📥 如何匯入選手資料</h2>
        <ul>
          <li><strong>方式一：手動新增</strong><br/>
              <span class="sub-rule">在「選手管理」頁面填寫表單，包含姓名、年齡、性別、技術等級、隊伍、分組標籤</span>
          </li>
          <li><strong>方式二：Excel匯入</strong><br/>
              <span class="sub-rule">準備Excel檔案，包含欄位：姓名、年齡（或年次）、性別、技術等級、隊伍、分組標籤</span>
              <span class="sub-rule">點擊「匯入」→ 選擇「Excel」→ 選擇檔案</span>
          </li>
          <li><strong>年齡格式支援：</strong>可使用「年齡」或「年次」（民國年）<br/>
              <span class="sub-rule">年齡：直接填寫實際年齡（如：45）</span>
              <span class="sub-rule">年次：填寫民國出生年（如：68 表示民國68年生）</span>
          </li>
        </ul>

        <h2>👤 選手資料欄位說明</h2>
        <ul>
          <li><strong>必填欄位：</strong><br/>
              <span class="sub-rule">姓名：選手全名</span>
              <span class="sub-rule">年齡/年次：用於配對排序和規則檢查</span>
              <span class="sub-rule">性別：男/女（用於混雙/女雙規則）</span>
          </li>
          <li><strong>選填欄位（可留白）：</strong><br/>
              <span class="sub-rule">技術等級：A1～D4，包含 B5（A1最高、D4最低）- 預設為B2</span>
              <span class="sub-rule">隊伍：甲隊、乙隊、丙隊、丁隊</span>
              <span class="sub-rule">分組標籤：用於標識特殊角色（如：A1、B2等）</span>
          </li>
        </ul>

        <h2>🏷️ 分組標籤使用說明</h2>
        <ul>
          <li><strong>自動指定隊伍的標籤：</strong>A1、A2 → 甲隊；B1、B2 → 乙隊；C1、C2 → 丙隊；D1、D2 → 丁隊。<br/>
              <span class="sub-rule">有排名欄位或已指定隊伍時，標籤不決定隊伍。其他標籤僅供識別。</span>
          </li>
          <li><strong>常見用途：</strong><br/>
              <span class="sub-rule">A1/B1/C1/D1：各隊隊長或第一種子選手</span>
              <span class="sub-rule">A2/B2/C2/D2：各隊副隊長或第二種子選手</span>
          </li>
            <li><strong>自動配對考量：</strong>系統會優先使用<strong>技術等級（A1～D4）</strong>進行配對平衡<br/>
              <span class="sub-rule">賽程配對使用技術等級；分組標籤另用於指定隊伍與識別</span>
          </li>
        </ul>

          <h2>⭐ 技術等級定義（A1～D4）</h2>
        <ul>
            <li><strong>A級（最佳）：</strong>A1 &gt; A2 &gt; A3 &gt; A4<br/>
              <span class="sub-rule">能穩定發揮、戰術執行力強</span>
          </li>
            <li><strong>B級（良好）：</strong>B1 &gt; B2 &gt; B3 &gt; B4 &gt; B5<br/>
              <span class="sub-rule">一般選手水準，可穩定比賽（預設 B2）</span>
          </li>
            <li><strong>C級（不错）：</strong>C1 &gt; C2 &gt; C3 &gt; C4<br/>
              <span class="sub-rule">新手或較少比賽經驗者</span>
          </li>
            <li><strong>D級（入門）：</strong>D1 &gt; D2 &gt; D3 &gt; D4</li>
          <li><strong>系統用途：</strong>用於自動配對時的技術平衡<br/>
              <span class="sub-rule">確保各點配對實力相近，提升比賽公平性</span>
          </li>
        </ul>

        <h2>🎯 賽事設定建議</h2>
        <ul>
          <li><strong>每隊人數：</strong>建議10-12人<br/>
              <span class="sub-rule">確保每位選手都有足夠出賽機會</span>
          </li>
          <li><strong>總輪數：</strong>預設3輪（甲乙、丙丁、甲丙對戰）<br/>
              <span class="sub-rule">每隊與其他三隊各打一次</span>
          </li>
          <li><strong>每輪點數：</strong>建議5點<br/>
              <span class="sub-rule">特殊配對規則可在賽事設定中個別開啟</span>
          </li>
          <li><strong>點數規則說明：</strong>啟用年齡遞增及最後一點女雙／混雙時<br/>
              <span class="sub-rule">例如：3點制（前2點年齡遞增，第3點混雙/女雙）</span>
              <span class="sub-rule">例如：5點制（前4點年齡遞增，第5點混雙/女雙）</span>
              <span class="sub-rule">例如：7點制（前6點年齡遞增，第7點混雙/女雙）</span>
          </li>
          <li><strong>最少出賽：</strong>系統依總位置數及選手人數計算目標<br/>
              <span class="sub-rule">實際排程需視選手及啟用的規則而定</span>
          </li>
        </ul>

        <h2>⚙️ 自動配對與手動配對</h2>
        <ul>
          <li><strong>自動配對：</strong>系統根據規則自動生成賽程<br/>
              <span class="sub-rule">依已啟用規則排程；請確認生成的比賽數量與配對</span>
              <span class="sub-rule">年齡遞增的優先權較低；無法符合時會顯示未遞增的配對，請檢查。</span>
          </li>
          <li><strong>手動配對：</strong>自行安排每場比賽配對<br/>
              <span class="sub-rule">適合有特殊需求或想精確控制配對</span>
              <span class="sub-rule">系統會檢查並提示違反規則的配對</span>
          </li>
          <li><strong>模板功能：</strong>可儲存/載入配對模板<br/>
              <span class="sub-rule">方便下次比賽快速套用相似配對</span>
          </li>
        </ul>

        <h2>🎾 比賽規則重點</h2>
        <ul>
          <li>目前 ${settings.pointsPerRound} 點雙打；${activeRules}</li>
          <li>每位選手的出賽目標：${settings.minMatchesPerPlayer}場</li>
          <li>${rulesFormatText}</li>
          </ul>

          <h2>🏆 即時排名計分系統</h2>
          <ul>
            <li><strong>排名依據（優先順序）：</strong><br/>
                <span class="sub-rule"><strong>1. 勝盤數 (主KPI)：</strong>每場對陣中，贏得更多點數的隊伍獲得1勝盤</span>
                <span class="sub-rule"><strong>2. 淨勝局：</strong>總勝局數減去總失局數</span>
                <span class="sub-rule"><strong>3. 總勝局：</strong>所有比賽中贏得的局數</span>
                <span class="sub-rule"><strong>4. 積分：</strong>勝場得3分（次要參考）</span>
            </li>
            <li><strong>勝盤數說明：</strong><br/>
                <span class="sub-rule">範例：甲隊 vs 乙隊，5點比賽中甲隊贏4點，乙隊贏1點</span>
                <span class="sub-rule">→ 甲隊：勝盤數+1，敗盤數+0</span>
                <span class="sub-rule">→ 乙隊：勝盤數+0，敗盤數+1</span>
            </li>
            <li><strong>舉例：</strong><br/>
                <span class="sub-rule">3輪循環賽（甲 vs 乙、丙、丁）：最多可獲得3勝盤</span>
                <span class="sub-rule">團隊勝盤多者排名靠前，確保公平競爭</span>
        </ul>

        <h2>🧾 匯出收據功能</h2>
        <ul>

          <li><strong>收據格式：</strong>支援PDF列印或Excel匯出<br/>
              <span class="sub-rule">PDF：信用卡大小，每頁10張（2x5排列）</span>
              <span class="sub-rule">Excel：每頁6張（2x3排列），方便後續編輯</span>
          </li>
          <li><strong>自訂資訊：</strong>可設定年份、賽事名稱、地點等</li>
        </ul>

        <h2>💾 資料備份與還原</h2>
        <ul>
          <li>使用「完整備份」下載 JSON，保存選手、比賽及設定；使用「還原完整備份」載入。</li>
          <li>選手名單可用 Excel 匯出及匯入。比賽資料還原請使用 JSON 或完整備份，Excel 比賽匯入不支援。</li>
        </ul>
        <h2>🏆 一球大滿貫備份</h2>
        <ul><li>使用「儲存可還原存檔」保存完整選手資料、賽程及結果，之後可由「還原賽事存檔或第 1 輪對陣表」載入。</li>
          <li>舊版第1輪對陣表可還原原有對陣及部分結果，但未保存的年齡、性別和技術等級會使用預設值。若第1輪已全部完成，或需還原其他輪次及完整歷史，請使用完整存檔。</li></ul>

        <script>
          window.onload = () => {
            setTimeout(() => {
              window.print();
            }, 500);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>� 系統操作手冊</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        
        <div className="modal-body">
          <div className="rules-content">
            
            <div className="rule-section">
              <h4>🏆 內部賽說明</h4>
              <ul>
                <li><strong>內部賽模式（4隊循環賽）：</strong><br/>
                    <span className="sub-rule">適用於俱樂部內部4隊的完整循環比賽</span>
                    <span className="sub-rule">依賽事設定選擇是否啟用年齡遞增、A級男雙及混雙/女雙規則</span>
                    <span className="sub-rule">3輪時每隊與其他三隊各打一次</span>
                </li>
              </ul>
            </div>

            <div className="rule-section">
              <h4>📊 Excel 排名與自動分組</h4>
              <ul>
                <li>提供「排序」或「共識」欄位時，每位選手須填數字；兩欄都存在時使用「排序」。數字由小到大排序，相同數字依原始列順序。</li>
                <li>每四人隨機分至甲、乙、丙、丁各一人。排名分組優先於原隊伍、分組標籤、性別和原技術等級。</li>
                <li>排序後每四人依序設定為 A1、A2、B1、B2、B3、B4、B5、C1、C2、D1、D2；第45人起為 D2。</li>
                <li>沒有排名欄位時，保留指定隊伍及有效領隊標籤，其餘選手依技術等級分組。</li>
              </ul>
            </div>
            
            <div className="rule-section">
              <h4>📥 如何匯入選手資料</h4>
              <ul>
                <li><strong>方式一：手動新增</strong><br/>
                    <span className="sub-rule">在「選手管理」頁面填寫表單，包含姓名、年齡、性別、技術等級、隊伍、分組標籤</span>
                </li>
                <li><strong>方式二：Excel匯入</strong><br/>
                    <span className="sub-rule">準備Excel檔案，包含欄位：姓名、年齡（或年次）、性別、技術等級、隊伍、分組標籤</span>
                    <span className="sub-rule">點擊「匯入」→ 選擇「Excel」→ 選擇檔案</span>
                </li>
                <li><strong>年齡格式支援：</strong>可使用「年齡」或「年次」（民國年）<br/>
                    <span className="sub-rule">年齡：直接填寫實際年齡（如：45）</span>
                    <span className="sub-rule">年次：填寫民國出生年（如：68 表示民國68年生）</span>
                </li>
              </ul>
            </div>

            <div className="rule-section">
              <h4>👤 選手資料欄位說明</h4>
              <ul>
                <li><strong>必填欄位：</strong><br/>
                    <span className="sub-rule">姓名：選手全名</span>
                    <span className="sub-rule">年齡/年次：用於配對排序和規則檢查</span>
                    <span className="sub-rule">性別：男/女（用於混雙/女雙規則）</span>
                </li>
                <li><strong>選填欄位（可留白）：</strong><br/>
                  <span className="sub-rule">技術等級：A1～D4，包含 B5（A1最高、D4最低）- 預設為B2</span>
                    <span className="sub-rule">隊伍：甲隊、乙隊、丙隊、丁隊</span>
                    <span className="sub-rule">分組標籤：用於標識特殊角色（如：A1、B2等）</span>
                </li>
              </ul>
            </div>

            <div className="rule-section">
              <h4>🏷️ 分組標籤使用說明</h4>
              <ul>
                <li><strong>自動指定隊伍的標籤：</strong>A1、A2 → 甲隊；B1、B2 → 乙隊；C1、C2 → 丙隊；D1、D2 → 丁隊。<br/>
                    <span className="sub-rule">有排名欄位或已指定隊伍時，標籤不決定隊伍。其他標籤僅供識別。</span>
                </li>
                <li><strong>常見用途：</strong><br/>
                    <span className="sub-rule">A1/B1/C1/D1：各隊隊長或第一種子選手</span>
                    <span className="sub-rule">A2/B2/C2/D2：各隊副隊長或第二種子選手</span>
                </li>
                <li><strong>自動配對考量：</strong>系統會優先使用<strong>技術等級（A1～D4）</strong>進行配對平衡
                </li>
              </ul>
            </div>

            <div className="rule-section">
              <h4>⭐ 技術等級定義（A1～D4）</h4>
              <ul>
                <li><strong>A級（最佳）：</strong>A1 &gt; A2 &gt; A3 &gt; A4<br/>
                    <span className="sub-rule">能穩定發揮、戰術執行力強</span>
                </li>
                <li><strong>B級（良好）：</strong>B1 &gt; B2 &gt; B3 &gt; B4 &gt; B5<br/>
                    <span className="sub-rule">一般選手水準，可穩定比賽（預設 B2）</span>
                </li>
                <li><strong>C級（不错）：</strong>C1 &gt; C2 &gt; C3 &gt; C4<br/>
                    <span className="sub-rule">新手或較少比賽經驗者</span>
                </li>
                <li><strong>D級（入門）：</strong>D1 &gt; D2 &gt; D3 &gt; D4</li>
                <li><strong>系統用途：</strong>用於自動配對時的技術平衡<br/>
                    <span className="sub-rule">確保各點配對實力相近，提升比賽公平性</span>
                </li>
              </ul>
            </div>

            <div className="rule-section">
              <h4>🎯 賽事設定建議</h4>
              <ul>
                <li><strong>每隊人數：</strong>建議10-12人<br/>
                    <span className="sub-rule">確保每位選手都有足夠出賽機會</span>
                </li>
                <li><strong>總輪數：</strong>預設3輪（甲乙、丙丁、甲丙對戰）<br/>
                    <span className="sub-rule">每隊與其他三隊各打一次</span>
                </li>
                <li><strong>每輪點數：</strong>建議5點<br/>
                    <span className="sub-rule">特殊配對規則可在賽事設定中個別開啟</span>
                </li>
                <li><strong>點數規則說明：</strong>啟用年齡遞增及最後一點女雙／混雙時<br/>
                    <span className="sub-rule">例如：3點制（前2點年齡遞增，第3點混雙/女雙）</span>
                    <span className="sub-rule">例如：5點制（前4點年齡遞增，第5點混雙/女雙）</span>
                    <span className="sub-rule">例如：7點制（前6點年齡遞增，第7點混雙/女雙）</span>
                </li>
                <li><strong>最少出賽：</strong>系統自動計算（根據總位置數 ÷ 總選手數）<br/>
                    <span className="sub-rule">實際排程需視選手及啟用的規則而定</span>
                </li>
              </ul>
            </div>

            <div className="rule-section">
              <h4>⚙️ 自動配對與手動配對</h4>
              <ul>
                <li><strong>自動配對：</strong>系統根據規則自動生成賽程<br/>
                    <span className="sub-rule">依已啟用規則排程；請確認生成的比賽數量與配對</span>
                    <span className="sub-rule">年齡遞增的優先權較低；無法符合時會顯示未遞增的配對，請檢查。</span>
                </li>
                <li><strong>手動配對：</strong>自行安排每場比賽配對<br/>
                    <span className="sub-rule">適合有特殊需求或想精確控制配對</span>
                    <span className="sub-rule">系統會檢查並提示違反規則的配對</span>
                </li>
                <li><strong>模板功能：</strong>可儲存/載入配對模板<br/>
                    <span className="sub-rule">方便下次比賽快速套用相似配對</span>
                </li>
              </ul>
            </div>

            <div className="rule-section">
              <h4>🎾 比賽規則重點</h4>
              <ul>
                <li>目前 {settings.pointsPerRound} 點雙打；{activeRules}</li>
                <li>每位選手的出賽目標：{settings.minMatchesPerPlayer}場</li>
                <li>{rulesFormatText}</li>
                </ul>
              </div>

              <div className="rule-section">
                <h4>🏆 即時排名計分系統</h4>
                <ul>
                  <li><strong>排名依據（優先順序）：</strong><br/>
                      <span className="sub-rule"><strong>1. 勝盤數 (主KPI)：</strong>每場對陣中，贏得更多點數的隊伍獲得1勝盤</span>
                      <span className="sub-rule"><strong>2. 淨勝局：</strong>總勝局數減去總失局數</span>
                      <span className="sub-rule"><strong>3. 總勝局：</strong>所有比賽中贏得的局數</span>
                      <span className="sub-rule"><strong>4. 積分：</strong>勝場得3分（次要參考）</span>
                  </li>
                  <li><strong>勝盤數說明：</strong><br/>
                      <span className="sub-rule">範例：甲隊 vs 乙隊，5點比賽中甲隊贏4點，乙隊贏1點</span>
                      <span className="sub-rule">→ 甲隊：勝盤數+1，敗盤數+0</span>
                      <span className="sub-rule">→ 乙隊：勝盤數+0，敗盤數+1</span>
                  </li>
                  <li><strong>舉例：</strong><br/>
                      <span className="sub-rule">3輪循環賽（甲 vs 乙、丙、丁）：最多可獲得3勝盤</span>
                      <span className="sub-rule">團隊勝盤多者排名靠前，確保公平競爭</span>
                  </li>
              </ul>
            </div>

            <div className="rule-section">
              <h4>🧾 匯出收據功能</h4>
              <ul>

                <li><strong>收據格式：</strong>支援PDF列印或Excel匯出<br/>
                    <span className="sub-rule">PDF：信用卡大小，每頁10張（2x5排列）</span>
                    <span className="sub-rule">Excel：每頁6張（2x3排列），方便後續編輯</span>
                </li>
                <li><strong>自訂資訊：</strong>可設定年份、賽事名稱、地點等</li>
              </ul>
            </div>

            <div className="rule-section">
              <h4>💾 資料備份與還原</h4>
              <ul>
                <li>使用「完整備份」下載 JSON，保存選手、比賽及設定；使用「還原完整備份」載入。</li>
                <li>選手名單可用 Excel 匯出及匯入。比賽資料還原請使用 JSON 或完整備份，Excel 比賽匯入不支援。</li>
              </ul>
            </div>
            <div className="rule-section">
              <h4>🏆 一球大滿貫備份</h4>
              <ul>
                <li>使用「儲存可還原存檔」保存完整選手資料、賽程及結果，之後可由「還原賽事存檔或第 1 輪對陣表」載入。</li>
                <li>舊版第1輪對陣表可還原原有對陣及部分結果，但未保存的年齡、性別和技術等級會使用預設值。若第1輪已全部完成，或需還原其他輪次及完整歷史，請使用完整存檔。</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={handleExportPDF} style={{ marginRight: '0.5rem' }}>
            📄 匯出PDF
          </button>
          <button className="btn-primary" onClick={onClose}>
            了解
          </button>
        </div>
      </div>
    </div>
  );
};
