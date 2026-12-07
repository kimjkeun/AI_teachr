# 내 웹앱 정하기 (05 준비용 설문 웹앱)

선생님들이 05·06에서 만들 웹앱을 고르고(예시 카드 4장 또는 자율), 결과판에서 서로의 선택을 봅니다.
Next.js + 구글 시트(Apps Script)로 만들었고, 05에서 선생님들이 만들 앱과 같은 구조입니다.

```
브라우저 → Next.js 서버(app/api/picks) → Apps Script → 구글 시트
           └ Apps Script 주소와 암호는 환경 변수에만
```

| 주소 | 내용 |
|---|---|
| `/` | 안내: html과 웹앱 차이, 조건, 예시 카드 4장(시안 그림 포함), 자율 |
| `/pick` | 이름 → 카드 또는 자율 → 한 문장 → 제출 (같은 이름이면 고침) |
| `/board` | 카드별 막대그래프 + 선생님별 한 문장, 8초마다 새로고침 |

## 내 PC에서 실행
```
npm install
npm run dev        # http://localhost:3000
```
환경 변수가 없으면 응답을 서버 메모리에만 잠깐 저장합니다(서버를 끄면 사라짐). 화면 확인용입니다.

## 구글 시트 연결 (한 번만)
1. 구글 시트를 새로 만들고 이름을 정합니다(예: 내 웹앱 정하기 응답). 개인 Gmail 계정을 권장합니다.
2. 확장 프로그램 → Apps Script → `apps-script/Code.gs` 내용을 통째로 붙여 넣고 저장합니다.
3. 프로젝트 설정(톱니바퀴) → 스크립트 속성 → `SECRET` 추가. 값은 길고 아무도 모를 글자(예: 32자 무작위).
4. 배포 → 새 배포 → 유형 "웹 앱" → 실행 사용자: **나**, 액세스 권한: **모든 사용자** → 배포 → 권한 허용.
   - "확인되지 않은 앱" 화면이 나오면 고급 → (프로젝트 이름)으로 이동 → 허용.
5. 받은 웹 앱 주소(`https://script.google.com/macros/s/…/exec`)를 복사합니다.
6. 이 폴더에 `.env.local` 파일을 만들고 두 줄을 넣습니다(`.env.local.example` 참고). 이 파일은 저장소에 올라가지 않습니다.
   ```
   APPS_SCRIPT_URL=받은 웹 앱 주소
   APPS_SCRIPT_SECRET=3번에서 정한 값
   ```
7. 코드를 고친 뒤 다시 배포할 때는 **배포 관리 → 연필 → 버전: 새 버전**으로 해야 주소가 바뀌지 않습니다.

## 배포 (Vercel)
```
npx vercel                                  # 처음: 로그인, 프로젝트 만들기
npx vercel env add APPS_SCRIPT_URL production
npx vercel env add APPS_SCRIPT_SECRET production
npx vercel --prod                           # 정식 주소에 반영
```
