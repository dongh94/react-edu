// 과제 05 검사: npm run test:task -- task05
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { cartReducer, ShopApp, type CartItem } from "@target/task05_cart";

const apple = { id: 1, name: "사과", price: 3000 };
const milk = { id: 2, name: "우유", price: 2500 };

/** 안쪽 객체까지 얼려서, reducer 가 원래 state 를 바꾸면 에러가 나게 */
function freeze(items: CartItem[]): CartItem[] {
    return Object.freeze(items.map(i => Object.freeze({ ...i }))) as CartItem[];
}

describe("과제 05 cartReducer (화면 없이 함수만)", () => {
    it("처음 담으면 qty 1 로 추가", () => {
        expect(cartReducer(freeze([]), { type: "add", product: apple })).toEqual([{ ...apple, qty: 1 }]);
    });

    it("이미 있으면 qty + 1 (원래 배열 · 객체는 그대로)", () => {
        const before = freeze([{ ...apple, qty: 1 }, { ...milk, qty: 1 }]);
        const after = cartReducer(before, { type: "add", product: apple });
        expect(after).toEqual([{ ...apple, qty: 2 }, { ...milk, qty: 1 }]);
        expect(after).not.toBe(before);
    });

    it("decrease: qty - 1, 0 이 되면 목록에서 빠짐", () => {
        const before = freeze([{ ...apple, qty: 2 }, { ...milk, qty: 1 }]);
        expect(cartReducer(before, { type: "decrease", id: 1 })).toEqual([{ ...apple, qty: 1 }, { ...milk, qty: 1 }]);
        expect(cartReducer(before, { type: "decrease", id: 2 })).toEqual([{ ...apple, qty: 2 }]);
    });

    it("remove 는 개수와 상관없이 빼고, clear 는 전부 비움", () => {
        const before = freeze([{ ...apple, qty: 3 }, { ...milk, qty: 1 }]);
        expect(cartReducer(before, { type: "remove", id: 1 })).toEqual([{ ...milk, qty: 1 }]);
        expect(cartReducer(before, { type: "clear" })).toEqual([]);
    });
});

describe("과제 05 장바구니 화면", () => {
    const button = (name: string) => screen.getByRole("button", { name });

    it("처음에는 '🛒 0' 과 '장바구니가 비었어요'", () => {
        render(<ShopApp />);
        expect(screen.getByText("🛒 0")).toBeInTheDocument();
        expect(screen.getByText("장바구니가 비었어요")).toBeInTheDocument();
    });

    it("담으면 '이름 × 개수', 위쪽 개수 · 합계가 바뀜", async () => {
        const user = userEvent.setup();
        render(<ShopApp />);
        await user.click(button("사과 담기"));
        await user.click(button("사과 담기"));
        await user.click(button("우유 담기"));
        const items = screen.getAllByRole("listitem");
        expect(items[0]).toHaveTextContent("사과 × 2");
        expect(items[1]).toHaveTextContent("우유 × 1");
        expect(screen.getByText("🛒 3")).toBeInTheDocument();
        expect(screen.getByText("합계: 8,500원")).toBeInTheDocument();
    });

    it("'사과 하나 빼기' · '사과 삭제' · '비우기'", async () => {
        const user = userEvent.setup();
        render(<ShopApp />);
        await user.click(button("사과 담기"));
        await user.click(button("사과 담기"));
        await user.click(button("빵 담기"));
        await user.click(button("사과 하나 빼기"));
        expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("사과 × 1");
        await user.click(button("사과 삭제"));
        expect(screen.getAllByRole("listitem")).toHaveLength(1);
        expect(screen.getByText("합계: 4,000원")).toBeInTheDocument();
        await user.click(button("비우기"));
        expect(screen.getByText("장바구니가 비었어요")).toBeInTheDocument();
        expect(screen.getByText("🛒 0")).toBeInTheDocument();
    });
});
