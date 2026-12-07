# React + TypeScript 공부

알고리즘 공부([programmers_code](../programmers_code/README.md))와 같은 방식으로,
**개념 파일 하나 = 개념 하나**를 직접 눌러 보며 공부한다.

## 실행

```bash
npm install     # 처음 한 번
npm run dev     # 브라우저에서 http://localhost:5173 → 왼쪽 목록에서 레슨 선택
```

| 명령 | 하는 일 |
|---|---|
| `npm run dev` | 레슨 앱 실행 (파일을 저장하면 화면이 바로 바뀜) |
| `npm run check` | 타입 검사 (`tsc`). 알고리즘의 "테스트 통과"에 해당 |
| `npm run lint` | 린트 검사 (React 규칙 위반 경고) |
| `npm test` | 레슨 테스트 실행 (Vitest, 03_app/testing). `npm run test:watch` 는 저장할 때마다 |
| `npm run test:task -- task01` | 과제 검사 (내 코드). `test:task:watch` 는 저장할 때마다 |
| `npm run test:solution` | 풀이가 과제 테스트를 통과하는지 |

## 폴더 구조 (공부 순서)

| 단계 | 폴더 | 공부할 질문 | 상태 |
|---|---|---|---|
| 1 | `01_basic/` | 컴포넌트 · props · state · 이벤트 … React 의 기본 문법은? | 완료 (10) |
| 2 | `02_hooks/` | useReducer · Context · 커스텀 훅 · memo · transition 은 언제 쓰나? | 완료 (6) |
| 3 | `03_app/` | 데이터 불러오기 · 라우터 · 전역 상태 · 폼 · 테스트는 실제로 어떻게? | 완료 (7) |
| 4 | `tasks/` · `solutions/` | 배운 것을 섞어서 직접 만들기 (테스트로 확인) | 과제 8 개 |

## 01_basic 레슨

| 순서 | 레슨 | 파일 | 핵심 |
|---|---|---|---|
| 1 | JSX · 컴포넌트 | [basic_jsx_component.tsx](01_basic/basic_jsx_component.tsx) | `{ }` 안에는 표현식만 · Fragment · `&&` 앞의 0 |
| 2 | props | [basic_props.tsx](01_basic/basic_props.tsx) | 타입 정의 · 기본값 · children · 읽기 전용 |
| 3 | useState | [basic_useState.tsx](01_basic/basic_useState.tsx) | 일반 변수 vs state · `c => c + 1` · 배열/객체는 새로 만들기 |
| 4 | 이벤트 처리 | [basic_event.tsx](01_basic/basic_event.tsx) | 함수를 넘기기(호출 X) · `preventDefault` · 자식 → 부모 · 전파 |
| 5 | 조건부 렌더링 | [basic_conditional.tsx](01_basic/basic_conditional.tsx) | early return · 삼항 · `&&` · 객체 매핑 · 같은 자리면 state 유지 → `key` |
| 6 | 리스트 · key | [basic_list_key.tsx](01_basic/basic_list_key.tsx) | `map` · 고유 id 를 key 로 · index key 함정 |
| 7 | 폼 (제어 컴포넌트) | [basic_form.tsx](01_basic/basic_form.tsx) | `value` + `onChange` · select · checkbox · number 는 문자열 · FormData |
| 8 | 합성 · 상태 끌어올리기 | [basic_composition.tsx](01_basic/basic_composition.tsx) | children 슬롯 · 부모가 state 하나로 · 컴포넌트 안에 컴포넌트 정의 금지 |
| 9 | useEffect 기초 | [basic_useEffect.tsx](01_basic/basic_useEffect.tsx) | 의존성 배열 · 정리 함수 · 구독 해제 · 늦게 온 응답 무시 |
| 10 | useRef | [basic_useRef.tsx](01_basic/basic_useRef.tsx) | DOM 잡기 · 타이머 id 보관 · 화면에 보일 값은 state |

## 02_hooks 레슨

| 순서 | 레슨 | 파일 | 핵심 |
|---|---|---|---|
| 1 | useReducer | [hooks_useReducer.tsx](02_hooks/hooks_useReducer.tsx) | action 유니온 · 순수 함수 · 새 배열 return · 불리언 여러 개 대신 status 하나 |
| 2 | Context | [hooks_context.tsx](02_hooks/hooks_context.tsx) | prop drilling · Provider + useXxx 훅 · Provider 바깥 함정 · context 나누기 · reducer + context |
| 3 | 커스텀 훅 | [hooks_custom_hook.tsx](02_hooks/hooks_custom_hook.tsx) | useToggle · useLocalStorage&lt;T&gt; · useWindowWidth · state 는 공유 안 됨 · useDebounce |
| 4 | useEffect 심화 | [hooks_effect_deps.tsx](02_hooks/hooks_effect_deps.tsx) | effect 가 필요 없는 경우 · 객체 의존성 · stale closure · 데이터 불러오기 틀 |
| 5 | memo · useMemo · useCallback | [hooks_memo.tsx](02_hooks/hooks_memo.tsx) | 부모가 그리면 자식도 · memo · 새 함수 함정 · 무거운 계산 |
| 6 | useTransition · useDeferredValue | [hooks_transition.tsx](02_hooks/hooks_transition.tsx) | 급한 업데이트 먼저 · 무거운 목록 · 탭 전환 중 끊기 |

레슨 안의 **"그린 횟수 N"** 표시는 그 컴포넌트가 화면에 다시 그려질 때마다 오르고 노랗게 깜빡임 (`src/lesson-kit.tsx` 의 `useRenderBadge`).

## 03_app 레슨

실무에서 쓰는 라이브러리: TanStack Query · React Router · Zustand · react-hook-form + zod · Vitest + Testing Library.
서버는 [03_app/fake_api.ts](03_app/fake_api.ts) 의 가짜 서버 (네트워크 없이 0.6 초 뒤 응답, `failNext` 로 실패 연습).

| 순서 | 레슨 | 파일 | 핵심 |
|---|---|---|---|
| 1 | Suspense · use · ErrorBoundary | [app_suspense_use.tsx](03_app/app_suspense_use.tsx) | 로딩 · 에러를 바깥 경계에서 · promise 는 렌더 밖에서 · 경계 나누기 |
| 2 | TanStack Query | [app_tanstack_query.tsx](03_app/app_tanstack_query.tsx) | useQuery · queryKey 로 공유 · staleTime 캐시 · 자동 재시도 · invalidate |
| 3 | 라우터 | [app_router.tsx](03_app/app_router.tsx) | Routes · Link · Outlet · useParams 는 문자열 · Navigate · 검색 파라미터 |
| 4 | 전역 상태 (Zustand) | [app_zustand.tsx](03_app/app_zustand.tsx) | Provider 없는 저장소 · 셀렉터 · useShallow · persist |
| 5 | 폼 액션 (React 19) | [app_form_actions.tsx](03_app/app_form_actions.tsx) | useActionState · 에러 시 칸 비워짐 · useFormStatus 는 자식에서 · useOptimistic |
| 6 | react-hook-form + zod | [app_react_hook_form.tsx](03_app/app_react_hook_form.tsx) | 스키마 한 곳 · z.infer · valueAsNumber · 입력해도 안 그림 |
| 7 | 테스트 (Vitest) | [app_testing.tsx](03_app/app_testing.tsx) · [testing/](03_app/testing/) | getByRole · userEvent · vi.fn · vi.spyOn · await findBy |

## 미니 과제

[tasks/README.md](tasks/README.md) - 과제 8 개 (★ ~ ★★★★). 과제마다 테스트가 있어서 `npm run test:task -- task01` 로 맞는지 바로 확인.

## 레슨 파일 작성 규칙

- 파일 맨 위 주석: **한 줄 요약 / 모양 / 언제 쓰나 / 이럴 땐 다른 것 / 함정 / 타입**
- 예제는 `<Example n={번호} title="…" tryIt="이렇게 해 보면 → 이렇게 됨">` 으로 감싸기
- 함정은 `<Compare wrong={…} right={…} />` 로 ❌ 틀린 버전과 ✅ 맞는 버전을 나란히 → 직접 눌러서 차이 보기
- TS 가 잡아 주는 실수는 `// @ts-expect-error 이유` 로 적어 두기
  → "여기서 타입 에러가 나야 정상". 에러가 안 나면 `npm run check` 가 실패해서 알려 줌
- `export const meta = { order, title, summary }` + `export default function Lesson()`
  → 앱이 폴더를 자동으로 읽어서 왼쪽 목록에 넣음 (src/App.tsx 는 고칠 필요 없음)

## 공부하는 법

1. 레슨 파일 맨 위 주석을 읽고 앱에서 예제를 하나씩 눌러 본다
2. `tryIt` 안내대로 해 보고, 특히 **❌ / ✅ 비교에서 왜 다른지** 코드와 같이 본다 (앱의 "코드 보기")
3. 예제 코드를 조금씩 바꿔 보고 저장 → 화면이 바로 바뀜. 일부러 틀려 보고 `npm run check` 가 뭐라고 하는지 보기
4. 다 보면 빈 파일에 같은 컴포넌트를 안 보고 다시 만들어 보기
