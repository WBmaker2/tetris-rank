// 점수는 서버로 보내지 않고 이 브라우저(localStorage)에만 저장합니다.
const SCORE_STORAGE_KEY = 'tetris-rank-scores';
const MAX_SAVED_SCORES = 200;

function isScoreEntry(entry) {
    return entry !== null
        && typeof entry === 'object'
        && typeof entry.id === 'string'
        && typeof entry.name === 'string'
        && Number.isFinite(entry.score);
}

// 점수가 높은 순서로 돌려줍니다.
function loadScores(storage) {
    try {
        const saved = JSON.parse(storage.getItem(SCORE_STORAGE_KEY));
        if (!Array.isArray(saved)) return [];
        return saved.filter(isScoreEntry).sort((a, b) => b.score - a.score);
    } catch (error) {
        console.error("Error loading scores: ", error);
        return [];
    }
}

function addScore(storage, name, score) {
    const entry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name,
        score,
        timestamp: Date.now()
    };
    const scores = [...loadScores(storage), entry]
        .sort((a, b) => b.score - a.score)
        .slice(0, MAX_SAVED_SCORES);
    storage.setItem(SCORE_STORAGE_KEY, JSON.stringify(scores));
}

function removeScore(storage, id) {
    const scores = loadScores(storage).filter((entry) => entry.id !== id);
    storage.setItem(SCORE_STORAGE_KEY, JSON.stringify(scores));
}

if (typeof module !== 'undefined') {
    module.exports = { SCORE_STORAGE_KEY, MAX_SAVED_SCORES, loadScores, addScore, removeScore };
}
