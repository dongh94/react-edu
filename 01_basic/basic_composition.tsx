/**
 * 컴포넌트 합성 · 상태 끌어올리기
 * ------------------------------------------------------------
 * 한 줄 요약 : 작은 컴포넌트를 조립해서 큰 화면을 만든다. 여러 컴포넌트가 같은 값을 써야 하면 state 를 "공통 부모"로 올린다
 * 모양       : <Layout header={<Header />} sidebar={<Menu />}>본문</Layout>        ← 자리(슬롯)를 props 로
 *              부모: const [open, setOpen] = useState(0);  자식: <Panel isOpen={open === i} onOpen={() => setOpen(i)} />
 *
 * [상태를 어디에 둘까]
 *  1. 그 값을 쓰는 컴포넌트들을 찾는다
 *  2. 그들의 가장 가까운 공통 부모에 state 를 둔다
 *  3. 부모는 값을 props 로 내려 주고, 바꾸는 함수도 props 로 내려 준다 (basic_event 예제 5)
 *  → 한 컴포넌트만 쓰는 값은 그 컴포넌트 안에 (괜히 위로 올리지 않기)
 *
 * [이럴 땐 다른 것]
 *  - 아주 멀리 떨어진 컴포넌트들이 같은 값을 씀 (props 를 5 단계씩 내려야 함) → Context (02_hooks)
 *  - 앱 전체가 쓰는 값 (로그인 정보, 장바구니) → 전역 상태 라이브러리 (03_app)
 *
 * [함정]
 *  - 각자 state 를 가지면 서로 모름 → "하나만 열리는 아코디언"을 못 만듦 (예제 2)
 *  - 같은 값을 두 곳에 state 로 따로 들고 있으면 언젠가 어긋남 → 한 곳에만 두고 나머지는 계산 (예제 3)
 *  - 컴포넌트 "안에서" 컴포넌트를 정의하면 부모가 다시 그려질 때마다 새 컴포넌트가 되어 state 가 초기화 (예제 4)
 *
 * [타입]
 *  - 슬롯 props: header: ReactNode   /   자리에 아무것도 안 넣어도 되면 header?: ReactNode
 */
import { useState, type ReactNode } from "react";
import { Compare, Example, type LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = {
    order: 8,
    title: "합성 · 상태 끌어올리기",
    summary: "슬롯 props 로 조립하고, 여러 컴포넌트가 같은 값을 쓰면 state 를 공통 부모로 올린다.",
};

// ============================================================
// 예제 1. 슬롯 - children 말고도 자리를 여러 개
// ============================================================
type LayoutProps = {
    header: ReactNode;
    sidebar?: ReactNode;
    children: ReactNode;
};
function Layout({ header, sidebar, children }: LayoutProps) {
    return (
        <div style={{ border: "1px solid #d0d7de", borderRadius: 8, overflow: "hidden" }}>
            <div style={{ background: "#0969da", color: "white", padding: 8 }}>{header}</div>
            <div style={{ display: "flex" }}>
                {sidebar && <aside style={{ background: "#f6f8fa", padding: 8, width: 100 }}>{sidebar}</aside>}
                <div style={{ padding: 8 }}>{children}</div>
            </div>
        </div>
    );
}

// ============================================================
// 예제 2. 상태 끌어올리기 - 하나만 열리는 아코디언
// ============================================================
const faqs = [
    { q: "props 와 state 차이는?", a: "props 는 부모가 주는 값(읽기 전용), state 는 내가 기억하는 값." },
    { q: "key 는 왜 필요해?", a: "목록이 바뀔 때 어떤 항목이 어떤 항목인지 짝을 맞추려고." },
    { q: "언제 컴포넌트를 나눠?", a: "반복되거나, 이름을 붙이면 읽기 쉬워질 때." },
];
// 각자 state 를 가진 패널 → 서로 몰라서 여러 개가 동시에 열림
function SelfPanel({ q, a }: { q: string; a: string }) {
    const [open, setOpen] = useState(false);
    return (
        <div>
            <button onClick={() => setOpen(!open)}>
                {open ? "▼" : "▶"} {q}
            </button>
            {open && <p style={{ margin: "4px 0 4px 20px" }}>{a}</p>}
        </div>
    );
}
function AccordionWrong() {
    return (
        <div>
            {faqs.map(f => (
                <SelfPanel key={f.q} q={f.q} a={f.a} />
            ))}
        </div>
    );
}
// 열림 여부를 부모가 들고, 패널은 props 로 받기만 함
type PanelProps = { q: string; a: string; isOpen: boolean; onToggle: () => void };
function Panel({ q, a, isOpen, onToggle }: PanelProps) {
    return (
        <div>
            <button onClick={onToggle}>
                {isOpen ? "▼" : "▶"} {q}
            </button>
            {isOpen && <p style={{ margin: "4px 0 4px 20px" }}>{a}</p>}
        </div>
    );
}
function AccordionRight() {
    const [openIndex, setOpenIndex] = useState<number | null>(0);
    return (
        <div>
            {faqs.map((f, i) => (
                <Panel
                    key={f.q}
                    q={f.q}
                    a={f.a}
                    isOpen={openIndex === i}
                    onToggle={() => setOpenIndex(openIndex === i ? null : i)}
                />
            ))}
        </div>
    );
}

// ============================================================
// 예제 3. 형제끼리 값 공유 - 섭씨 ↔ 화씨
// ============================================================
// state 는 섭씨 하나만. 화씨는 렌더할 때 계산 (두 값을 따로 state 로 들면 어긋남)
type TempInputProps = { label: string; value: string; onChange: (value: string) => void };
function TempInput({ label, value, onChange }: TempInputProps) {
    return (
        <label style={{ marginRight: 12 }}>
            {label} <input value={value} onChange={e => onChange(e.target.value)} size={6} />
        </label>
    );
}
const round1 = (n: number) => String(Math.round(n * 10) / 10);
function Converter() {
    const [celsius, setCelsius] = useState("20");
    const c = Number(celsius);
    const fahrenheit = celsius === "" || Number.isNaN(c) ? "" : round1((c * 9) / 5 + 32);
    const setFromFahrenheit = (f: string) => setCelsius(f === "" || Number.isNaN(Number(f)) ? "" : round1(((Number(f) - 32) * 5) / 9));
    return (
        <div>
            <TempInput label="섭씨 °C" value={celsius} onChange={setCelsius} />
            <TempInput label="화씨 °F" value={fahrenheit} onChange={setFromFahrenheit} />
            <p>{c >= 30 ? "🥵 더워요" : c <= 0 ? "🥶 얼어요" : "🙂 괜찮아요"}</p>
        </div>
    );
}

// ============================================================
// 예제 4. 함정 - 컴포넌트 안에서 컴포넌트를 정의하면 state 가 날아감
// ============================================================
function MemoBox() {
    const [memo, setMemo] = useState("");
    return <input value={memo} onChange={e => setMemo(e.target.value)} placeholder="메모 입력" />;
}
function ParentWrong() {
    const [count, setCount] = useState(0);
    // 일부러 틀린 예제: 렌더할 때마다 "새로운" InnerMemo 함수가 만들어짐 → React 는 다른 컴포넌트로 봄
    // (린터도 "렌더 중에 컴포넌트를 만들지 말라"고 경고해 줌)
    function InnerMemo() {
        const [memo, setMemo] = useState("");
        return <input value={memo} onChange={e => setMemo(e.target.value)} placeholder="메모 입력" />;
    }
    return (
        <div>
            {/* eslint-disable-next-line react/static-components */}
            <InnerMemo />
            <button onClick={() => setCount(count + 1)}>부모 +1 ({count})</button>
        </div>
    );
}
function ParentRight() {
    const [count, setCount] = useState(0);
    return (
        <div>
            <MemoBox /> {/* 파일 맨 바깥에 정의된 컴포넌트 */}
            <button onClick={() => setCount(count + 1)}>부모 +1 ({count})</button>
        </div>
    );
}

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄은 일부러 틀리게 쓴 것
// ============================================================
export function typeErrorExamples() {
    // @ts-expect-error header 는 필수 슬롯 (sidebar 는 ? 라서 빼도 됨)
    const noHeader = <Layout>본문</Layout>;
    return [noHeader];
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="슬롯 - 자리를 props 로">
                <Layout header={<strong>📘 React 공부</strong>} sidebar={<span>메뉴</span>}>
                    본문은 children 으로
                </Layout>
                <div style={{ height: 8 }} />
                <Layout header="사이드바 없이">sidebar 는 선택 슬롯이라 빼도 됨</Layout>
            </Example>
            <Example n={2} title="상태 끌어올리기 - 하나만 열리는 아코디언" tryIt="질문을 여러 개 눌러 보기. 왼쪽은 여러 개가 같이 열리고, 오른쪽은 하나만 열림">
                <Compare wrong={<AccordionWrong />} right={<AccordionRight />} wrongLabel="패널마다 state" rightLabel="부모가 openIndex 하나로" />
            </Example>
            <Example n={3} title="형제끼리 값 공유 - 섭씨 ↔ 화씨" tryIt="어느 칸에 입력해도 다른 칸이 같이 바뀜">
                <Converter />
            </Example>
            <Example n={4} title="함정: 컴포넌트 안에서 컴포넌트 정의" tryIt="양쪽 메모 칸에 글자 입력 → '부모 +1'. 왼쪽은 메모가 사라짐">
                <Compare wrong={<ParentWrong />} right={<ParentRight />} wrongLabel="부모 안에서 정의" rightLabel="파일 맨 바깥에 정의" />
            </Example>
        </>
    );
}
