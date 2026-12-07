/**
 * memo · useMemo · useCallback
 * ------------------------------------------------------------
 * 한 줄 요약 : "이전과 같으면 다시 하지 않기". 다시 그리기 · 다시 계산 · 함수 새로 만들기를 건너뜀
 * 모양       : const Row = memo(function Row(props) { … });               ← props 가 같으면 다시 그리지 않음
 *              const visible = useMemo(() => 무거운계산(items, q), [items, q]); ← 의존성이 같으면 지난 결과
 *              const onSelect = useCallback((id: number) => …, []);      ← 의존성이 같으면 같은 함수
 *
 * [먼저 알아야 할 것] 부모가 다시 그려지면 자식은 "props 가 그대로여도" 전부 다시 그려진다 (예제 1)
 *  - 대부분은 이걸로 충분히 빠름. 느릴 때만 아래 도구를 꺼냄
 *
 * [셋의 차이]
 *  | 도구         | 무엇을 기억하나          | 언제                                           |
 *  |--------------|--------------------------|------------------------------------------------|
 *  | memo(컴포넌트) | 지난번 그린 결과        | 자주 다시 그려지는 부모 아래, 그리기가 무거운 자식 (예제 2) |
 *  | useMemo      | 계산 결과 값             | 렌더마다 하기엔 무거운 계산 (예제 4)           |
 *  | useCallback  | 함수 그 자체             | memo 자식에게 넘기는 함수 · effect 의존성 (예제 3) |
 *
 * [이럴 땐 다른 것]
 *  - 먼저 state 를 쓰는 곳 가까이로 내리기 (state 가 아래에 있으면 위가 다시 그려지지 않음)
 *  - children 으로 넘기기: <Layout>{무거운 것}</Layout> 은 Layout 이 다시 그려도 children 은 그대로
 *  - React Compiler 를 켜면 이 셋을 컴파일러가 자동으로 넣어 줌 (이 프로젝트는 꺼져 있음 → 직접 비교 가능)
 *
 * [함정]
 *  - memo 자식에게 매번 새 함수 · 객체 · 배열을 넘기면 memo 가 소용없음 (예제 3)
 *    onClick={() => …}, style={{ … }}, items={list.filter(…)} 모두 렌더마다 새 값
 *  - useMemo / useCallback 의존성을 빼먹으면 옛날 값이 계속 나옴 (useEffect 와 같은 함정)
 *  - 모든 곳에 붙이지 않기: 비교하는 비용 + 읽기 어려움. 느린 게 확인된 곳에만
 *  - useMemo 는 "성능용". 안 써도 결과는 같아야 함 (계산 안에서 setState · 요청 금지)
 *
 * [타입]
 *  - memo 는 감싼 컴포넌트의 props 타입을 그대로 가짐
 *  - useCallback((id: number) => …) 처럼 매개변수 타입을 꼭 적기 (안 적으면 any 라서 에러)
 *  - useMemo<Item[]>(() => …) 는 보통 안 적어도 반환값으로 정해짐
 */
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Compare, Example, useRenderBadge, type LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = {
    order: 5,
    title: "memo · useMemo · useCallback",
    summary: "이전과 같으면 다시 그리지 · 계산하지 않기. 느린 게 확인된 곳에만, 넘기는 함수까지 같이 고정.",
};

// ============================================================
// 예제 1. 부모가 다시 그려지면 자식도 다시 그려진다
// ============================================================
function PlainChild({ label }: { label: string }) {
    const badge = useRenderBadge();
    return (
        <p className="box">
            자식 ({label}) {badge}
        </p>
    );
}
function ParentRerender() {
    const [count, setCount] = useState(0);
    const badge = useRenderBadge();
    return (
        <div className="box">
            부모 count: {count} {badge}
            <button onClick={() => setCount(c => c + 1)}>+1</button>
            <PlainChild label="props 는 항상 같음" />
        </div>
    );
}

// ============================================================
// 예제 2. memo - props 가 같으면 건너뛰기
// ============================================================
const MemoChild = memo(function MemoChild({ label }: { label: string }) {
    const badge = useRenderBadge();
    return (
        <p className="box">
            자식 ({label}) {badge}
        </p>
    );
});
function MemoParent({ useMemoChild }: { useMemoChild: boolean }) {
    const [count, setCount] = useState(0);
    return (
        <div>
            부모 count: {count} <button onClick={() => setCount(c => c + 1)}>+1</button>
            {useMemoChild ? <MemoChild label="memo" /> : <PlainChild label="그냥" />}
        </div>
    );
}

// ============================================================
// 예제 3. 함정 - memo 자식에게 매번 새 함수를 넘기면
// ============================================================
const MemoButton = memo(function MemoButton({ onPick }: { onPick: (fruit: string) => void }) {
    const badge = useRenderBadge();
    return (
        <p className="box">
            <button onClick={() => onPick("🍎")}>사과 고르기</button> (memo 자식) {badge}
        </p>
    );
});
function CallbackWrong() {
    const [count, setCount] = useState(0);
    const [picked, setPicked] = useState("-");
    const onPick = (fruit: string) => setPicked(fruit); // 렌더마다 새 함수 → memo 가 "props 바뀜"으로 봄
    return (
        <div>
            부모 count: {count} <button onClick={() => setCount(c => c + 1)}>+1</button> 고른 것: {picked}
            <MemoButton onPick={onPick} />
        </div>
    );
}
function CallbackRight() {
    const [count, setCount] = useState(0);
    const [picked, setPicked] = useState("-");
    const onPick = useCallback((fruit: string) => setPicked(fruit), []); // 처음 만든 함수를 계속 씀
    return (
        <div>
            부모 count: {count} <button onClick={() => setCount(c => c + 1)}>+1</button> 고른 것: {picked}
            <MemoButton onPick={onPick} />
        </div>
    );
}

// ============================================================
// 예제 4. useMemo - 무거운 계산을 아끼기
// ============================================================
// 일부러 느린 계산: 1 ~ 20000 중 소수만 골라서, 검색어(숫자)를 포함하는 것만
function slowPrimes(filter: string): number[] {
    const primes: number[] = [];
    for (let n = 2; primes.length < 20000; n++) {
        let isPrime = true;
        for (let d = 2; d * d <= n; d++) {
            if (n % d === 0) {
                isPrime = false;
                break;
            }
        }
        if (isPrime) primes.push(n);
    }
    // 느리게 만들기 위해 한 번 더 전부 돌기
    let spin = 0;
    for (let i = 0; i < 15_000_000; i++) spin += i % 7;
    return primes.filter(p => String(p).includes(filter) && spin >= 0);
}

function PrimesWrong() {
    const [filter, setFilter] = useState("77");
    const [dark, setDark] = useState(false);
    const primes = slowPrimes(filter); // 테마만 바꿔도 다시 계산
    return <PrimesView filter={filter} setFilter={setFilter} dark={dark} setDark={setDark} primes={primes} />;
}
function PrimesRight() {
    const [filter, setFilter] = useState("77");
    const [dark, setDark] = useState(false);
    const primes = useMemo(() => slowPrimes(filter), [filter]); // filter 가 그대로면 지난 결과
    return <PrimesView filter={filter} setFilter={setFilter} dark={dark} setDark={setDark} primes={primes} />;
}

type PrimesViewProps = {
    filter: string;
    setFilter: (v: string) => void;
    dark: boolean;
    setDark: (f: (v: boolean) => boolean) => void;
    primes: number[];
};
// "누르고 나서 화면이 바뀔 때까지" 걸린 시간을 재서 보여 줌 (레슨용)
//  - 누른 시각은 이벤트 핸들러에서 ref 에 적고, 화면에 반영된 뒤(effect) 차이를 계산
function PrimesView({ filter, setFilter, dark, setDark, primes }: PrimesViewProps) {
    const pressedAtRef = useRef<number | null>(null);
    const tookRef = useRef<HTMLElement>(null);
    useEffect(() => {
        if (pressedAtRef.current === null || !tookRef.current) return;
        tookRef.current.textContent = `${(performance.now() - pressedAtRef.current).toFixed(1)}ms`;
        pressedAtRef.current = null;
    });
    const press = () => {
        pressedAtRef.current = performance.now();
    };
    return (
        <div style={{ background: dark ? "#24292f" : "transparent", color: dark ? "#fff" : "inherit", padding: 6, borderRadius: 6 }}>
            <input
                value={filter}
                onChange={e => {
                    press();
                    setFilter(e.target.value);
                }}
                size={6}
            />
            <button
                onClick={() => {
                    press();
                    setDark(v => !v);
                }}
            >
                테마 바꾸기
            </button>
            <p>
                "{filter}" 를 포함하는 소수 {primes.length} 개
            </p>
            <p>
                누르고 화면이 바뀔 때까지: <b className="took" ref={tookRef}>-</b>
            </p>
        </div>
    );
}

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄들은 일부러 틀리게 쓴 것 (호출하지 않는 함수)
// ============================================================
export function useTypeErrorExamples() {
    // @ts-expect-error 매개변수 타입이 없으면 any → (id: number) => … 처럼 적기
    const onSelect = useCallback(id => console.log(id), []);
    // @ts-expect-error memo 로 감싸도 props 타입은 그대로 → label 은 string
    const wrongProp = <MemoChild label={3} />;
    return [onSelect, wrongProp];
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="부모가 다시 그려지면 자식도" tryIt="+1 을 여러 번. 자식은 props 가 그대로인데도 그린 횟수가 같이 오름">
                <ParentRerender />
            </Example>
            <Example n={2} title="memo - props 가 같으면 건너뛰기" tryIt="양쪽 +1 을 여러 번. 오른쪽 자식은 1 그대로">
                <Compare wrong={<MemoParent useMemoChild={false} />} right={<MemoParent useMemoChild />} wrongLabel="그냥 컴포넌트" rightLabel="memo(컴포넌트)" />
            </Example>
            <Example n={3} title="함정: memo 자식에게 매번 새 함수" tryIt="양쪽 +1 을 여러 번. 둘 다 memo 인데 왼쪽은 자식도 다시 그림">
                <Compare wrong={<CallbackWrong />} right={<CallbackRight />} wrongLabel="onPick = (fruit) => …" rightLabel="useCallback(…, [])" />
            </Example>
            <Example n={4} title="useMemo - 무거운 계산 아끼기" tryIt="양쪽 테마 바꾸기를 여러 번. 왼쪽은 매번 수십 ms 걸려 버벅이고, 오른쪽은 바로. 숫자를 바꾸면 오른쪽도 다시 계산해서 느려짐">
                <Compare wrong={<PrimesWrong />} right={<PrimesRight />} wrongLabel="렌더마다 계산" rightLabel="useMemo(…, [filter])" />
            </Example>
        </>
    );
}
