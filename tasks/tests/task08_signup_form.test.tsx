// 과제 08 검사: npm run test:task -- task08
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { signupSchema, SignupForm } from "@target/task08_signup_form";

const valid = { username: "minsu", email: "minsu@example.com", age: 20, password: "password1", confirm: "password1", agree: true };

/** safeParse 결과에서 "칸 이름 → 첫 에러 메시지" */
function errorsOf(input: unknown): Record<string, string> {
    const result = signupSchema.safeParse(input);
    if (result.success) return {};
    const out: Record<string, string> = {};
    for (const issue of result.error.issues) out[String(issue.path[0])] ??= issue.message;
    return out;
}

describe("과제 08 signupSchema (화면 없이 스키마만)", () => {
    it("올바른 값은 통과", () => {
        expect(signupSchema.safeParse(valid).success).toBe(true);
    });

    it("칸마다 정해진 메시지", () => {
        expect(errorsOf({ ...valid, username: "ab" }).username).toBe("아이디는 3~12 글자");
        expect(errorsOf({ ...valid, username: "abcdefghijklm" }).username).toBe("아이디는 3~12 글자");
        expect(errorsOf({ ...valid, email: "minsu" }).email).toBe("이메일 형식이 아님");
        expect(errorsOf({ ...valid, age: Number.NaN }).age).toBe("나이는 숫자로");
        expect(errorsOf({ ...valid, age: "20" }).age).toBe("나이는 숫자로");
        expect(errorsOf({ ...valid, age: 13 }).age).toBe("14 세 이상");
        expect(errorsOf({ ...valid, password: "1234567" }).password).toBe("비밀번호는 8 글자 이상");
        expect(errorsOf({ ...valid, agree: false }).agree).toBe("약관에 동의해야 함");
    });

    it("비밀번호 확인이 다르면 confirm 칸에 '비밀번호가 다름'", () => {
        expect(errorsOf({ ...valid, confirm: "password2" })).toEqual({ confirm: "비밀번호가 다름" });
    });
});

describe("과제 08 회원가입 화면", () => {
    async function fill(user: ReturnType<typeof userEvent.setup>, v: Partial<Record<string, string>>) {
        const fields: [string, string][] = [
            ["아이디", "username"],
            ["이메일", "email"],
            ["나이", "age"],
            ["비밀번호", "password"],
            ["비밀번호 확인", "confirm"],
        ];
        for (const [label, key] of fields) if (v[key]) await user.type(screen.getByLabelText(label), v[key]!);
    }

    it("빈 채로 가입을 누르면 에러들이 보이고 onSubmit 은 안 불림", async () => {
        const user = userEvent.setup();
        const onSubmit = vi.fn();
        render(<SignupForm onSubmit={onSubmit} />);
        await user.click(screen.getByRole("button", { name: "가입" }));
        expect(await screen.findByText("아이디는 3~12 글자")).toBeInTheDocument();
        expect(screen.getByText("이메일 형식이 아님")).toBeInTheDocument();
        expect(screen.getByText("나이는 숫자로")).toBeInTheDocument();
        expect(screen.getByText("비밀번호는 8 글자 이상")).toBeInTheDocument();
        expect(screen.getByText("약관에 동의해야 함")).toBeInTheDocument();
        expect(onSubmit).not.toHaveBeenCalled();
    });

    it("비밀번호 확인이 다르면 '비밀번호가 다름'", async () => {
        const user = userEvent.setup();
        render(<SignupForm onSubmit={vi.fn()} />);
        await fill(user, { username: "minsu", email: "minsu@example.com", age: "20", password: "password1", confirm: "password2" });
        await user.click(screen.getByLabelText("약관 동의"));
        await user.click(screen.getByRole("button", { name: "가입" }));
        expect(await screen.findByText("비밀번호가 다름")).toBeInTheDocument();
        expect(screen.getAllByRole("alert")).toHaveLength(1);
    });

    it("올바르게 채우면 나이는 숫자로 바뀌어서 onSubmit 에 전달되고, 보내는 동안 '가입 중…'", async () => {
        const user = userEvent.setup();
        let finish = () => {};
        const onSubmit = vi.fn((_values: unknown) => new Promise<void>(r => (finish = r)));
        render(<SignupForm onSubmit={onSubmit} />);
        await fill(user, { username: "minsu", email: "minsu@example.com", age: "20", password: "password1", confirm: "password1" });
        await user.click(screen.getByLabelText("약관 동의"));
        await user.click(screen.getByRole("button", { name: "가입" }));
        expect(await screen.findByRole("button", { name: "가입 중…" })).toBeDisabled();
        expect(onSubmit.mock.calls[0]?.[0]).toEqual(valid);
        finish();
        expect(await screen.findByRole("button", { name: "가입" })).toBeEnabled();
    });
});
