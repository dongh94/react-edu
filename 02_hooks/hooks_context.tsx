/**
 * Context (createContext · useContext)
 * ------------------------------------------------------------
 * 한 줄 요약 : 중간 컴포넌트를 거치지 않고, 멀리 있는 자식에게 값을 바로 건네는 통로
 * 모양       : const ThemeContext = createContext<Theme>("light");          ← 파일 맨 바깥에서 한 번
 *              <ThemeContext value={theme}> … </ThemeContext>              ← 값을 주는 쪽 (React 19)
 *              const theme = useContext(ThemeContext);                     ← 받는 쪽 (어느 깊이든)
 *              (React 18 까지는 <ThemeContext.Provider value={…}> 로 썼음. 지금도 동작함)
 *
 * [언제 쓰나]
 *  - 여러 단계 아래로 props 를 "전달만" 하고 있을 때 (prop drilling, 예제 1)
 *  - 앱 전체에서 쓰는 값: 테마 · 로그인한 사용자 · 언어 설정
 *  - useReducer 와 같이 쓰면 작은 "전역 상태" (예제 5)
 *
 * [이럴 땐 다른 것]
 *  | 상황                                     | 쓸 것                                  |
 *  |------------------------------------------|----------------------------------------|
 *  | 한두 단계만 내려 주면 됨                 | 그냥 props (더 읽기 쉬움)              |
 *  | 중간 컴포넌트가 모양만 잡고 내용은 부모 것 | children 으로 합성 (basic_composition) |
 *  | 자주 바뀌는 큰 전역 상태, 서버 데이터    | 03_app 의 전역 상태 · 데이터 라이브러리 |
 *
 * [함정]
 *  - Provider 바깥에서 useContext → 에러 없이 createContext 의 기본값이 나옴 (예제 3)
 *    → 기본값을 null 로 두고, 커스텀 훅에서 null 이면 에러를 던지게 (예제 2 의 useTheme)
 *  - value 가 바뀌면 그 context 를 쓰는 컴포넌트가 "전부" 다시 그려짐
 *    → 서로 다른 때 바뀌는 값은 context 를 나누기 (예제 4)
 *  - value={{ a, b }} 처럼 매번 새 객체를 주면, 부모가 다시 그릴 때마다 쓰는 쪽도 다 다시 그림
 *  - createContext 를 컴포넌트 안에서 만들면 렌더마다 다른 context → 항상 파일 맨 바깥
 *
 * [타입]
 *  - createContext<타입>(기본값). 기본값이 없으면 createContext<타입 | null>(null)
 *  - useContext 결과가 "타입 | null" 이면 매번 ?. 를 써야 함 → 커스텀 훅에서 null 을 한 번에 걸러 주기
 */
import { createContext, useContext, useReducer, useState, type ReactNode } from "react";
import { Compare, Example, useRenderBadge, type LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = {
    order: 2,
    title: "Context",
    summary: "중간을 거치지 않고 멀리 있는 자식에게 값 건네기. 바뀌면 쓰는 쪽이 전부 다시 그려진다.",
};

type Theme = "light" | "dark";
const themeStyle = (theme: Theme) =>
    theme === "dark" ? { background: "#24292f", color: "#fff", padding: 6, borderRadius: 6 } : { background: "#fff", color: "#24292f", padding: 6, borderRadius: 6, border: "1px solid #d0d7de" };

// ============================================================
// 예제 1. props 로 전달만 하기 (prop drilling) vs Context
// ============================================================
// ❌ Page 와 Sidebar 는 theme 을 쓰지도 않는데 받아서 넘겨 주기만 함
function DrillPage({ theme }: { theme: Theme }) {
    return <DrillSidebar theme={theme} />;
}
function DrillSidebar({ theme }: { theme: Theme }) {
    return <DrillButton theme={theme} />;
}
function DrillButton({ theme }: { theme: Theme }) {
    return <button style={themeStyle(theme)}>버튼 ({theme})</button>;
}

// ✅ 중간은 아무것도 모르고, 필요한 곳에서만 꺼내 씀
const SimpleThemeContext = createContext<Theme>("light");
function CtxPage() {
    return <CtxSidebar />;
}
function CtxSidebar() {
    return <CtxButton />;
}
function CtxButton() {
    const theme = useContext(SimpleThemeContext);
    return <button style={themeStyle(theme)}>버튼 ({theme})</button>;
}

function DrillingDemo() {
    const [theme, setTheme] = useState<Theme>("light");
    const toggle = <button onClick={() => setTheme(t => (t === "light" ? "dark" : "light"))}>테마 바꾸기</button>;
    return (
        <Compare
            wrongLabel="props 로 3 단계 전달"
            rightLabel="Context"
            wrong={
                <div>
                    {toggle}
                    <DrillPage theme={theme} />
                </div>
            }
            right={
                <div>
                    {toggle}
                    <SimpleThemeContext value={theme}>
                        <CtxPage />
                    </SimpleThemeContext>
                </div>
            }
        />
    );
}
// (여기서는 둘 다 잘 동작함. 차이는 코드: 중간 컴포넌트가 theme 을 몰라도 되는가)

// ============================================================
// 예제 2. 값 + 바꾸는 함수를 같이 - Provider 컴포넌트와 커스텀 훅
// ============================================================
type ThemeValue = { theme: Theme; toggle: () => void };
const ThemeContext = createContext<ThemeValue | null>(null); // 기본값 없음 → Provider 가 꼭 있어야 함

function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setTheme] = useState<Theme>("light");
    const toggle = () => setTheme(t => (t === "light" ? "dark" : "light"));
    return <ThemeContext value={{ theme, toggle }}>{children}</ThemeContext>;
}

// 쓰는 쪽은 이 훅만 알면 됨. Provider 를 빠뜨리면 바로 알려 줌
function useTheme(): ThemeValue {
    const value = useContext(ThemeContext);
    if (value === null) throw new Error("useTheme 은 <ThemeProvider> 안에서만 쓸 수 있음");
    return value;
}

function ThemedCard() {
    const { theme } = useTheme();
    return <div style={themeStyle(theme)}>카드 ({theme})</div>;
}
function ThemeToggleButton() {
    const { theme, toggle } = useTheme();
    return <button onClick={toggle}>{theme === "light" ? "🌙 어둡게" : "☀️ 밝게"}</button>;
}

// ============================================================
// 예제 3. 함정 - Provider 바깥에서 useContext
// ============================================================
// 기본값이 있는 context 는 Provider 가 없어도 에러 없이 기본값("light")을 돌려줌 → 실수를 못 알아챔
function OutsideDemo() {
    const [theme, setTheme] = useState<Theme>("light");
    return (
        <div>
            <button onClick={() => setTheme(t => (t === "light" ? "dark" : "light"))}>테마 바꾸기 (지금: {theme})</button>
            <Compare
                wrongLabel="Provider 바깥에 둠"
                rightLabel="Provider 안에 둠"
                wrong={
                    <>
                        <SimpleThemeContext value={theme}>
                            <p>Provider 는 여기까지</p>
                        </SimpleThemeContext>
                        <CtxButton />
                    </>
                }
                right={
                    <SimpleThemeContext value={theme}>
                        <p>Provider 안</p>
                        <CtxButton />
                    </SimpleThemeContext>
                }
            />
        </div>
    );
}

// ============================================================
// 예제 4. 함정 - 하나의 context 에 다 넣으면 상관없는 컴포넌트도 다시 그림
// ============================================================
type AppValue = { user: string; theme: Theme };
const AppContext = createContext<AppValue>({ user: "", theme: "light" });

function OneCtxUserName() {
    const { user } = useContext(AppContext);
    const badge = useRenderBadge();
    return <p className="box">사용자: {user} {badge}</p>;
}
function OneCtxThemeLabel() {
    const { theme } = useContext(AppContext); // theme 만 쓰는데 user 가 바뀌어도 다시 그림
    const badge = useRenderBadge();
    return <p className="box">테마: {theme} {badge}</p>;
}

const UserContext = createContext("");
const ThemeOnlyContext = createContext<Theme>("light");
function SplitUserName() {
    const user = useContext(UserContext);
    const badge = useRenderBadge();
    return <p className="box">사용자: {user} {badge}</p>;
}
function SplitThemeLabel() {
    const theme = useContext(ThemeOnlyContext); // user 가 바뀌어도 이 값은 그대로 → 안 그림
    const badge = useRenderBadge();
    return <p className="box">테마: {theme} {badge}</p>;
}

// 자식들을 바깥에서 한 번만 만들어 두면 (상수), 부모가 다시 그려도 context 가 바뀐 자식만 다시 그림
const oneCtxChildren = (
    <>
        <OneCtxUserName />
        <OneCtxThemeLabel />
    </>
);
const splitChildren = (
    <>
        <SplitUserName />
        <SplitThemeLabel />
    </>
);

let userNo = 1;
function SplitDemo() {
    const [user, setUser] = useState("민수");
    const theme: Theme = "light";
    const changeUser = () => setUser(`사용자${userNo++}`);
    return (
        <Compare
            wrongLabel="context 하나에 { user, theme }"
            rightLabel="context 를 나눔"
            wrong={
                <div>
                    <button onClick={changeUser}>사용자 바꾸기</button>
                    <AppContext value={{ user, theme }}>{oneCtxChildren}</AppContext>
                </div>
            }
            right={
                <div>
                    <button onClick={changeUser}>사용자 바꾸기</button>
                    <UserContext value={user}>
                        <ThemeOnlyContext value={theme}>{splitChildren}</ThemeOnlyContext>
                    </UserContext>
                </div>
            }
        />
    );
}

// ============================================================
// 예제 5. useReducer + Context = 작은 전역 상태 (장바구니)
// ============================================================
type CartItem = { name: string; qty: number };
type CartAction = { type: "add"; name: string } | { type: "clear" };

function cartReducer(items: CartItem[], action: CartAction): CartItem[] {
    switch (action.type) {
        case "add": {
            const found = items.find(i => i.name === action.name);
            if (found) return items.map(i => (i.name === action.name ? { ...i, qty: i.qty + 1 } : i));
            return [...items, { name: action.name, qty: 1 }];
        }
        case "clear":
            return [];
    }
}

// state 와 dispatch 를 나눠 두면, 담기 버튼(dispatch 만 씀)은 장바구니가 바뀌어도 다시 안 그림
const CartStateContext = createContext<CartItem[] | null>(null);
const CartDispatchContext = createContext<((action: CartAction) => void) | null>(null);

function CartProvider({ children }: { children: ReactNode }) {
    const [items, dispatch] = useReducer(cartReducer, []);
    return (
        <CartStateContext value={items}>
            <CartDispatchContext value={dispatch}>{children}</CartDispatchContext>
        </CartStateContext>
    );
}
function useCart() {
    const items = useContext(CartStateContext);
    if (items === null) throw new Error("<CartProvider> 안에서만 쓸 수 있음");
    return items;
}
function useCartDispatch() {
    const dispatch = useContext(CartDispatchContext);
    if (dispatch === null) throw new Error("<CartProvider> 안에서만 쓸 수 있음");
    return dispatch;
}

function ProductList() {
    const dispatch = useCartDispatch();
    const badge = useRenderBadge();
    return (
        <div className="box">
            상품 {badge}
            <div>
                {["사과", "우유", "빵"].map(name => (
                    <button key={name} onClick={() => dispatch({ type: "add", name })}>
                        {name} 담기
                    </button>
                ))}
            </div>
        </div>
    );
}
function CartSummary() {
    const items = useCart();
    const dispatch = useCartDispatch();
    const badge = useRenderBadge();
    const total = items.reduce((sum, i) => sum + i.qty, 0);
    return (
        <div className="box">
            🛒 {total} 개 {badge}
            <div>{items.map(i => `${i.name} × ${i.qty}`).join(", ") || "비어 있음"}</div>
            <button onClick={() => dispatch({ type: "clear" })}>비우기</button>
        </div>
    );
}
// 둘은 서로 props 로 연결되어 있지 않음. 같은 Provider 안에 있을 뿐
const cartChildren = (
    <>
        <ProductList />
        <CartSummary />
    </>
);

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄들은 일부러 틀리게 쓴 것 (호출하지 않는 함수)
// ============================================================
export function useTypeErrorExamples() {
    const value = useContext(ThemeContext);
    // @ts-expect-error value 는 null 일 수 있음 → 커스텀 훅(useTheme)에서 null 을 걸러 주기
    const theme1 = value.theme;
    // @ts-expect-error Theme 은 "light" | "dark" 만 → "blue" 는 못 넣음
    const wrongValue = <SimpleThemeContext value="blue">{null}</SimpleThemeContext>;
    return [theme1, wrongValue];
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="props 로 전달만 하기 vs Context" tryIt="양쪽 결과는 같음. 코드 보기로 DrillPage · DrillSidebar 가 theme 을 받아 넘기기만 하는 것을 확인">
                <DrillingDemo />
            </Example>
            <Example n={2} title="값 + 바꾸는 함수 - Provider 컴포넌트와 useTheme 훅" tryIt="버튼과 카드는 서로 모르지만 같은 theme 을 씀">
                <ThemeProvider>
                    <ThemeToggleButton />
                    <ThemedCard />
                </ThemeProvider>
            </Example>
            <Example n={3} title="함정: Provider 바깥에서 useContext" tryIt="테마 바꾸기. 왼쪽 버튼은 에러도 없이 계속 light (기본값)">
                <OutsideDemo />
            </Example>
            <Example n={4} title="함정: context 하나에 다 넣기" tryIt="양쪽 사용자 바꾸기. 왼쪽은 theme 만 쓰는 '테마' 칸도 그린 횟수가 오름">
                <SplitDemo />
            </Example>
            <Example n={5} title="useReducer + Context = 작은 전역 상태" tryIt="담기를 여러 번. 장바구니만 다시 그려지고, 상품 목록(dispatch 만 씀)은 그대로">
                <CartProvider>{cartChildren}</CartProvider>
            </Example>
        </>
    );
}
