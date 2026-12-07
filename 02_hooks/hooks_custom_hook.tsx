/**
 * 커스텀 훅 (Custom Hook)
 * ------------------------------------------------------------
 * 한 줄 요약 : 훅을 쓰는 로직을 use 로 시작하는 함수로 빼서, 여러 컴포넌트에서 다시 쓰기
 * 모양       : function useToggle(initial = false) {
 *                  const [on, setOn] = useState(initial);
 *                  const toggle = () => setOn(v => !v);
 *                  return [on, toggle] as const;
 *              }
 *              const [open, toggleOpen] = useToggle();
 *
 * [언제 쓰나]
 *  - 같은 useState + useEffect 묶음을 두 군데 이상에서 쓰고 있을 때
 *  - 컴포넌트가 길어져서 "무엇을 하는지"만 남기고 "어떻게"는 숨기고 싶을 때
 *  - 예: useToggle · useLocalStorage · useWindowWidth · useDebounce · useFetch
 *
 * [규칙] (React 가 훅을 "호출 순서"로 구분하기 때문)
 *  - 이름은 반드시 use 로 시작 → 린터가 훅 규칙을 검사할 수 있음
 *  - 컴포넌트나 다른 훅의 맨 위에서만 호출. if · for · 이벤트 핸들러 안에서 호출 금지
 *  - 훅이 아무 훅도 안 쓰면 그냥 함수로 (formatPrice 처럼). use 를 붙이지 않기
 *
 * [함정]
 *  - 커스텀 훅은 "로직"을 공유하지 "state"를 공유하지 않음 → 호출할 때마다 따로따로 (예제 4)
 *    → 같은 값을 보려면 부모로 끌어올리거나 Context
 *  - 배열을 돌려줄 때 as const 를 빼면 타입이 (boolean | (() => void))[] 로 섞임 (아래 TS 예제)
 *  - useLocalStorage 의 처음값을 렌더마다 localStorage 에서 읽지 않기 → useState(() => …) 지연 초기화
 *
 * [타입]
 *  - 제네릭 훅: function useLocalStorage<T>(key: string, initial: T) → 넘긴 처음값으로 T 가 정해짐
 *  - 돌려줄 값이 2 개면 [값, 함수] as const (useState 와 같은 모양), 3 개 이상이면 객체 { … } 가 읽기 쉬움
 */
import { useEffect, useState } from "react";
import { Compare, Example, type LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = {
    order: 3,
    title: "커스텀 훅",
    summary: "훅을 쓰는 로직을 use 함수로 빼서 다시 쓰기. 로직은 공유되지만 state 는 호출마다 따로.",
};

// ============================================================
// 예제 1. useToggle · useCounter - 가장 작은 커스텀 훅
// ============================================================
function useToggle(initial = false) {
    const [on, setOn] = useState(initial);
    const toggle = () => setOn(v => !v);
    return [on, toggle] as const; // [boolean, () => void] 로 고정
}

function useCounter(initial = 0, step = 1) {
    const [count, setCount] = useState(initial);
    return {
        count,
        plus: () => setCount(c => c + step),
        minus: () => setCount(c => c - step),
        reset: () => setCount(initial),
    };
}

function ToggleAndCounter() {
    const [open, toggleOpen] = useToggle();
    const { count, plus, minus, reset } = useCounter(0, 5);
    return (
        <div>
            <button onClick={toggleOpen}>{open ? "접기" : "펼치기"}</button>
            {open && <p className="box">펼쳐진 내용</p>}
            <p>
                5 씩: {count} <button onClick={minus}>-5</button>
                <button onClick={plus}>+5</button>
                <button onClick={reset}>초기화</button>
            </p>
        </div>
    );
}

// ============================================================
// 예제 2. useLocalStorage<T> - 새로고침해도 남는 state (제네릭 훅)
// ============================================================
function useLocalStorage<T>(key: string, initial: T) {
    // 지연 초기화: 처음 한 번만 localStorage 를 읽음
    const [value, setValue] = useState<T>(() => {
        const saved = localStorage.getItem(key);
        return saved === null ? initial : (JSON.parse(saved) as T);
    });
    // 값이 바뀔 때마다 저장
    useEffect(() => {
        localStorage.setItem(key, JSON.stringify(value));
    }, [key, value]);
    return [value, setValue] as const;
}

function SavedNote() {
    const [note, setNote] = useLocalStorage("react_study.note", "");
    const [visits, setVisits] = useLocalStorage("react_study.visits", 0); // T = number
    return (
        <div>
            <input value={note} onChange={e => setNote(e.target.value)} placeholder="여기 쓰고 새로고침" />
            <p>
                누른 횟수: {visits} <button onClick={() => setVisits(v => v + 1)}>+1</button>
                <button
                    onClick={() => {
                        setNote("");
                        setVisits(0);
                    }}
                >
                    지우기
                </button>
            </p>
        </div>
    );
}

// ============================================================
// 예제 3. useWindowWidth - 구독 + 해제를 훅 안에 숨기기
// ============================================================
function useWindowWidth() {
    const [width, setWidth] = useState(window.innerWidth);
    useEffect(() => {
        const onResize = () => setWidth(window.innerWidth);
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize); // 해제를 잊을 일이 없음
    }, []);
    return width;
}

function Responsive() {
    const width = useWindowWidth(); // 쓰는 쪽은 "창 너비"만 알면 됨
    return (
        <p>
            창 너비 {width}px → {width < 768 ? "📱 좁은 화면" : "🖥 넓은 화면"}
        </p>
    );
}

// ============================================================
// 예제 4. 함정 - 같은 훅을 쓰면 state 도 같이 쓸 거라는 착각
// ============================================================
function LikeButtonSelf() {
    const { count, plus } = useCounter(); // 여기서 호출 = 이 컴포넌트만의 count
    return <button onClick={plus}>👍 {count}</button>;
}
function LikesWrong() {
    return (
        <div>
            <p>위 버튼: <LikeButtonSelf /></p>
            <p>아래 버튼: <LikeButtonSelf /></p>
        </div>
    );
}

function LikeButton({ count, onLike }: { count: number; onLike: () => void }) {
    return <button onClick={onLike}>👍 {count}</button>;
}
function LikesRight() {
    const { count, plus } = useCounter(); // 부모에서 한 번만 호출 → 둘이 같은 값
    return (
        <div>
            <p>위 버튼: <LikeButton count={count} onLike={plus} /></p>
            <p>아래 버튼: <LikeButton count={count} onLike={plus} /></p>
        </div>
    );
}

// ============================================================
// 예제 5. useDebounce - 입력이 멈추고 잠시 뒤에만 값 바꾸기
// ============================================================
function useDebounce<T>(value: T, delay: number): T {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const id = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(id); // 그 전에 또 바뀌면 이전 타이머 취소
    }, [value, delay]);
    return debounced;
}

const fakeFetch = (q: string) => new Promise<string>(resolve => setTimeout(() => resolve(q), 50));

function DebouncedSearch() {
    const [text, setText] = useState("");
    const query = useDebounce(text, 500);
    const [requests, setRequests] = useState<string[]>([]);
    // query 가 바뀔 때만 요청 (응답이 오면 기록)
    useEffect(() => {
        if (!query) return;
        let ignore = false;
        fakeFetch(query).then(q => {
            if (!ignore) setRequests(r => [...r, q].slice(-5));
        });
        return () => {
            ignore = true;
        };
    }, [query]);
    return (
        <div>
            <input value={text} onChange={e => setText(e.target.value)} placeholder="빠르게 타자 치기" />
            <p>입력: "{text}" / 0.5 초 뒤 값: "{query}"</p>
            <p>보낸 요청 (최근 5 개): {requests.map(r => `"${r}"`).join(", ") || "-"}</p>
        </div>
    );
}

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄들은 일부러 틀리게 쓴 것 (호출하지 않는 함수)
// ============================================================
function useToggleNoConst(initial = false) {
    const [on, setOn] = useState(initial);
    return [on, () => setOn(v => !v)]; // as const 없음 → (boolean | (() => void))[]
}
export function useTypeErrorExamples() {
    const [, toggle] = useToggleNoConst();
    // @ts-expect-error toggle 이 boolean 일 수도 있다고 봄 → return [...] as const
    const call = () => toggle();
    const [, setCount] = useLocalStorage("count", 0);
    // @ts-expect-error 처음값 0 으로 T = number 가 됨 → 문자열은 못 넣음
    const wrong = () => setCount("열");
    return [call, wrong];
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="useToggle · useCounter - 가장 작은 커스텀 훅">
                <ToggleAndCounter />
            </Example>
            <Example n={2} title="useLocalStorage<T> - 새로고침해도 남는 state" tryIt="글자를 쓰고 +1 을 누른 뒤 새로고침(⌘R). 값이 그대로">
                <SavedNote />
            </Example>
            <Example n={3} title="useWindowWidth - 구독과 해제를 훅 안에" tryIt="창 크기를 바꿔 보기">
                <Responsive />
            </Example>
            <Example n={4} title="함정: 같은 훅 = 같은 state ?" tryIt="양쪽 위 버튼만 여러 번. 왼쪽은 아래 버튼이 0 그대로 (호출할 때마다 따로)">
                <Compare wrong={<LikesWrong />} right={<LikesRight />} wrongLabel="버튼마다 useCounter()" rightLabel="부모에서 한 번 → props" />
            </Example>
            <Example n={5} title="useDebounce - 입력이 멈춘 뒤에만" tryIt="빠르게 react 를 치면 요청은 'react' 한 번만 (한 글자씩 다 보내지 않음)">
                <DebouncedSearch />
            </Example>
        </>
    );
}
