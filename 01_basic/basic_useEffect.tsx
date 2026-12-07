/**
 * useEffect 기초
 * ------------------------------------------------------------
 * 한 줄 요약 : 렌더가 끝난 "뒤에" React 바깥(브라우저 API, 타이머, 서버)과 맞추는 일을 한다
 * 모양       : useEffect(() => {
 *                  할 일 (구독, 타이머 시작, 요청 …)
 *                  return () => { 정리 (구독 해제, 타이머 정지, 요청 무시) };
 *              }, [의존값들]);
 *
 * [의존성 배열]
 *  | 두 번째 인자 | 언제 실행                                  |
 *  |--------------|--------------------------------------------|
 *  | 없음         | 매 렌더마다 (거의 안 씀)                   |
 *  | []           | 처음 화면에 나타날 때 한 번                |
 *  | [a, b]       | 처음 + a 나 b 가 바뀐 뒤마다               |
 *  → 정리 함수는 "다음 effect 실행 전" 과 "화면에서 사라질 때" 실행
 *
 * [언제 쓰나]
 *  - 브라우저 API 와 맞추기: document.title, window 이벤트 (resize, scroll, keydown)
 *  - 타이머: setInterval / setTimeout
 *  - 화면이 열리면 데이터 불러오기 (단, 실무에선 TanStack Query 같은 도구를 더 많이 씀 → 03_app)
 *
 * [이럴 땐 쓰지 않기] ★ useEffect 를 가장 많이 잘못 쓰는 경우
 *  - 다른 state 로 계산되는 값 → effect + setState 말고 렌더 중에 그냥 계산
 *      ❌ useEffect(() => setFullName(first + last), [first, last])
 *      ✅ const fullName = first + last
 *  - 버튼 클릭 등 "사용자 행동" 때문에 하는 일 → 이벤트 핸들러에서 바로
 *
 * [함정]
 *  - 정리 함수를 빼먹으면 타이머 · 이벤트 리스너가 계속 쌓임 (예제 3)
 *  - 개발 모드(StrictMode)에선 처음에 effect → 정리 → effect 를 일부러 한 번 더 실행함
 *    → 정리 함수가 제대로 있는지 검사하려는 것. 배포 빌드에선 한 번만 실행
 *  - 응답이 늦게 온 옛날 요청이 최신 결과를 덮어씀 (경쟁 상태, 예제 5) → 정리 함수에서 무시 표시
 *  - effect 안에서 쓰는 state · props 는 의존성 배열에 다 넣기 (빼먹으면 옛날 값을 씀 → npm run lint 가 알려 줌)
 *
 * [타입]
 *  - effect 함수를 async 로 만들 수 없음 (Promise 를 돌려주면 안 됨) → 안에서 async 함수를 만들어 호출
 */
import { useEffect, useState } from "react";
import { Compare, Example, type LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = {
    order: 9,
    title: "useEffect 기초",
    summary: "렌더 뒤에 React 바깥과 맞추는 일. 정리 함수 꼭. 계산으로 되는 값엔 쓰지 않기.",
};

// ============================================================
// 예제 1. document.title 을 state 와 맞추기
// ============================================================
function TitleCounter() {
    const [count, setCount] = useState(0);
    useEffect(() => {
        document.title = `클릭 ${count}번`;          // count 가 바뀐 뒤마다
        return () => {
            document.title = "React 공부";           // 화면에서 사라지면 원래대로
        };
    }, [count]);
    return <button onClick={() => setCount(count + 1)}>클릭 {count}번 (브라우저 탭 제목을 보세요)</button>;
}

// ============================================================
// 예제 2. 의존성 배열 - 언제 실행되나 (콘솔로 확인)
// ============================================================
function DepsDemo() {
    const [a, setA] = useState(0);
    const [b, setB] = useState(0);
    useEffect(() => {
        console.log("[] → 처음 한 번");
    }, []);
    useEffect(() => {
        console.log(`[a] → a 가 바뀜: ${a}`);
    }, [a]);
    useEffect(() => {
        console.log(`[a, b] → a 나 b 가 바뀜: ${a}, ${b}`);
    }, [a, b]);
    return (
        <div>
            <button onClick={() => setA(a + 1)}>a + 1 ({a})</button>
            <button onClick={() => setB(b + 1)}>b + 1 ({b})</button>
        </div>
    );
}

// ============================================================
// 예제 3. 함정 - 타이머 정리 함수
// ============================================================
function TimerWrong() {
    const [sec, setSec] = useState(0);
    useEffect(() => {
        setInterval(() => setSec(s => s + 1), 1000); // 멈추는 코드가 없음
    }, []);
    return <p>⏱ {sec}초</p>;
}
function TimerRight() {
    const [sec, setSec] = useState(0);
    useEffect(() => {
        const id = setInterval(() => setSec(s => s + 1), 1000);
        return () => clearInterval(id);               // 정리: 타이머 멈추기
    }, []);
    return <p>⏱ {sec}초</p>;
}
function Toggleable({ children }: { children: React.ReactNode }) {
    const [show, setShow] = useState(true);
    return (
        <div>
            <button onClick={() => setShow(!show)}>{show ? "숨기기" : "보이기"}</button>
            {show && children}
        </div>
    );
}

// ============================================================
// 예제 4. window 이벤트 구독 + 해제
// ============================================================
function WindowWidth() {
    const [width, setWidth] = useState(window.innerWidth);
    useEffect(() => {
        const onResize = () => setWidth(window.innerWidth);
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize); // 같은 함수로 해제
    }, []);
    return <p>창 너비: {width}px {width < 768 ? "(모바일 크기)" : "(데스크톱 크기)"}</p>;
}

// ============================================================
// 예제 5. 함정 - 늦게 온 옛날 응답이 최신 결과를 덮어씀 (경쟁 상태)
// ============================================================
// 가짜 검색 API: 검색어가 짧을수록 응답이 늦게 옴 (실제 서버에서도 응답 순서는 보장되지 않음)
const words = ["react", "redux", "recoil", "remix", "router", "vite", "vue", "svelte"];
type SearchResult = { query: string; items: string[] };
function fakeSearch(query: string): Promise<SearchResult> {
    const delay = Math.max(100, 1200 - query.length * 300);
    return new Promise(resolve =>
        setTimeout(() => resolve({ query, items: words.filter(w => w.startsWith(query)) }), delay),
    );
}
function SearchWrong() {
    const [query, setQuery] = useState("");
    const [result, setResult] = useState<SearchResult | null>(null);
    useEffect(() => {
        if (!query) return;
        fakeSearch(query).then(setResult); // 먼저 보낸 요청이 나중에 도착하면 그대로 덮어씀
    }, [query]);
    return <SearchView query={query} setQuery={setQuery} result={result} />;
}
function SearchRight() {
    const [query, setQuery] = useState("");
    const [result, setResult] = useState<SearchResult | null>(null);
    useEffect(() => {
        if (!query) return;
        let ignore = false;                              // 이 effect 가 아직 "최신"인가?
        fakeSearch(query).then(r => {
            if (!ignore) setResult(r);
        });
        return () => {
            ignore = true;                               // 검색어가 바뀌면 이전 요청의 결과는 무시
        };
    }, [query]);
    return <SearchView query={query} setQuery={setQuery} result={result} />;
}
type SearchViewProps = { query: string; setQuery: (q: string) => void; result: SearchResult | null };
function SearchView({ query, setQuery, result }: SearchViewProps) {
    const mismatch = result !== null && query !== "" && result.query !== query;
    return (
        <div>
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="re…" size={10} />
            {result && (
                <p style={{ color: mismatch ? "crimson" : undefined }}>
                    "{result.query}" 결과: {result.items.join(", ") || "없음"}
                    {mismatch && ` ← 지금 검색어는 "${query}"`}
                </p>
            )}
        </div>
    );
}

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄은 일부러 틀리게 쓴 것 (호출하지 않는 함수)
// ============================================================
export function useTypeErrorExamples() {
    // @ts-expect-error effect 함수는 async 로 못 만듦 (Promise 를 돌려주게 됨). 린터도 같은 실수를 경고해 줌
    useEffect(async () => { // eslint-disable-line react-hooks/exhaustive-deps

        await fakeSearch("re");
    }, []);
    // ✅ 이렇게: 안에서 async 함수를 만들어 호출
    useEffect(() => {
        const load = async () => {
            await fakeSearch("re");
        };
        load();
    }, []);
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="document.title 맞추기" tryIt="버튼을 누를 때마다 브라우저 탭 제목이 바뀜. 다른 레슨으로 가면 원래 제목으로">
                <TitleCounter />
            </Example>
            <Example n={2} title="의존성 배열 - 언제 실행되나" tryIt="개발자 도구 콘솔을 열고 a, b 를 눌러 보기 (처음 로그가 두 번씩 찍히는 건 StrictMode 때문)">
                <DepsDemo />
            </Example>
            <Example n={3} title="함정: 타이머 정리 함수" tryIt="왼쪽은 1 초에 2 씩 오름 (개발 모드가 effect 를 두 번 실행 → 안 멈춘 타이머가 2 개)">
                <Compare
                    wrong={
                        <Toggleable>
                            <TimerWrong />
                        </Toggleable>
                    }
                    right={
                        <Toggleable>
                            <TimerRight />
                        </Toggleable>
                    }
                    wrongLabel="정리 함수 없음"
                    rightLabel="return () => clearInterval(id)"
                />
            </Example>
            <Example n={4} title="window 이벤트 구독 + 해제" tryIt="브라우저 창 크기를 바꿔 보기">
                <WindowWidth />
            </Example>
            <Example n={5} title="함정: 늦게 온 옛날 응답 (경쟁 상태)" tryIt="양쪽에 'rea' 를 빠르게 입력하고 1 초 기다리기. 왼쪽은 결과가 'r' 기준으로 되돌아감">
                <Compare wrong={<SearchWrong />} right={<SearchRight />} wrongLabel="응답을 그대로 반영" rightLabel="ignore 표시로 옛날 응답 무시" />
            </Example>
        </>
    );
}
