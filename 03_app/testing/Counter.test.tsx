// 사용자가 보는 것(글자 · 버튼 이름)으로 찾고, 사용자가 하는 것(클릭)을 하고, 화면을 확인
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Counter } from "./Counter";

describe("Counter", () => {
    it("처음에는 0 을 보여 준다", () => {
        render(<Counter />);
        expect(screen.getByText("count: 0")).toBeInTheDocument();
    });

    it("+1 을 두 번 누르면 2 가 된다", async () => {
        const user = userEvent.setup();
        render(<Counter />);
        const plus = screen.getByRole("button", { name: "+1" }); // 버튼을 "이름"으로 찾기
        await user.click(plus);
        await user.click(plus);
        expect(screen.getByText("count: 2")).toBeInTheDocument();
    });

    it("초기화를 누르면 처음 값으로 돌아간다", async () => {
        const user = userEvent.setup();
        render(<Counter initial={5} />);
        await user.click(screen.getByRole("button", { name: "+1" }));
        await user.click(screen.getByRole("button", { name: "초기화" }));
        expect(screen.getByText("count: 5")).toBeInTheDocument();
    });
});
