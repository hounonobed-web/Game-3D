const SAVE_KEY = "roidudrift.save.v1";
const BOARD_KEY = "roidudrift.localboard.v1";

function readJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || "null") ?? fallback; }
  catch { return fallback; }
}
function writeJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (error) { console.warn("Sauvegarde locale indisponible", error); }
}

window.lib = {
  showGameParameters() {},
  saveUserGameState: async (state) => { writeJSON(SAVE_KEY, state); return { success: true }; },
  getUserGameState: async () => ({ success: true, state: readJSON(SAVE_KEY, null) }),
  deleteUserGameState: async () => { localStorage.removeItem(SAVE_KEY); return { success: true }; },
  addPlayerScoreToLeaderboard: async (score, numEntries = 10) => {
    const board = readJSON(BOARD_KEY, []);
    board.push({ username: "Pilote", score: Number(score) || 0, profilePicture: null, date: Date.now() });
    board.sort((a, b) => b.score - a.score);
    writeJSON(BOARD_KEY, board.slice(0, 100));
    return { success: true, entries: board.slice(0, numEntries), userRank: board.findIndex(x => x.date === board[board.length - 1]?.date) + 1 || null };
  },
  getTopNEntriesFromLeaderboard: async (numEntries = 10) => ({
    success: true,
    entries: readJSON(BOARD_KEY, []).sort((a, b) => b.score - a.score).slice(0, numEntries),
    userRank: null
  }),
  haptics: {
    play(pattern) { if (navigator.vibrate) navigator.vibrate(pattern === "success" ? [25, 35, 50] : 18); },
    start() { if (navigator.vibrate) navigator.vibrate(12); },
    stop() { if (navigator.vibrate) navigator.vibrate(0); }
  },
  async share(options = {}) {
    const data = { title: options.title || "Roi du Drift", text: options.text || "Viens jouer à Roi du Drift !" };
    if (navigator.share) { try { await navigator.share(data); return; } catch {} }
    try { await navigator.clipboard.writeText(data.text); } catch {}
  }
};
