# 미니 과제 (tasks)

레슨에서 배운 것을 섞어서 **직접 만들어 보는** 과제. 알고리즘 공부의 `PROBLEMS.md` + 풀이 폴더와 같은 역할이다.
과제마다 **테스트**가 있어서, 만든 것이 맞는지 `npm run test:task` 로 바로 확인할 수 있다 (알고리즘의 "예제 통과" 대신).

## 푸는 법

1. `npm run dev` → 왼쪽 목록 **tasks** 에서 과제를 열고, `tasks/taskNN_….tsx` 맨 위 주석의 **[화면 규칙]** 읽기
2. 파일을 고치고 저장 → 화면이 바로 바뀜
3. 터미널에서 그 과제만 검사 (저장할 때마다 다시 돌리려면 `:watch`)

   ```bash
   npm run test:task -- task01
   ```

   ```bash
   npm run test:task:watch -- task01
   ```

4. 빨간 테스트의 이름과 메시지를 보고 고치기. 테스트 파일(`tasks/tests/`)을 읽어 봐도 됨 (답은 없음, 확인하는 것만 있음)
5. 막히면 주석 맨 아래 **[힌트]** → 그래도 막히면 왼쪽 목록 **solutions** 의 풀이 (주석의 [풀이 아이디어] 와 [함정] 먼저)
6. 다 통과하면 풀이와 비교. 특히 "state 를 몇 개 두었나", "effect 를 꼭 써야 했나"

풀이가 테스트를 통과하는지 확인하려면 이렇게 돌린다 (전부 통과해야 정상).

```bash
npm run test:solution
```

## 과제 목록

| # | 과제 | 난이도 | 쓰는 것 | 복습 레슨 | 통과 |
|---|---|---|---|---|---|
| 01 | [프로필 목록](task01_profile_list.tsx) | ★ | props · 리스트 · 조건부 렌더링 · useState | 01_basic 2 · 5 · 6 | [ ] |
| 02 | [할 일 목록](task02_todo.tsx) | ★★ | 배열 state · 폼 · 이벤트 · 필터 | 01_basic 3 · 4 · 6 · 7 | [ ] |
| 03 | [온도 변환기](task03_temperature.tsx) | ★★ | 상태 끌어올리기 · 계산되는 값은 state 로 두지 않기 | 01_basic 8 · 02_hooks 4 | [ ] |
| 04 | [랩 스톱워치](task04_stopwatch.tsx) | ★★★ | useEffect 정리 함수 · updater 함수 | 01_basic 9 · 10 · 02_hooks 4 | [ ] |
| 05 | [장바구니](task05_cart.tsx) | ★★★ | useReducer · action 유니온 · Context | 02_hooks 1 · 2 | [ ] |
| 06 | [사용자 검색](task06_user_search.tsx) | ★★★ | 커스텀 훅(useDebounce) · 늦게 온 응답 무시 | 02_hooks 3 · 01_basic 9 | [ ] |
| 07 | [서버 할 일 목록](task07_query_todos.tsx) | ★★★★ | TanStack Query · useMutation · invalidate | 03_app 2 | [ ] |
| 08 | [회원가입 폼](task08_signup_form.tsx) | ★★★★ | react-hook-form · zod · refine · valueAsNumber | 03_app 6 | [ ] |

순서대로 풀면 01_basic → 02_hooks → 03_app 을 한 번씩 다시 쓰게 된다.

## 다시 풀기

- 다 푼 과제를 다시 풀려면 풀이 전 상태로 되돌리고 (git 을 쓰면 `git checkout tasks/task01_profile_list.tsx`, 아니면 파일 내용을 지우고 TODO 부분부터) 빈 상태에서 다시
- 1 일 → 3 일 → 7 일 뒤에 다시 풀기 (알고리즘 STUDY_PLAN 과 같은 주기)
- 테스트 하나를 직접 추가해 보는 것도 좋은 복습 (예: 과제 02 "완료한 것을 다시 누르면 남은 개수가 늘어난다")

## 폴더

| 위치 | 내용 |
|---|---|
| `tasks/taskNN_….tsx` | 내가 고칠 파일 (시작 코드 + 규칙 + 힌트) |
| `tasks/tests/` | 과제 테스트. `@target/…` 를 import 함 → 평소에는 `tasks/`, `test:solution` 때는 `solutions/` |
| `solutions/taskNN_….tsx` | 풀이 (같은 테스트를 전부 통과) |
