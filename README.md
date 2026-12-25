# 도촌초 테트리스

점수를 Firebase Realtime Database에 저장하는 테트리스 게임입니다.

## 권한

- 학생은 로그인 없이 점수를 새로 저장하고 상위 200개를 볼 수 있습니다.
- 저장된 점수는 고칠 수 없고, `/admins/<사용자 ID>` 값이 `true`인 Google 계정만 지울 수 있습니다.
- 권한은 `database.rules.json`이 서버에서 확인합니다. 관리자 목록은 Firebase 콘솔에서만 바꿀 수 있습니다.

## 관리자 등록

1. Firebase 콘솔의 Authentication에서 Google 로그인을 켭니다.
2. 앱의 명예의 전당에서 첫 번째 트로피를 누르고 Google로 로그인합니다.
3. 화면에 나온 사용자 ID를 콘솔의 Realtime Database에 `admins/<사용자 ID>: true`(불리언)로 추가합니다.
4. 다시 로그인합니다.

## 테스트와 배포

Node.js 22와 Java 21이 필요합니다.

```bash
npm ci
npm test
npx firebase deploy --only database
```

> `tetris-for-everyone` 저장소도 같은 Firebase 프로젝트의 Hosting을 사용합니다.
> 여기서 `--only database` 없이 배포하면 그 앱의 화면이 이 앱으로 바뀝니다.
