/**
 * 전역 상태 - Zustand
 * ------------------------------------------------------------
 * 한 줄 요약 : 컴포넌트 밖에 있는 작은 저장소. 어디서든 훅으로 꺼내 쓰고, "고른 값"이 바뀔 때만 다시 그림
 * 모양       : const useCounterStore = create<CounterState>()(set => ({
 *                  count: 0,
 *                  plus: () => set(s => ({ count: s.count + 1 })),   ← set 은 합쳐 줌 (나머지 필드 유지)
 *              }));
 *              const count = useCounterStore(s => s.count);          ← 셀렉터: 이 값이 바뀔 때만 다시 그림
 *
 * [Context(+useReducer) vs Zustand]
 *  |                         | Context                                   | Zustand                            |
 *  |-------------------------|-------------------------------------------|------------------------------------|
 *  | Provider                | 필요                                      | 필요 없음 (모듈에 하나)            |
 *  | 다시 그리는 범위        | value 가 바뀌면 쓰는 컴포넌트 전부        | 셀렉터로 고른 값이 바뀐 컴포넌트만 |
 *  | React 밖에서 읽기 · 쓰기 | 안 됨                                    | useStore.getState() / setState()   |
 *  | 새로고침해도 유지       | 직접 구현                                 | persist 미들웨어 (예제 4)          |
 *  | 어울리는 곳             | 테마 · 로그인 정보처럼 드물게 바뀌는 값   | 장바구니 · 편집기 상태처럼 자주 바뀌는 값 |
 *
 * [무엇을 전역에 두나]
 *  - 서버 데이터 → TanStack Query (전역 state 에 복사하지 않기)
 *  - 한 화면에서만 쓰는 값 → useState
 *  - 여러 화면이 같이 쓰는 "클라이언트 상태" → Zustand
 *
 * [함정]
 *  - 셀렉터 없이 useStore() 로 통째로 → 상관없는 값이 바뀌어도 다시 그림 (예제 2)
 *  - 셀렉터에서 새 객체를 돌려주면 (s => ({ a: s.a, b: s.b })) 매번 "바뀜" → 무한 렌더 에러
 *    → useShallow(s => ({ … })) 로 감싸기, 또는 값 하나씩 꺼내기 (예제 3)
 *  - set 안에서 state 를 직접 바꾸지 않기 (s.items.push) → 새 배열 · 객체로 (useState 와 같음)
 *
 * [타입]
 *  - create<타입>()(…) 처럼 괄호가 두 번 (미들웨어와 같이 쓸 때 타입 추론 때문)
 *  - 셀렉터의 반환 타입이 그대로 훅의 반환 타입: useCounterStore(s => s.count) → number
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useShallow } from "zustand/react/shallow";
import { Compare, Example, useRenderBadge, type LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = {
    order: 4,
    title: "전역 상태 (Zustand)",
    summary: "Provider 없는 작은 저장소. 셀렉터로 필요한 값만 골라야 그 값이 바뀔 때만 다시 그린다.",
};

// ============================================================
// 예제 1. 저장소 만들기 · 멀리 떨어진 컴포넌트가 같이 쓰기
// ============================================================
type CounterState = {
    count: number;
    plus: () => void;
    reset: () => void;
};
const useCounterStore = create<CounterState>()(set => ({
    count: 0,
    plus: () => set(s => ({ count: s.count + 1 })),
    reset: () => set({ count: 0 }),
}));

function Header() {
    const count = useCounterStore(s => s.count);
    return <p className="box">🔝 헤더: {count}</p>;
}
function Footer() {
    const plus = useCounterStore(s => s.plus); // 함수도 셀렉터로 (함수는 안 바뀌므로 다시 그리지 않음)
    const reset = useCounterStore(s => s.reset);
    return (
        <p className="box">
            🔚 푸터: <button onClick={plus}>+1</button>
            <button onClick={reset}>초기화</button>
            {/* React 밖(일반 함수 · setTimeout)에서도 읽고 쓸 수 있음 */}
            <button onClick={() => setTimeout(() => useCounterStore.setState(s => ({ count: s.count + 10 })), 500)}>0.5 초 뒤 +10 (getState/setState)</button>
        </p>
    );
}

// ============================================================
// 예제 2. 함정 - 셀렉터 없이 통째로 꺼내기
// ============================================================
type ProfileState = {
    name: string;
    clicks: number;
    click: () => void;
};
const useProfileStore = create<ProfileState>()(set => ({
    name: "민수",
    clicks: 0,
    click: () => set(s => ({ clicks: s.clicks + 1 })),
}));

function NameWhole() {
    const { name } = useProfileStore(); // 저장소 전체를 구독 → clicks 가 바뀌어도 다시 그림
    const badge = useRenderBadge();
    return (
        <p className="box">
            이름: {name} {badge}
        </p>
    );
}
function NameSelected() {
    const name = useProfileStore(s => s.name); // name 만 구독
    const badge = useRenderBadge();
    return (
        <p className="box">
            이름: {name} {badge}
        </p>
    );
}
function ClickButton() {
    const clicks = useProfileStore(s => s.clicks);
    const click = useProfileStore(s => s.click);
    return <button onClick={click}>클릭 수 +1 ({clicks})</button>;
}

// ============================================================
// 예제 3. 값 여러 개를 한 번에 - useShallow
// ============================================================
function CounterPanel() {
    // ❌ useCounterStore(s => ({ count: s.count, plus: s.plus })) 는 매번 새 객체 → 무한 렌더 에러
    // ✅ useShallow: 객체 "안의 값"이 같으면 같은 것으로 봄
    const { count, plus } = useCounterStore(useShallow(s => ({ count: s.count, plus: s.plus })));
    return (
        <p>
            예제 1 과 같은 저장소: {count} <button onClick={plus}>+1</button>
        </p>
    );
}

// ============================================================
// 예제 4. persist - 새로고침해도 남는 장바구니
// ============================================================
type CartItem = { name: string; price: number; qty: number };
type CartState = {
    items: CartItem[];
    add: (name: string, price: number) => void;
    clear: () => void;
};
const useCartStore = create<CartState>()(
    persist(
        set => ({
            items: [],
            add: (name, price) =>
                set(s => {
                    const found = s.items.find(i => i.name === name);
                    return {
                        items: found ? s.items.map(i => (i.name === name ? { ...i, qty: i.qty + 1 } : i)) : [...s.items, { name, price, qty: 1 }],
                    };
                }),
            clear: () => set({ items: [] }),
        }),
        { name: "react_study.cart" }, // localStorage 에 이 이름으로 저장
    ),
);

function Shop() {
    const add = useCartStore(s => s.add);
    return (
        <div>
            <button onClick={() => add("사과", 3000)}>사과 3,000</button>
            <button onClick={() => add("우유", 2500)}>우유 2,500</button>
        </div>
    );
}
function CartBadge() {
    // 계산한 값(숫자)을 고르면, 숫자가 같을 땐 다시 그리지 않음
    const total = useCartStore(s => s.items.reduce((sum, i) => sum + i.price * i.qty, 0));
    const count = useCartStore(s => s.items.reduce((sum, i) => sum + i.qty, 0));
    const clear = useCartStore(s => s.clear);
    return (
        <p className="box">
            🛒 {count} 개 · {total.toLocaleString()} 원 <button onClick={clear}>비우기</button>
        </p>
    );
}

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄들은 일부러 틀리게 쓴 것 (호출하지 않는 함수)
// ============================================================
export function useTypeErrorExamples() {
    // @ts-expect-error 저장소에 없는 필드 → 셀렉터 타입이 잡아 줌
    const missing = useCounterStore(s => s.total);
    // @ts-expect-error count 는 number → 문자열을 넣을 수 없음
    const wrongSet = () => useCounterStore.setState({ count: "1" });
    return [missing, wrongSet];
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="저장소 만들기 · 멀리 떨어진 컴포넌트가 같이 쓰기" tryIt="푸터의 +1 → 헤더 숫자가 바뀜. 둘은 props 도 Provider 도 없이 연결됨">
                <Header />
                <p style={{ color: "#999" }}>… (사이에 다른 컴포넌트가 많다고 치고) …</p>
                <Footer />
            </Example>
            <Example n={2} title="함정: 셀렉터 없이 통째로" tryIt="클릭 수 +1 을 여러 번. 왼쪽 이름 칸은 이름이 그대로인데도 그린 횟수가 오름">
                <ClickButton />
                <Compare wrong={<NameWhole />} right={<NameSelected />} wrongLabel="const { name } = useStore()" rightLabel="useStore(s => s.name)" />
            </Example>
            <Example n={3} title="값 여러 개를 한 번에 - useShallow">
                <CounterPanel />
            </Example>
            <Example n={4} title="persist - 새로고침해도 남는 장바구니" tryIt="몇 개 담고 새로고침(⌘R). 장바구니가 그대로">
                <Shop />
                <CartBadge />
            </Example>
        </>
    );
}
