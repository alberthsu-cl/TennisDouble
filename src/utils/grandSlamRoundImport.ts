import * as XLSX from 'xlsx';
import type { Player } from '../types';

interface RestoredMatch {
  id: string;
  round: number;
  position: number;
  player1: Player;
  player2: Player | null;
  winner: Player | null;
  status: 'ready' | 'completed';
}

// Older shared round sheets do not contain the tournament's full history or player details.
export function restoreFirstRoundMatchups(workbook: XLSX.WorkBook) {
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) return null;
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
  if (!rows.length || !['場次', '選手甲', 'VS', '選手乙', '結果'].every(key => key in rows[0])) return null;
  if (!/^第\s*1\s*輪$/.test(sheetName)) {
    throw new Error('只能從舊版第 1 輪對陣表還原初始賽事；其他輪次請使用可還原賽事存檔。');
  }

  const players: Player[] = [];
  const names = new Set<string>();
  const byeIds = new Set<string>();
  const cleanName = (value: unknown) => String(value ?? '').replace(/\s*🏆\s*$/u, '').trim();
  const addPlayer = (name: string): Player => {
    if (!name || name === '輪空' || names.has(name)) throw new Error('對陣表的選手姓名缺失或重複，無法安全還原。');
    names.add(name);
    const player: Player = { id: `restored-player-${players.length + 1}`, name, age: 30, gender: '男', skillLevel: 'B2', matchesPlayed: 0 };
    players.push(player);
    return player;
  };

  const bracket: RestoredMatch[] = rows.map((row, position) => {
    const player1 = addPlayer(cleanName(row['選手甲']));
    const bye = String(row['VS']).trim() === '輪空';
    const player2Name = cleanName(row['選手乙']);
    if (bye && player2Name) throw new Error('輪空場次包含第二位選手，無法安全還原。');
    const player2 = bye ? null : addPlayer(player2Name);
    const result = String(row['結果']).trim();
    let winner: Player | null = null;
    if (bye) {
      if (result !== `${player1.name} 直接晉級`) throw new Error('輪空場次結果不明，無法安全還原。');
      winner = player1;
      byeIds.add(player1.id);
    } else if (result !== '待賽') {
      const match = /^晉級[：:]\s*(.+)$/.exec(result);
      const winnerName = match && cleanName(match[1]);
      winner = winnerName === player1.name ? player1 : winnerName === player2?.name ? player2 : null;
      if (!winner) throw new Error('對陣表的晉級結果不明，無法安全還原。');
    }
    return { id: `r1-m${position}`, round: 1, position, player1, player2, winner, status: winner ? 'completed' : 'ready' };
  });
  if (bracket.length > 1 && bracket.every(match => match.status === 'completed')) {
    throw new Error('此對陣表的第 1 輪已全部完成，缺少下一輪資訊；請使用完整賽事存檔還原。');
  }
  let totalRounds = 1;
  let remaining = bracket.length;
  while (remaining > 1) {
    remaining = Math.ceil(remaining / 2);
    totalRounds++;
  }
  return { players, bracket, totalRounds, byeIds };
}
