const { test, before, beforeEach, after } = require('node:test');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const {
    initializeTestEnvironment,
    assertFails,
    assertSucceeds,
} = require('@firebase/rules-unit-testing');
const firebase = require('firebase/compat/app').default;
require('firebase/compat/database');

const TIMESTAMP = firebase.database.ServerValue.TIMESTAMP;
const ADMIN_UID = 'teacher';
let env;

before(async () => {
    env = await initializeTestEnvironment({
        projectId: 'demo-tetris-rank',
        database: {
            rules: readFileSync(path.join(__dirname, '..', 'database.rules.json'), 'utf8'),
        },
    });
});

beforeEach(async () => {
    await env.withSecurityRulesDisabled(async (context) => {
        await context.database().ref().set({
            admins: { [ADMIN_UID]: true },
            scores: { old: { name: '별명', score: 160, timestamp: 1 } },
        });
    });
});

after(() => env.cleanup());

const visitor = () => env.unauthenticatedContext().database();
const student = () => env.authenticatedContext('student').database();
const admin = () => env.authenticatedContext(ADMIN_UID).database();
const entry = (changes = {}) => ({ name: '새별명', score: 40, timestamp: TIMESTAMP, ...changes });

test('로그인하지 않은 학생도 점수를 저장하고 순위표를 볼 수 있다', async () => {
    await assertSucceeds(visitor().ref('scores').push(entry()));
    await assertSucceeds(visitor().ref('scores').orderByChild('score').limitToLast(200).once('value'));
});

test('관리자가 아니면 점수를 지울 수 없다', async () => {
    await assertFails(visitor().ref('scores/old').remove());
    await assertFails(student().ref('scores/old').remove());
    await assertFails(visitor().ref('scores').remove());
    await assertFails(visitor().ref().remove());
});

test('이미 저장된 점수는 아무도 고칠 수 없다', async () => {
    await assertFails(visitor().ref('scores/old').set(entry()));
    await assertFails(visitor().ref('scores/old/score').set(9990));
    await assertFails(admin().ref('scores/old/score').set(9990));
});

test('관리자는 점수를 하나씩 지울 수 있다', async () => {
    await assertSucceeds(admin().ref('scores/old').remove());
    await assertFails(admin().ref('scores').remove());
});

test('관리자 목록은 앱에서 바꿀 수 없고 자기 권한만 읽을 수 있다', async () => {
    await assertFails(student().ref('admins/student').set(true));
    await assertFails(admin().ref('admins/student').set(true));
    await assertFails(visitor().ref('admins').once('value'));
    await assertFails(student().ref(`admins/${ADMIN_UID}`).once('value'));
    await assertSucceeds(student().ref('admins/student').once('value'));
    await assertSucceeds(admin().ref(`admins/${ADMIN_UID}`).once('value'));
});

test('형식에 맞지 않는 점수는 저장되지 않는다', async () => {
    const invalid = [
        entry({ name: '' }),
        entry({ name: '   ' }),
        entry({ name: '열한글자가넘는긴이름임' }),
        entry({ name: 1 }),
        entry({ score: -10 }),
        entry({ score: 1.5 }),
        entry({ score: '40' }),
        entry({ score: 1000001 }),
        entry({ timestamp: 1 }),
        entry({ memo: '추가 항목' }),
        { name: '별명', score: 40 },
        '문자열',
    ];
    for (const value of invalid) {
        await assertFails(visitor().ref('scores').push(value));
    }
});

test('순위표 전체를 한 번에 내려받거나 다른 경로를 쓸 수 없다', async () => {
    await assertFails(visitor().ref().once('value'));
    await assertFails(visitor().ref('scores').once('value'));
    await assertFails(visitor().ref('scores').orderByChild('score').limitToLast(201).once('value'));
    await assertFails(visitor().ref('other').set(true));
});
