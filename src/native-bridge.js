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
  deleteUserGameState: async () => {
    try { localStorage.removeItem(SAVE_KEY); return { success: true }; }
    catch (error) { console.warn("Suppression de sauvegarde impossible", error); return { success: false }; }
  },
  addPlayerScoreToLeaderboard: async (score, numEntries = 10) => {
    const stored = readJSON(BOARD_KEY, []);
    const board = Array.isArray(stored) ? stored : [];
    const entry = { username: "Pilote", score: Math.max(0, Number(score) || 0), profilePicture: null, date: Date.now() };
    board.push(entry);
    // À score égal, le résultat le plus récent passe devant.
    board.sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0) || (Number(b.date) || 0) - (Number(a.date) || 0));
    const ranked = board.slice(0, 100);
    writeJSON(BOARD_KEY, ranked);
    const position = ranked.indexOf(entry);
    return {
      success: true,
      entries: ranked.slice(0, Math.max(1, Number(numEntries) || 10)),
      userRank: position >= 0 ? position + 1 : null
    };
  },
  getTopNEntriesFromLeaderboard: async (numEntries = 10) => {
    const stored = readJSON(BOARD_KEY, []);
    const board = Array.isArray(stored) ? stored : [];
    board.sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0) || (Number(b.date) || 0) - (Number(a.date) || 0));
    return { success: true, entries: board.slice(0, Math.max(1, Number(numEntries) || 10)), userRank: null };
  },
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
