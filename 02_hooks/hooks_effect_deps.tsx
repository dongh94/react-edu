/**
 * useEffect 심화 - 필요 없는 effect 와 의존성 함정
 * ------------------------------------------------------------
 * 한 줄 요약 : effect 는 "React 바깥과 맞추기"에만. 계산으로 되는 건 계산으로, 의존성은 빠짐없이 · 원시값으로
 * 모양       : useEffect(() => { 바깥과 맞추기; return 정리; }, [이 안에서 쓰는 props · state 전부]);
 *
 * [effect 가 필요 없는 경우] ← 가장 흔한 실수
 *  | 하고 싶은 것                          | effect 대신                                    |
 *  |---------------------------------------|------------------------------------------------|
 *  | 다른 state 로 계산되는 값             | 렌더 중에 그냥 계산 (예제 1)                   |
 *  | 무거운 계산을 아끼기                  | useMemo (hooks_memo)                           |
 *  | 버튼 눌렀을 때 요청 · 알림            | 이벤트 핸들러 안에서 바로                      |
 *  | props 가 바뀌면 state 를 처음값으로   | key 를 바꿔서 새로 만들기 (basic_conditional 예제 6) |
 *  | 부모에게 바뀐 값 알리기               | 바꾸는 이벤트 핸들러에서 onChange 도 같이 호출 |
 *
 * [effect 가 맞는 경우]
 *  - 타이머 · 구독(window 이벤트, WebSocket) · DOM 직접 다루기 · 화면에 보일 때 데이터 불러오기 (예제 4)
 *
 * [의존성 함정]
 *  - 렌더 중에 만든 객체 · 배열 · 함수를 의존성에 → 매 렌더마다 "바뀐 것"으로 봄 → 매번 실행 (예제 2)
 *    → 원시값(문자열 · 숫자)을 의존성에, 또는 객체/함수를 effect 안에서 만들기
 *  - 의존성을 빼먹으면 effect 안의 값이 처음 렌더의 값에 고정됨 (stale closure, 예제 3)
 *    → 린터(exhaustive-deps)가 알려 줌. 무시하지 말고 updater 함수 c => c + 1 등으로 해결
 *  - effect 안에서 setState → 의존성 바뀜 → 또 실행 … 무한 반복 (예제 2 를 setState 로 바꾸면 이렇게 됨)
 *
 * [타입]
 *  - effect 함수는 아무것도 안 돌려주거나 정리 함수만 돌려줌 → async 함수를 바로 넘기면 에러 (basic_useEffect)
 *  - 정리 함수 안에서 쓰는 ignore 같은 변수는 let 으로 effect 안에 선언
 */
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Compare, Example, useRenderBadge, type LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = {
    order: 4,
    title: "useEffect 심화",
    summary: "계산으로 되는 건 effect 없이. 의존성에 렌더 중에 만든 객체를 넣지 않기. 빠진 의존성은 옛날 값에 갇힌다.",
};

// ============================================================
// 예제 1. 함정 - 계산할 수 있는 값을 effect + state 로
// ============================================================
function FullNameWrong() {
    const [first, setFirst] = useState("길동");
    const [last, setLast] = useState("홍");
    const [fullName, setFullName] = useState("");
    useEffect(() => {
        // 일부러 틀린 예제 (린터도 경고): 화면에 한 번 그린 뒤, 또 한 번 그리게 만듦
        // eslint-disable-next-line react/set-state-in-effect
        setFullName(last + first);
    }, [first, last]);
    const badge = useRenderBadge();
    return <NameInputs first={first} last={last} setFirst={setFirst} setLast={setLast} fullName={fullName} badge={badge} />;
}
function FullNameRight() {
    const [first, setFirst] = useState("길동");
    const [last, setLast] = useState("홍");
    const fullName = last + first; // 렌더 중에 계산 → state 도 effect 도 필요 없음
    const badge = useRenderBadge();
    return <NameInputs first={first} last={last} setFirst={setFirst} setLast={setLast} fullName={fullName} badge={badge} />;
}

type NameInputsProps = {
    first: string;
    last: string;
    setFirst: (v: string) => void;
    setLast: (v: string) => void;
    fullName: string;
    badge: ReactNode;
};
function NameInputs({ first, last, setFirst, setLast, fullName, badge }: NameInputsProps) {
    return (
        <div>
            <input value={last} onChange={e => setLast(e.target.value)} size={4} />
            <input value={first} onChange={e => setFirst(e.target.value)} size={6} />
            <p>
                이름: {fullName} {badge}
            </p>
        </div>
    );
}

// ============================================================
// 예제 2. 함정 - 렌더 중에 만든 객체를 의존성에
// ============================================================
// 가짜 검색 요청: 보낼 때마다 실행 횟수를 화면 글자에 직접 적음
// (횟수를 state 로 두면 그 자체로 다시 그리게 되므로 ref 로 셈. 레슨용 방법)
type SearchOptions = { query: string; limit: number };
function sendSearch(_options: SearchOptions, runsRef: RefObject<number>, outRef: RefObject<HTMLElement | null>) {
    runsRef.current += 1;
    if (outRef.current) outRef.current.textContent = String(runsRef.current);
}

function SearchOptionsWrong() {
    const [query, setQuery] = useState("react");
    const [unrelated, setUnrelated] = useState(0);
    const runsRef = useRef(0);
    const outRef = useRef<HTMLElement>(null);
    const options = { query, limit: 10 }; // 렌더마다 새 객체 → 내용이 같아도 "다른 값"
    useEffect(() => {
        sendSearch(options, runsRef, outRef);
    }, [options]); // eslint-disable-line react-hooks/exhaustive-deps -- 일부러 틀린 예제 (린터도 경고)
    return <OptionsView query={query} setQuery={setQuery} unrelated={unrelated} setUnrelated={setUnrelated} outRef={outRef} />;
}
function SearchOptionsRight() {
    const [query, setQuery] = useState("react");
    const [unrelated, setUnrelated] = useState(0);
    const runsRef = useRef(0);
    const outRef = useRef<HTMLElement>(null);
    useEffect(() => {
        const options = { query, limit: 10 }; // 객체는 effect 안에서 만들기 → 의존성은 query (문자열)
        sendSearch(options, runsRef, outRef);
    }, [query]);
    return <OptionsView query={query} setQuery={setQuery} unrelated={unrelated} setUnrelated={setUnrelated} outRef={outRef} />;
}

type OptionsViewProps = {
    query: string;
    setQuery: (q: string) => void;
    unrelated: number;
    setUnrelated: (f: (n: number) => number) => void;
    outRef: RefObject<HTMLElement | null>;
};
function OptionsView({ query, setQuery, unrelated, setUnrelated, outRef }: OptionsViewProps) {
    return (
        <div>
            <button onClick={() => setUnrelated(n => n + 1)}>상관없는 값 +1 ({unrelated})</button>
            <button onClick={() => setQuery(query === "react" ? "vue" : "react")}>검색어 바꾸기 ({query})</button>
            <p>effect 실행 횟수: <b ref={outRef}>0</b></p>
        </div>
    );
}

// ============================================================
// 예제 3. 함정 - 의존성을 빼먹으면 옛날 값에 갇힘 (stale closure)
// ============================================================
function TickerWrong() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        // 이 함수는 처음 렌더(count = 0)에서 만들어짐 → 1 초마다 0 + 1 = 1 만 넣음
        const id = setInterval(() => setCount(count + 1), 1000);
        return () => clearInterval(id);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps -- 일부러 틀린 예제 (린터도 경고)
    return <p>⏱ {count}</p>;
}
function TickerRight() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        // updater 함수: "지금 값"을 React 가 넣어 줌 → count 를 의존성에 안 넣어도 됨
        const id = setInterval(() => setCount(c => c + 1), 1000);
        return () => clearInterval(id);
    }, []);
    return <p>⏱ {count}</p>;
}
function TickerDemo() {
    const [on, setOn] = useState(false);
    return (
        <div>
            <button onClick={() => setOn(v => !v)}>{on ? "멈추기 (없애기)" : "시작"}</button>
            {on && <Compare wrong={<TickerWrong />} right={<TickerRight />} wrongLabel="setCount(count + 1), []" rightLabel="setCount(c => c + 1), []" />}
        </div>
    );
}

// ============================================================
// 예제 4. effect 가 맞는 경우 - 데이터 불러오기 기본 틀
// ============================================================
type User = { id: number; name: string; city: string };
const fakeUsers: User[] = [
    { id: 1, name: "민수", city: "서울" },
    { id: 2, name: "지영", city: "부산" },
    { id: 3, name: "준호", city: "제주" },
];
function fetchUser(id: number): Promise<User> {
    return new Promise((resolve, reject) =>
        setTimeout(() => {
            const user = fakeUsers.find(u => u.id === id);
            if (user) resolve(user);
            else reject(new Error(`${id}번 사용자 없음`));
        }, 400),
    );
}

type FetchState = { status: "loading" } | { status: "success"; user: User } | { status: "error"; error: string };

function UserProfile({ userId }: { userId: number }) {
    const [state, setState] = useState<FetchState>({ status: "loading" });
    useEffect(() => {
        let ignore = false; // 1. 늦게 온 옛날 응답 무시용
        fetchUser(userId) // 2. 의존성은 userId (원시값)
            .then(user => !ignore && setState({ status: "success", user }))
            .catch((e: Error) => !ignore && setState({ status: "error", error: e.message }));
        return () => {
            ignore = true; // 3. userId 가 바뀌거나 사라지면
        };
    }, [userId]);

    if (state.status === "loading") return <p>⏳ 불러오는 중</p>;
    if (state.status === "error") return <p style={{ color: "crimson" }}>⚠️ {state.error}</p>;
    return (
        <p>
            {state.user.name} · {state.user.city}
        </p>
    );
}
function FetchDemo() {
    const [userId, setUserId] = useState(1);
    return (
        <div>
            {[1, 2, 3, 4].map(id => (
                <button key={id} onClick={() => setUserId(id)} style={{ fontWeight: id === userId ? 700 : 400 }}>
                    {id}번
                </button>
            ))}
            {/* key={userId}: 사용자가 바뀌면 새로 만들어서 "loading" 부터 시작 (effect 안에서 setState 로 되돌리지 않음) */}
            <UserProfile key={userId} userId={userId} />
        </div>
    );
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="함정: 계산할 수 있는 값을 effect + state 로" tryIt="양쪽 이름 칸에 한 글자씩 입력. 왼쪽은 그린 횟수가 2 씩, 오른쪽은 1 씩">
                <Compare wrong={<FullNameWrong />} right={<FullNameRight />} wrongLabel="useEffect → setFullName" rightLabel="렌더 중에 계산" />
            </Example>
            <Example n={2} title="함정: 렌더 중에 만든 객체를 의존성에" tryIt="양쪽 '상관없는 값 +1' 을 여러 번. 왼쪽은 effect 가 매번 실행됨 (처음 2 는 개발 모드가 두 번 실행해서)">
                <Compare wrong={<SearchOptionsWrong />} right={<SearchOptionsRight />} wrongLabel="[options] (객체)" rightLabel="[query] (문자열)" />
            </Example>
            <Example n={3} title="함정: 의존성을 빼먹으면 옛날 값에 갇힘" tryIt="시작을 누르고 몇 초 기다리기. 왼쪽은 1 에서 멈춤">
                <TickerDemo />
            </Example>
            <Example n={4} title="effect 가 맞는 경우 - 데이터 불러오기 기본 틀" tryIt="1 ~ 3 번은 사용자, 4 번은 에러. 빠르게 여러 번 눌러도 마지막 것만 보임">
                <FetchDemo />
            </Example>
        </>
    );
}
