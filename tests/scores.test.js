const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const {
    SCORE_STORAGE_KEY,
    MAX_SAVED_SCORES,
    loadScores,
    addScore,
    removeScore,
} = require('../scores.js');

let storage;

beforeEach(() => {
    const items = new Map();
    storage = {
        getItem: (key) => items.get(key) ?? null,
        setItem: (key, value) => items.set(key, value),
    };
});

test('저장한 점수를 높은 순서로 불러온다', () => {
    addScore(storage, '가', 40);
    addScore(storage, '나', 160);
    addScore(storage, '다', 90);
    assert.deepEqual(loadScores(storage).map(({ name }) => name), ['나', '다', '가']);
});

test('선택한 기록만 지운다', () => {
    addScore(storage, '가', 40);
    addScore(storage, '가', 40);
    const [first, second] = loadScores(storage);
    removeScore(storage, first.id);
    assert.deepEqual(loadScores(storage), [second]);
});

test('저장 개수를 넘으면 낮은 점수부터 빠진다', () => {
    for (let score = 0; score <= MAX_SAVED_SCORES; score++) addScore(storage, '가', score);
    const scores = loadScores(storage);
    assert.equal(scores.length, MAX_SAVED_SCORES);
    assert.equal(scores.at(-1).score, 1);
});

test('저장된 값이 깨져 있으면 해당 값을 무시한다', (t) => {
    t.mock.method(console, 'error', () => {});
    storage.setItem(SCORE_STORAGE_KEY, '{');
    assert.deepEqual(loadScores(storage), []);
    storage.setItem(SCORE_STORAGE_KEY, '[null, {"name":"가"}]');
    assert.deepEqual(loadScores(storage), []);
});

test('화면 코드가 Firebase를 불러오지 않는다', () => {
    for (const file of ['index.html', 'script.js', 'scores.js', 'sound.js']) {
        const source = readFileSync(path.join(__dirname, '..', file), 'utf8');
        assert.doesNotMatch(source, /firebase/i, file);
    }
});
