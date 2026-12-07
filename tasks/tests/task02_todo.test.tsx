// 과제 02 검사: npm run test:task -- task02
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { TodoApp } from "@target/task02_todo";

async function setup(...texts: string[]) {
    const user = userEvent.setup();
    render(<TodoApp />);
    for (const t of texts) {
        await user.type(screen.getByPlaceholderText("할 일 입력"), t);
        await user.click(screen.getByRole("button", { name: "추가" }));
    }
    return user;
}
const items = () => screen.queryAllByRole("listitem");

describe("과제 02 할 일 목록", () => {
    it("추가 버튼으로 추가하면 목록에 생기고 입력칸이 비워진다", async () => {
        await setup("우유 사기");
        expect(items()).toHaveLength(1);
        expect(items()[0]).toHaveTextContent("우유 사기");
        expect(screen.getByPlaceholderText("할 일 입력")).toHaveValue("");
    });

    it("Enter 로도 추가된다", async () => {
        const user = await setup();
        await user.type(screen.getByPlaceholderText("할 일 입력"), "빵 사기{Enter}");
        expect(items()).toHaveLength(1);
    });

    it("빈 칸 · 공백만 있으면 추가하지 않는다. 앞뒤 공백은 지운다", async () => {
        const user = await setup("   ");
        expect(items()).toHaveLength(0);
        await user.type(screen.getByPlaceholderText("할 일 입력"), "  운동  {Enter}");
        expect(screen.getByLabelText("운동")).toBeInTheDocument();
    });

    it("'남은 할 일: N개' 는 완료하지 않은 개수", async () => {
        const user = await setup("A", "B", "C");
        expect(screen.getByText("남은 할 일: 3개")).toBeInTheDocument();
        await user.click(screen.getByLabelText("B")); // 체크박스는 label 로 찾음
        expect(screen.getByLabelText("B")).toBeChecked();
        expect(screen.getByText("남은 할 일: 2개")).toBeInTheDocument();
    });

    it("삭제 버튼은 그 항목만 지운다", async () => {
        const user = await setup("A", "B");
        await user.click(within(items()[0]).getByRole("button", { name: "삭제" }));
        expect(items()).toHaveLength(1);
        expect(items()[0]).toHaveTextContent("B");
    });

    it("필터: 전체 · 할 일 · 완료. 남은 개수는 필터와 상관없이 전체 기준", async () => {
        const user = await setup("A", "B", "C");
        await user.click(screen.getByLabelText("A"));
        await user.click(screen.getByRole("button", { name: "완료" }));
        expect(items()).toHaveLength(1);
        expect(items()[0]).toHaveTextContent("A");
        expect(screen.getByText("남은 할 일: 2개")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "할 일" }));
        expect(items().map(li => li.textContent)).toEqual(["B삭제", "C삭제"]);
        await user.click(screen.getByRole("button", { name: "전체" }));
        expect(items()).toHaveLength(3);
    });
});
