/**
 * 과제 05. 장바구니 (useReducer + Context) ★★★
 * ------------------------------------------------------------
 * 쓰는 것 : useReducer · action 유니온 타입 · Context · 커스텀 훅     (복습: 02_hooks 1 · 2 예제 5 · 3)
 * 만들 것 : 상품을 담고 · 빼고 · 지우는 장바구니. 바꾸는 규칙은 cartReducer 한 곳에
 *
 * [cartReducer 규칙] ← 화면 없이 함수만 테스트함 (원래 state 를 바꾸면 실패)
 *  - { type: "add", product }  : 없으면 qty 1 로 뒤에 추가, 있으면 qty + 1
 *  - { type: "decrease", id }  : qty - 1, 0 이 되면 목록에서 빼기
 *  - { type: "remove", id }    : 개수와 상관없이 빼기
 *  - { type: "clear" }         : 전부 비우기
 *
 * [화면 규칙] ← tasks/tests/task05_cart.test.tsx 가 확인하는 것
 *  1. 맨 위 "🛒 N" (담긴 전체 개수). 이 컴포넌트는 Context 로 장바구니를 읽기 (props 로 내려받지 않기)
 *  2. 상품마다 버튼 "사과 담기" · "우유 담기" · "빵 담기"
 *  3. 담긴 상품마다 <li>: "사과 × 2" + 버튼 2 개 (aria-label="사과 하나 빼기", aria-label="사과 삭제")
 *  4. "합계: 8,500원" (1,000 단위 쉼표) + "비우기" 버튼
 *  5. 비었으면 목록 · 합계 대신 "장바구니가 비었어요"
 *
 * [확인]  npm run test:task -- task05
 *
 * [힌트]
 *  - 있으면 qty + 1: items.map(i => i.id === id ? { ...i, qty: i.qty + 1 } : i)
 *  - 0 이 되면 빼기: map 으로 줄인 다음 .filter(i => i.qty > 0)
 *  - Context 두 개 (items 용, dispatch 용) + useCartItems() · useCartDispatch() 훅
 *  - 쉼표: (8500).toLocaleString("ko-KR") → "8,500"
 */
import type { LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = { order: 5, title: "장바구니 ★★★", summary: "useReducer + Context. 담기 · 빼기 · 삭제 · 합계, 규칙은 reducer 한 곳에." };

export type Product = { id: number; name: string; price: number };
export type CartItem = Product & { qty: number };
export type CartAction =
    | { type: "add"; product: Product }
    | { type: "decrease"; id: number }
    | { type: "remove"; id: number }
    | { type: "clear" };

export function cartReducer(items: CartItem[], action: CartAction): CartItem[] {
    // TODO: action.type 마다 새 배열을 돌려주기
    void action;
    return items;
}

export const products: Product[] = [
    { id: 1, name: "사과", price: 3000 },
    { id: 2, name: "우유", price: 2500 },
    { id: 3, name: "빵", price: 4000 },
];

export function ShopApp() {
    // TODO: useReducer(cartReducer, []) + Context Provider, CartCount · ProductList · Cart 컴포넌트
    return <p>장바구니가 비었어요</p>;
}

export default function Task() {
    return <ShopApp />;
}
