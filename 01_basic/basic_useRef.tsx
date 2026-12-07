/**
 * useRef
 * ------------------------------------------------------------
 * 한 줄 요약 : 렌더가 다시 돼도 유지되지만, 바뀌어도 화면을 다시 그리지 않는 "상자" (ref.current)
 * 모양       : const inputRef = useRef<HTMLInputElement>(null);   <input ref={inputRef} />   inputRef.current?.focus()
 *              const timerRef = useRef<number | null>(null);      timerRef.current = setInterval(…)
 *
 * [두 가지 쓰임]
 *  1. DOM 요소 잡기: 포커스, 스크롤, 크기 재기 (예제 1)
 *  2. 화면에 안 보이는 값 기억하기: 타이머 id, 이전 값, "요청 중" 표시 (예제 2)
 *
 * [state · 변수 · ref 비교]
 *  |                       | 렌더 사이에 유지 | 바꾸면 다시 그림 | 쓰는 곳                    |
 *  |-----------------------|------------------|------------------|----------------------------|
 *  | 일반 변수 (let)       | X (매번 새로)    | X                | 렌더 중 잠깐 쓰는 계산     |
 *  | useState              | O                | O                | 화면에 보이는 값           |
 *  | useRef                | O                | X                | 화면에 안 보이는 값, DOM   |
 *
 * [함정]
 *  - 화면에 보여 줄 값을 ref 에 두면 바뀌어도 화면이 안 바뀜 (예제 4) → state
 *  - 렌더 중에 ref.current 를 읽거나 바꾸지 않기 (이벤트 핸들러 · effect 안에서만)
 *  - ref 대신 let 변수에 타이머 id 를 두면, 다시 그려질 때 사라져서 멈출 수 없음 (예제 3)
 *  - DOM ref 는 화면에 그려진 뒤에야 채워짐 → 처음 렌더 중에는 null
 *
 * [타입]
 *  - DOM: useRef<HTMLInputElement>(null) → current 는 HTMLInputElement | null → ?. 로 접근
 *  - 값: useRef<number | null>(null),  useRef(0) (→ number)
 *  - setInterval 의 반환값은 브라우저에선 number → window.setInterval 로 쓰면 타입이 확실함
 */
import { useRef, useState, type KeyboardEvent } from "react";
import { Compare, Example, type LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = {
    order: 10,
    title: "useRef",
    summary: "다시 그려도 유지되지만 바뀌어도 화면을 안 바꾸는 상자. DOM 잡기 · 타이머 id 기억하기.",
};

// ============================================================
// 예제 1. DOM 요소 잡기 - 포커스 이동
// ============================================================
function FocusForm() {
    const nameRef = useRef<HTMLInputElement>(null);
    const emailRef = useRef<HTMLInputElement>(null);
    const toEmail = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") emailRef.current?.focus(); // Enter → 다음 칸으로
    };
    return (
        <div>
            <input ref={nameRef} placeholder="이름 (Enter → 다음 칸)" onKeyDown={toEmail} />
            <input ref={emailRef} placeholder="이메일" />
            <button onClick={() => nameRef.current?.focus()}>이름 칸으로</button>
        </div>
    );
}

// ============================================================
// 예제 2. 화면에 안 보이는 값 - 스톱워치의 타이머 id
// ============================================================
function Stopwatch() {
    const [ms, setMs] = useState(0);
    const timerRef = useRef<number | null>(null); // 타이머 id 는 화면에 안 보임 → ref

    const start = () => {
        if (timerRef.current !== null) return;    // 이미 도는 중이면 또 시작하지 않기
        timerRef.current = window.setInterval(() => setMs(m => m + 100), 100);
    };
    const stop = () => {
        if (timerRef.current !== null) window.clearInterval(timerRef.current);
        timerRef.current = null;
    };
    const reset = () => {
        stop();
        setMs(0);
    };
    return (
        <div>
            <p style={{ fontSize: 24, margin: "4px 0" }}>{(ms / 1000).toFixed(1)}초</p>
            <button onClick={start}>시작</button>
            <button onClick={stop}>정지</button>
            <button onClick={reset}>초기화</button>
        </div>
    );
}
// (레슨을 떠날 때도 멈추려면 useEffect 의 정리 함수에서 stop() → basic_useEffect 예제 3)

// ============================================================
// 예제 3. 함정 - 타이머 id 를 let 에 두면 멈출 수 없음
// ============================================================
function StopwatchWrong() {
    const [ms, setMs] = useState(0);
    let timerId: number | undefined; // 렌더할 때마다 undefined 로 다시 만들어짐
    const start = () => {
        // 일부러 틀린 예제 (린터도 경고해 줌)
        // eslint-disable-next-line react/immutability
        timerId = window.setInterval(() => setMs(m => m + 100), 100);
    };
    const stop = () => window.clearInterval(timerId); // 다시 그려진 뒤라 timerId 는 undefined
    return (
        <div>
            <p style={{ fontSize: 24, margin: "4px 0" }}>{(ms / 1000).toFixed(1)}초</p>
            <button onClick={start}>시작</button>
            <button onClick={stop}>정지</button>
        </div>
    );
}

// ============================================================
// 예제 4. 함정 - 화면에 보여 줄 값을 ref 에 두면
// ============================================================
function RefCounter() {
    const countRef = useRef(0);
    return (
        <div>
            {/* 일부러 틀린 예제: 렌더 중에 ref 를 읽음 (린터도 경고해 줌) */}
            {/* eslint-disable-next-line react/refs */}
            <p>count: {countRef.current}</p>
            <button
                onClick={() => {
                    countRef.current += 1;
                    console.log("ref count =", countRef.current); // 값은 오르지만 화면은 그대로
                }}
            >
                +1
            </button>
        </div>
    );
}
function StateCounter() {
    const [count, setCount] = useState(0);
    return (
        <div>
            <p>count: {count}</p>
            <button onClick={() => setCount(count + 1)}>+1</button>
        </div>
    );
}

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄들은 일부러 틀리게 쓴 것 (호출하지 않는 함수)
// ============================================================
export function useTypeErrorExamples() {
    const inputRef = useRef<HTMLInputElement>(null);
    const focusNow = () =>
        // @ts-expect-error current 는 null 일 수 있음 → inputRef.current?.focus()
        inputRef.current.focus();
    // @ts-expect-error input 용 ref 를 textarea 에 붙임 → useRef<HTMLTextAreaElement>(null)
    const wrongElement = <textarea ref={inputRef} />;
    return [focusNow, wrongElement];
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="DOM 요소 잡기 - 포커스 이동" tryIt="이름 칸에서 Enter → 이메일 칸으로 커서가 이동">
                <FocusForm />
            </Example>
            <Example n={2} title="스톱워치 - 타이머 id 를 ref 에">
                <Stopwatch />
            </Example>
            <Example n={3} title="함정: 타이머 id 를 let 에" tryIt="양쪽 시작 → 정지. 왼쪽은 멈추지 않음 (다른 레슨으로 가면 사라짐)">
                <Compare wrong={<StopwatchWrong />} right={<Stopwatch />} wrongLabel="let timerId" rightLabel="useRef" />
            </Example>
            <Example n={4} title="함정: 보여 줄 값을 ref 에" tryIt="양쪽 +1 을 여러 번. 왼쪽은 화면이 그대로 (콘솔에는 오른 값이 찍힘)">
                <Compare wrong={<RefCounter />} right={<StateCounter />} wrongLabel="useRef" rightLabel="useState" />
            </Example>
        </>
    );
}
