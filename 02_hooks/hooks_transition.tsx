/**
 * useTransition · useDeferredValue
 * ------------------------------------------------------------
 * 한 줄 요약 : 급한 업데이트(타자 · 클릭 반응)를 먼저 그리고, 무거운 화면은 "나중에, 끊어 가며" 그리기
 * 모양       : const deferred = useDeferredValue(text);         ← 값 쪽에서: 이 값으로 그리는 건 늦어도 됨
 *              const [isPending, startTransition] = useTransition();
 *              startTransition(() => setTab("posts"));          ← 바꾸는 쪽에서: 이 업데이트는 급하지 않음
 *
 * [왜 필요한가]
 *  - 보통 업데이트는 "다 그릴 때까지" 화면이 멈춤 → 무거운 목록이 있으면 타자가 버벅임 (예제 1 왼쪽)
 *  - 급하지 않다고 표시하면 React 가 무거운 그리기를 잘게 나눠 하다가, 더 급한 입력이 오면 멈추고 그것부터 처리
 *
 * [둘 중 무엇을]
 *  | 상황                                         | 쓸 것             |
 *  |----------------------------------------------|-------------------|
 *  | setState 를 내가 호출함 (탭 클릭 · 필터 버튼) | useTransition     |
 *  | 값만 받음 (props 로 온 검색어 등)             | useDeferredValue  |
 *  | 요청 횟수 자체를 줄이고 싶음                 | debounce (hooks_custom_hook 예제 5) |
 *
 * [함정]
 *  - 무거운 자식을 memo 로 감싸지 않으면 useDeferredValue 효과가 없음
 *    (급한 렌더 때 옛날 값으로도 결국 다 다시 그려 버림) → 예제 1 의 SlowList 는 memo
 *  - input 의 value 를 바꾸는 setState 는 transition 에 넣지 않기 → 입력칸이 늦게 따라옴
 *  - 계산 자체를 빠르게 해 주지는 않음. "멈춘 것처럼 보이는 것"을 막아 줄 뿐
 *  - 옛날 내용을 보여 주는 중이라는 표시(흐리게 · ⏳)를 같이 하기: text !== deferred, isPending
 *
 * [타입]
 *  - useTransition(): [boolean, (callback: () => void | Promise<void>) => void]
 *  - useDeferredValue<T>(value: T): T  → 넘긴 값과 같은 타입
 */
import { memo, useDeferredValue, useState, useTransition } from "react";
import { Compare, Example, type LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = {
    order: 6,
    title: "useTransition · useDeferredValue",
    summary: "급한 업데이트를 먼저, 무거운 화면은 나중에 끊어 가며. 입력이 버벅이지 않게.",
};

// ============================================================
// 무거운 목록 (일부러 느리게): 항목 하나 그릴 때마다 계산을 조금씩
// ============================================================
function spin(times: number) {
    let x = 0;
    for (let i = 0; i < times; i++) x += i % 3;
    return x;
}

function SlowItem({ text, n }: { text: string; n: number }) {
    spin(150_000); // 항목 하나에 약 0.3ms → 250 개면 약 80ms
    return (
        <li>
            {text || "(빈 칸)"} #{n}
        </li>
    );
}

const SlowList = memo(function SlowList({ text }: { text: string }) {
    const items = Array.from({ length: 250 }, (_, i) => i + 1);
    return (
        <ul style={{ height: 90, overflow: "auto", margin: 0, fontSize: 12 }}>
            {items.map(n => (
                <SlowItem key={n} text={text} n={n} />
            ))}
        </ul>
    );
});

// ============================================================
// 예제 1. useDeferredValue - 입력은 바로, 목록은 나중에
// ============================================================
function TypingWrong() {
    const [text, setText] = useState("");
    return (
        <div>
            <input value={text} onChange={e => setText(e.target.value)} placeholder="빠르게 타자 치기" />
            <SlowList text={text} />
        </div>
    );
}
function TypingRight() {
    const [text, setText] = useState("");
    const deferred = useDeferredValue(text); // 입력칸은 text, 목록은 deferred
    const stale = text !== deferred;         // 목록이 아직 옛날 값으로 그려져 있음
    return (
        <div>
            <input value={text} onChange={e => setText(e.target.value)} placeholder="빠르게 타자 치기" />
            <div style={{ opacity: stale ? 0.5 : 1 }}>
                <SlowList text={deferred} />
            </div>
        </div>
    );
}

// ============================================================
// 예제 2. useTransition - 무거운 탭으로 바꾸는 중에도 다른 탭을 누를 수 있게
// ============================================================
type Tab = "about" | "posts" | "contact";
const tabNames: Record<Tab, string> = { about: "소개", posts: "글 목록 (느림)", contact: "연락처" };

function TabContent({ tab }: { tab: Tab }) {
    if (tab === "about") return <p>안녕하세요 👋</p>;
    if (tab === "contact") return <p>📮 hello@example.com</p>;
    return <SlowList text="글" />;
}

function TabsWrong() {
    const [tab, setTab] = useState<Tab>("about");
    return (
        <div>
            {(Object.keys(tabNames) as Tab[]).map(t => (
                <button key={t} onClick={() => setTab(t)} style={{ fontWeight: t === tab ? 700 : 400 }}>
                    {tabNames[t]}
                </button>
            ))}
            <TabContent tab={tab} />
        </div>
    );
}
function TabsRight() {
    const [tab, setTab] = useState<Tab>("about");
    const [isPending, startTransition] = useTransition();
    const select = (t: Tab) => startTransition(() => setTab(t)); // "급하지 않은" 업데이트
    return (
        <div>
            {(Object.keys(tabNames) as Tab[]).map(t => (
                <button key={t} onClick={() => select(t)} style={{ fontWeight: t === tab ? 700 : 400 }}>
                    {tabNames[t]}
                </button>
            ))}
            {isPending && <span> ⏳</span>}
            <div style={{ opacity: isPending ? 0.5 : 1 }}>
                <TabContent tab={tab} />
            </div>
        </div>
    );
}

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄들은 일부러 틀리게 쓴 것 (호출하지 않는 함수)
// ============================================================
export function useTypeErrorExamples() {
    const [, startTransition] = useTransition();
    // @ts-expect-error startTransition 에는 값이 아니라 "업데이트를 하는 함수"를 넘김 → () => setTab("posts")
    const wrong1 = () => startTransition("posts");
    const deferred = useDeferredValue(3);
    // @ts-expect-error 넘긴 값이 number 라서 결과도 number
    const wrong2: string = deferred;
    return [wrong1, wrong2];
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="useDeferredValue - 입력은 바로, 목록은 나중에" tryIt="양쪽에 빠르게 타자 치기. 왼쪽은 글자가 뚝뚝 끊겨 나오고, 오른쪽은 입력은 부드럽고 목록만 흐렸다가 따라옴">
                <Compare wrong={<TypingWrong />} right={<TypingRight />} wrongLabel="목록에 text 그대로" rightLabel="useDeferredValue(text)" />
            </Example>
            <Example n={2} title="useTransition - 무거운 탭으로 바꾸는 중에도" tryIt="양쪽 '글 목록' 을 누르고 바로 '연락처'. 왼쪽은 글 목록을 다 그릴 때까지 멈춤, 오른쪽은 ⏳ 가 뜨고 바로 연락처로">
                <Compare wrong={<TabsWrong />} right={<TabsRight />} wrongLabel="setTab(t)" rightLabel="startTransition(() => setTab(t))" />
            </Example>
        </>
    );
}
