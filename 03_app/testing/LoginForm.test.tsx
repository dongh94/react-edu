// 입력칸은 label 로 찾기 (화면을 읽는 사람 · 스크린 리더와 같은 방법), 콜백은 vi.fn() 으로 "불렸는지" 확인
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LoginForm } from "./LoginForm";

describe("LoginForm", () => {
    it("이메일 형식이 틀리면 에러를 보여 주고 onLogin 을 부르지 않는다", async () => {
        const user = userEvent.setup();
        const onLogin = vi.fn(); // 가짜 함수: 몇 번, 무엇으로 불렸는지 기록
        render(<LoginForm onLogin={onLogin} />);

        await user.type(screen.getByLabelText("이메일"), "minsu");
        await user.click(screen.getByRole("button", { name: "로그인" }));

        expect(screen.getByRole("alert")).toHaveTextContent("이메일 형식이 아님");
        expect(onLogin).not.toHaveBeenCalled();
    });

    it("올바르게 입력하면 이메일과 함께 onLogin 을 부른다", async () => {
        const user = userEvent.setup();
        const onLogin = vi.fn();
        render(<LoginForm onLogin={onLogin} />);

        await user.type(screen.getByLabelText("이메일"), "minsu@example.com");
        await user.type(screen.getByLabelText("비밀번호"), "1234");
        await user.click(screen.getByRole("button", { name: "로그인" }));

        expect(onLogin).toHaveBeenCalledWith("minsu@example.com");
        expect(screen.queryByRole("alert")).not.toBeInTheDocument(); // "없음" 확인은 queryBy
    });
});
