/**
 * [풀이] 과제 05. 장바구니 (useReducer + Context) ★★★
 * ------------------------------------------------------------
 * [풀이 아이디어]
 *  - 바꾸는 규칙은 cartReducer 한 곳 → 화면 없이 함수만 따로 테스트할 수 있음
 *  - "decrease" 에서 qty 가 0 이 되면 목록에서 빼기: map 으로 줄인 뒤 filter(qty > 0)
 *  - 개수 · 합계는 state 로 두지 않고 items 로 계산
 *  - Context 는 items 와 dispatch 를 나눠서 → 담기 버튼(dispatch 만 씀)은 장바구니가 바뀌어도 안 그림
 *
 * [함정]
 *  - reducer 안에서 found.qty++ → 원래 객체를 바꿈 (테스트의 Object.freeze 에서 에러)
 *  - switch 에 return 을 빠뜨리면 undefined 가 state 가 됨 → 반환 타입 CartItem[] 을 적어 두면 TS 가 잡아 줌
 *  - 1,000 단위 쉼표: toLocaleString("ko-KR")
 */
import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from "react";
import type { LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = { order: 5, title: "[풀이] 장바구니 ★★★", summary: "규칙은 reducer 한 곳, state 와 dispatch 를 나눈 Context. 합계는 계산." };

export type Product = { id: number; name: string; price: number };
export type CartItem = Product & { qty: number };
export type CartAction =
    | { type: "add"; product: Product }
    | { type: "decrease"; id: number }
    | { type: "remove"; id: number }
    | { type: "clear" };

export function cartReducer(items: CartItem[], action: CartAction): CartItem[] {
    switch (action.type) {
        case "add": {
            const found = items.some(i => i.id === action.product.id);
            if (found) return items.map(i => (i.id === action.product.id ? { ...i, qty: i.qty + 1 } : i));
            return [...items, { ...action.product, qty: 1 }];
        }
        case "decrease":
            return items.map(i => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i)).filter(i => i.qty > 0);
        case "remove":
            return items.filter(i => i.id !== action.id);
        case "clear":
            return [];
    }
}

export const products: Product[] = [
    { id: 1, name: "사과", price: 3000 },
    { id: 2, name: "우유", price: 2500 },
    { id: 3, name: "빵", price: 4000 },
];

const CartItemsContext = createContext<CartItem[] | null>(null);
const CartDispatchContext = createContext<Dispatch<CartAction> | null>(null);

function CartProvider({ children }: { children: ReactNode }) {
    const [items, dispatch] = useReducer(cartReducer, []);
    return (
        <CartItemsContext value={items}>
            <CartDispatchContext value={dispatch}>{children}</CartDispatchContext>
        </CartItemsContext>
    );
}
function useCartItems() {
    const items = useContext(CartItemsContext);
    if (!items) throw new Error("<CartProvider> 안에서만");
    return items;
}
function useCartDispatch() {
    const dispatch = useContext(CartDispatchContext);
    if (!dispatch) throw new Error("<CartProvider> 안에서만");
    return dispatch;
}

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

function CartCount() {
    const count = useCartItems().reduce((sum, i) => sum + i.qty, 0);
    return <p>🛒 {count}</p>;
}
function ProductList() {
    const dispatch = useCartDispatch();
    return (
        <div>
            {products.map(p => (
                <button key={p.id} onClick={() => dispatch({ type: "add", product: p })}>
                    {p.name} 담기
                </button>
            ))}
        </div>
    );
}
function Cart() {
    const items = useCartItems();
    const dispatch = useCartDispatch();
    if (items.length === 0) return <p>장바구니가 비었어요</p>;
    const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    return (
        <div>
            <ul>
                {items.map(i => (
                    <li key={i.id}>
                        {i.name} × {i.qty}
                        <button aria-label={`${i.name} 하나 빼기`} onClick={() => dispatch({ type: "decrease", id: i.id })}>
                            −
                        </button>
                        <button aria-label={`${i.name} 삭제`} onClick={() => dispatch({ type: "remove", id: i.id })}>
                            🗑
                        </button>
                    </li>
                ))}
            </ul>
            <p>합계: {won(total)}</p>
            <button onClick={() => dispatch({ type: "clear" })}>비우기</button>
        </div>
    );
}

export function ShopApp() {
    return (
        <CartProvider>
            <CartCount />
            <ProductList />
            <Cart />
        </CartProvider>
    );
}

export default function Task() {
    return <ShopApp />;
}
