// Works out which games were new to you, from a BG Stats JSON export. No page code here.
(function (root) {
  const yearOf = d => /^\d{4}-\d{2}-\d{2}/.test(d || '') ? d.slice(0, 4) : null;

  // Two entries for the same BGG game (e.g. separate copies) count as one game.
  const keyOf = g => Number(g.bggId) > 0 ? 'bgg' + g.bggId : 'app' + (g.uuid || g.id);

  function check(data) {
    if (!data || !Array.isArray(data.plays) || !Array.isArray(data.games) || !Array.isArray(data.players))
      throw new Error('This is not a full BG Stats export. It needs games, players and plays.');
  }

  // Boils an export down to one record per game that `meId` has played.
  function summarize(data, meId) {
    check(data);
    const byId = new Map(data.games.map(g => [g.id, g]));
    const games = new Map();
    let undated = 0, notMine = 0, noPlayers = 0, plays = 0;
    const add = (ref, date, flagged) => {
      const g = byId.get(ref);
      if (!g) return;
      const key = keyOf(g);
      if (!games.has(key)) games.set(key, {
        key, name: g.name || g.bggName || 'Unnamed game', bggId: Number(g.bggId) || 0,
        year: g.bggYear || null, thumb: /^https:\/\//.test(g.urlThumb || '') ? g.urlThumb : '',
        // Some entries are both a base game and an expansion: those stay in the list.
        expansion: !!g.isExpansion && !g.isBaseGame, dates: [], flagged: [],
      });
      const rec = games.get(key);
      rec.dates.push(date);
      if (flagged) rec.flagged.push(date);
    };
    for (const p of data.plays) {
      const scores = p.playerScores || [];
      const mine = scores.find(s => s.playerRefId === meId);
      if (scores.length && !mine) { notMine++; continue; }
      if (!yearOf(p.playDate)) { undated++; continue; }
      if (!scores.length) noPlayers++; // nobody recorded: assume it was yours
      plays++;
      const date = p.playDate.slice(0, 10);
      add(p.gameRefId, date, !!(mine && mine.newPlayer));
      for (const e of p.expansionPlays || []) add(e.gameRefId, date, false);
    }
    const list = [...games.values()];
    for (const g of list) { g.dates.sort(); g.flagged.sort(); }
    const all = list.flatMap(g => g.dates).sort();
    return { games: list, plays, undated, notMine, noPlayers, since: all[0] || null,
             years: [...new Set(all.map(yearOf))].sort().reverse() };
  }

  // method: 'history' = first logged play is in `year`; 'flag' = you marked it ✨ that year; 'either'.
  function newIn(summary, year, method = 'history', expansions = false) {
    year = String(year);
    return summary.games.filter(g => expansions || !g.expansion).map(g => {
      const inYear = g.dates.filter(d => yearOf(d) === year);
      return { ...g, first: g.dates[0], plays: inYear.length,
               byHistory: yearOf(g.dates[0]) === year, byFlag: g.flagged.some(d => yearOf(d) === year) };
    }).filter(g => method === 'flag' ? g.byFlag : method === 'either' ? g.byFlag || g.byHistory : g.byHistory)
      .sort((a, b) => a.first < b.first ? -1 : a.first > b.first ? 1 : a.name.localeCompare(b.name));
  }

  root.NewToMe = { check, summarize, newIn };
})(typeof module === 'object' ? module.exports : window);
