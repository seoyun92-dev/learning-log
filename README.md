# learning-log

> 매일 공부한 내용과 시간을 기록하고 합계를 보는 학습 기록 앱 (바닐라 JS)

## 프로젝트 소개

프레임워크와 라이브러리 없이 JavaScript의 기본기와 GitHub 작업 흐름(브랜치 → PR → 머지)을 연습하려고 만든 미니 프로젝트입니다.
날짜, 공부한 내용, 분류, 공부 시간을 기록하면 목록과 합계로 보여 줍니다.

## 화면

화면의 기록은 예시 데이터입니다.

| PC | 모바일 |
|---|---|
| <img src="images/screen-pc.png" alt="PC 화면" width="600"> | <img src="images/screen-mobile.png" alt="모바일 화면" width="200"> |

## 사용 기술

- HTML, CSS
- JavaScript (프레임워크·라이브러리 없음)
- localStorage
- Git, GitHub

## 기능 목록

- **기록 추가**: 날짜(기본값 오늘), 공부한 내용, 분류, 공부 시간(분) 입력
- **목록 보기**: 최신 날짜순 표시, 기록이 없으면 안내 문구 표시
- **삭제·수정**: 수정은 추가 폼을 그대로 사용
- **분류 필터**: 기록에 있는 분류로 필터 버튼을 자동 생성
- **합계**: 오늘, 이번 주(월요일 시작), 분류별 합계 막대. 필터를 고르면 합계도 함께 바뀜
- **저장**: 새로고침해도 기록 유지 (localStorage)
- **입력 검증**: 빈 날짜, 미래 날짜, 공백뿐인 내용, 1분 미만이거나 정수가 아닌 시간을 막고 화면에 에러 문구 표시

## 실행 방법

실행하지 않고 보려면 위의 [화면](#화면) 캡처를 확인하세요.

직접 실행하려면:

설치할 것은 없습니다. 저장소를 내려받아 `index.html`을 브라우저로 엽니다.

```bash
git clone https://github.com/seoyun92-dev/learning-log.git
```

## 구조 (파일 · 상태 · 함수 흐름)

### 파일

| 파일 | 역할 |
|---|---|
| `index.html` | 화면 구조 |
| `style.css` | 스타일 |
| `app.js` | 상태 관리, 이벤트 처리, 화면 그리기 |

### 상태

| 변수 | 내용 |
|---|---|
| `records` | 기록 배열. 기록 하나는 `{ id, date, title, category, duration }` |
| `editingId` | 수정 중인 기록의 id (`null`이면 추가) |
| `selectedCategory` | 선택한 분류 필터 |

앱이 열릴 때 localStorage에서 `records`를 읽고, 추가·수정·삭제할 때마다 배열을 바꾼 뒤 저장하고 화면을 다시 그립니다.

### 함수 흐름

```
폼 제출 → inputValidation → records 변경 → saveRecords → render

render
 ├─ getVisibleRecords   선택한 분류의 기록 고르기
 ├─ renderTotals        오늘·이번 주 합계
 ├─ renderList          기록 목록
 ├─ renderCategories    분류 필터 버튼
 └─ renderCategoryBars  분류별 합계 막대
```

목록의 삭제·수정 버튼과 분류 필터는 부모 요소에 클릭 이벤트를 하나만 등록하는 방식(이벤트 위임)으로 처리합니다.

## 어려웠던 점과 해결

| 어려웠던 점 | 해결 |
|---|---|
| 폼에서 꺼낸 값이 모두 문자열이라 시간 합계를 구할 수 없음 | `Number()`로 변환한 뒤 저장 |
| `form.reset()`을 하면 JS로 채운 오늘 날짜까지 지워짐 | 날짜 채우기를 함수로 분리해 `reset()` 뒤에 다시 호출 |
| `toISOString()`은 UTC 기준이라 한국 시간 새벽에 어제 날짜가 나옴 | `getFullYear`, `getMonth`, `getDate`로 직접 조합 |
| 목록을 다시 그릴 때마다 버튼이 새로 만들어짐 | 부모 요소에 이벤트를 등록하는 이벤트 위임 사용 |
| 검사 함수에서 `return`해도 저장이 멈추지 않음 | 검사 결과를 받은 쪽에서 한 번 더 `return` |

## 다음에 개선할 점

- 저장된 값이 깨지면 앱이 시작되지 않음 (`JSON.parse` 예외 처리 없음)
- 데이터가 브라우저에만 저장되어 기기 간 동기화가 안 됨
- 분류가 JS, Git 두 가지로 고정되어 직접 추가할 수 없음
