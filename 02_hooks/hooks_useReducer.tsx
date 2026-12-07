/**
 * useReducer
 * ------------------------------------------------------------
 * 한 줄 요약 : "어떻게 바꿀지"를 컴포넌트 밖 함수(reducer) 하나에 모아 두는 useState
 * 모양       : const [state, dispatch] = useReducer(reducer, 처음값);
 *              dispatch({ type: "add", text: "우유" });              ← "무슨 일이 일어났는지"만 알림
 *              function reducer(state, action) { switch (action.type) { … return 새 state; } }
 *
 * [언제 쓰나]
 *  - 바꾸는 방법이 여러 가지 (추가 · 삭제 · 토글 · 초기화 …) 이고 같은 state 를 건드릴 때 (예제 2)
 *  - 여러 값이 "항상 같이" 바뀌어야 할 때 (loading · error · data, 예제 4)
 *  - 바꾸는 규칙을 화면과 따로 테스트하고 싶을 때 (reducer 는 그냥 함수라 바로 호출해서 확인 가능)
 *
 * [이럴 땐 다른 것]
 *  | 상황                                    | 쓸 것                      |
 *  |-----------------------------------------|----------------------------|
 *  | 값 하나, 바꾸는 방법도 한두 가지        | useState                   |
 *  | 여러 컴포넌트가 같은 state 를 써야 함   | useReducer + Context (hooks_context 예제 5) |
 *  | 서버에서 받아 온 데이터                 | 03_app 의 데이터 불러오기  |
 *
 * [함정]
 *  - reducer 안에서 state 를 직접 바꾸고 그대로 return → 같은 객체라 화면이 안 바뀜 (예제 3)
 *  - reducer 는 "순수 함수": 안에서 fetch · setTimeout · Math.random 금지 (개발 모드에선 두 번 호출됨)
 *  - switch 에서 return 을 빠뜨리면 undefined 가 state 가 됨 → TS 가 반환 타입으로 잡아 줌
 *  - dispatch 직후 state 를 읽어도 아직 옛날 값 (useState 와 같음)
 *
 * [타입]
 *  - action 은 "구별되는 유니온": { type: "add"; text: string } | { type: "remove"; id: number }
 *    → case "add": 안에서는 action.text 가 있다고 TS 가 알아 줌
 *  - type 오타, 빠진 필드는 dispatch 하는 곳에서 바로 에러 (아래 useTypeErrorExamples)
 */
import { useReducer, useState } from "react";
import { Compare, Example, type LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = {
    order: 1,
    title: "useReducer",
    summary: "바꾸는 방법이 여러 가지인 state 를 reducer 함수 하나에 모은다. action 은 유니온 타입으로.",
};

// ============================================================
// 예제 1. 가장 작은 모양 - 카운터
// ============================================================
type CounterAction = { type: "plus" } | { type: "minus" } | { type: "reset" };

function counterReducer(count: number, action: CounterAction): number {
    switch (action.type) {
        case "plus":
            return count + 1;
        case "minus":
            return count - 1;
        case "reset":
            return 0;
    }
}

function Counter() {
    const [count, dispatch] = useReducer(counterReducer, 0);
    return (
        <div>
            <p>count: {count}</p>
            <button onClick={() => dispatch({ type: "minus" })}>-1</button>
            <button onClick={() => dispatch({ type: "plus" })}>+1</button>
            <button onClick={() => dispatch({ type: "reset" })}>초기화</button>
        </div>
    );
}

// ============================================================
// 예제 2. 할 일 목록 - 바꾸는 방법이 여러 가지
// ============================================================
type Todo = { id: number; text: string; done: boolean };
type TodoAction =
    | { type: "add"; id: number; text: string } // id 는 reducer 밖에서 정해서 넘김 (reducer 는 순수해야 함)
    | { type: "toggle"; id: number }
    | { type: "remove"; id: number }
    | { type: "clearDone" };

let nextTodoId = 3;
const initialTodos: Todo[] = [
    { id: 1, text: "useReducer 읽기", done: true },
    { id: 2, text: "예제 눌러 보기", done: false },
];

// 화면과 상관없는 그냥 함수 → 규칙이 한곳에 모여 있음
function todoReducer(todos: Todo[], action: TodoAction): Todo[] {
    switch (action.type) {
        case "add":
            return [...todos, { id: action.id, text: action.text, done: false }];
        case "toggle":
            return todos.map(t => (t.id === action.id ? { ...t, done: !t.done } : t));
        case "remove":
            return todos.filter(t => t.id !== action.id);
        case "clearDone":
            return todos.filter(t => !t.done);
    }
}

function TodoApp() {
    const [todos, dispatch] = useReducer(todoReducer, initialTodos);
    const [text, setText] = useState("");
    const add = () => {
        if (!text.trim()) return;
        dispatch({ type: "add", id: nextTodoId++, text }); // 바깥 값 바꾸기는 이벤트 핸들러에서
        setText("");
    };
    return (
        <div>
            <input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === "Enter" && add()} placeholder="할 일" />
            <button onClick={add}>추가</button>
            <button onClick={() => dispatch({ type: "clearDone" })}>완료한 것 지우기</button>
            <ul>
                {todos.map(t => (
                    <li key={t.id}>
                        <label style={{ textDecoration: t.done ? "line-through" : "none" }}>
                            <input type="checkbox" checked={t.done} onChange={() => dispatch({ type: "toggle", id: t.id })} />
                            {t.text}
                        </label>
                        <button onClick={() => dispatch({ type: "remove", id: t.id })}>삭제</button>
                    </li>
                ))}
            </ul>
        </div>
    );
}

// ============================================================
// 예제 3. 함정 - reducer 안에서 state 를 직접 바꾸기
// ============================================================
type ListAction = { type: "add" };

function listReducerWrong(list: string[], action: ListAction): string[] {
    if (action.type === "add") {
        list.push(`항목 ${list.length + 1}`); // 원래 배열을 바꿈
        return list;                         // 같은 배열 → React 는 "안 바뀌었네" 하고 건너뜀
    }
    return list;
}
function listReducerRight(list: string[], action: ListAction): string[] {
    if (action.type === "add") return [...list, `항목 ${list.length + 1}`]; // 새 배열
    return list;
}

function ListWrong() {
    const [list, dispatch] = useReducer(listReducerWrong, []);
    return <ListView list={list} onAdd={() => dispatch({ type: "add" })} />;
}
function ListRight() {
    const [list, dispatch] = useReducer(listReducerRight, []);
    return <ListView list={list} onAdd={() => dispatch({ type: "add" })} />;
}
function ListView({ list, onAdd }: { list: string[]; onAdd: () => void }) {
    return (
        <div>
            <button onClick={onAdd}>추가</button>
            <p>개수: {list.length}</p>
        </div>
    );
}

// ============================================================
// 예제 4. 함께 바뀌는 값들 - 불리언 여러 개 vs 상태 하나
// ============================================================
// 가짜 요청: ok 면 0.3 초 뒤 성공, 아니면 실패
function fakeRequest(ok: boolean): Promise<string> {
    return new Promise((resolve, reject) =>
        setTimeout(() => (ok ? resolve("받은 데이터 🍎") : reject(new Error("서버 오류"))), 300),
    );
}

// ❌ useState 세 개: 하나라도 안 맞추면 "에러인데 데이터도 있는" 이상한 상태가 됨
function RequestWrong() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<string | null>(null);
    const send = (ok: boolean) => {
        setLoading(true);
        fakeRequest(ok)
            .then(d => {
                setData(d);
                setLoading(false); // setError(null) 을 깜빡함
            })
            .catch((e: Error) => {
                setError(e.message);
                setLoading(false); // setData(null) 도 깜빡함
            });
    };
    return <RequestView loading={loading} error={error} data={data} send={send} />;
}

// ✅ 상태를 유니온 하나로: 가능한 모양이 4 개뿐 → 이상한 조합이 아예 못 만들어짐
type RequestState =
    | { status: "idle" }
    | { status: "loading" }
    | { status: "success"; data: string }
    | { status: "error"; error: string };
type RequestAction = { type: "start" } | { type: "done"; data: string } | { type: "fail"; error: string };

function requestReducer(_state: RequestState, action: RequestAction): RequestState {
    switch (action.type) {
        case "start":
            return { status: "loading" };
        case "done":
            return { status: "success", data: action.data };
        case "fail":
            return { status: "error", error: action.error };
    }
}

function RequestRight() {
    const [state, dispatch] = useReducer(requestReducer, { status: "idle" });
    const send = (ok: boolean) => {
        dispatch({ type: "start" });
        fakeRequest(ok)
            .then(data => dispatch({ type: "done", data }))
            .catch((e: Error) => dispatch({ type: "fail", error: e.message }));
    };
    return (
        <RequestView
            loading={state.status === "loading"}
            error={state.status === "error" ? state.error : null}
            data={state.status === "success" ? state.data : null}
            send={send}
        />
    );
}

type RequestViewProps = { loading: boolean; error: string | null; data: string | null; send: (ok: boolean) => void };
function RequestView({ loading, error, data, send }: RequestViewProps) {
    return (
        <div>
            <button onClick={() => send(false)}>실패하는 요청</button>
            <button onClick={() => send(true)}>성공하는 요청</button>
            <p>{loading ? "⏳ 불러오는 중" : "　"}</p>
            <p>에러: {error ?? "-"}</p>
            <p>데이터: {data ?? "-"}</p>
        </div>
    );
}

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄들은 일부러 틀리게 쓴 것 (호출하지 않는 함수)
// ============================================================
export function useTypeErrorExamples() {
    const [, dispatch] = useReducer(todoReducer, []);
    // @ts-expect-error type 오타 → "add" | "toggle" | "remove" | "clearDone" 중 하나만 가능
    const typo = () => dispatch({ type: "ad", id: 9, text: "우유" });
    // @ts-expect-error "toggle" 에는 id 가 꼭 있어야 함
    const missing = () => dispatch({ type: "toggle" });
    return [typo, missing];
}

// 이 함수는 return 을 빠뜨린 case 가 있어서 반환 타입 Todo[] 를 못 지킴 → 함수 이름 줄에서 에러
// @ts-expect-error 모든 경우에 return 이 없음 (undefined 가 state 가 될 뻔)
export function forgotReturnReducer(todos: Todo[], action: TodoAction): Todo[] {
    switch (action.type) {
        case "add":
            return todos;
        case "toggle":
            break;
        case "remove":
        case "clearDone":
            return todos;
    }
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="가장 작은 모양 - 카운터">
                <Counter />
            </Example>
            <Example n={2} title="할 일 목록 - 바꾸는 방법이 여러 가지" tryIt="추가 · 체크 · 삭제 · 완료한 것 지우기. 규칙은 전부 todoReducer 한 곳에">
                <TodoApp />
            </Example>
            <Example n={3} title="함정: reducer 안에서 state 를 직접 바꾸기" tryIt="양쪽 추가를 여러 번. 왼쪽은 개수가 0 그대로">
                <Compare wrong={<ListWrong />} right={<ListRight />} wrongLabel="list.push → return list" rightLabel="[...list, 새 항목]" />
            </Example>
            <Example n={4} title="함께 바뀌는 값들 - 불리언 여러 개 vs 상태 하나" tryIt="양쪽 실패하는 요청 → 성공하는 요청. 왼쪽은 에러와 데이터가 같이 보임">
                <Compare wrong={<RequestWrong />} right={<RequestRight />} wrongLabel="useState 3 개" rightLabel="status 유니온 + reducer" />
            </Example>
        </>
    );
}
