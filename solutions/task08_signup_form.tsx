/**
 * [풀이] 과제 08. 회원가입 폼 (react-hook-form + zod) ★★★★
 * ------------------------------------------------------------
 * [풀이 아이디어]
 *  - 규칙은 전부 signupSchema 에. 타입은 z.infer 로 뽑아서 두 번 쓰지 않기
 *  - 두 칸 비교(비밀번호 확인)는 객체 단위 .refine(…, { path: ["confirm"] }) → 에러가 confirm 칸에 붙음
 *  - 약관 동의는 z.literal(true, "메시지") → false 면 그 메시지
 *  - 나이는 register("age", { valueAsNumber: true }) → 빈 칸 · 글자는 NaN → z.number 의 메시지
 *  - 에러 문장은 칸마다 같은 모양이라 작은 컴포넌트(FieldError)로
 *
 * [함정]
 *  - valueAsNumber 를 빼먹으면 "20" (문자열) → 숫자를 넣어도 "나이는 숫자로" (app_react_hook_form 예제 2)
 *  - 체크박스는 register 하면 boolean. z.boolean() 만 쓰면 false 도 통과 → literal(true)
 *  - onSubmit 이 async 면 handleSubmit 이 끝날 때까지 isSubmitting 이 true → 버튼 글자 바꾸기에 그대로 쓰면 됨
 */
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = { order: 8, title: "[풀이] 회원가입 폼 ★★★★", summary: "규칙은 zod 스키마 한 곳에. refine 의 path, literal(true), valueAsNumber." };

export const signupSchema = z
    .object({
        username: z.string().min(3, "아이디는 3~12 글자").max(12, "아이디는 3~12 글자"),
        email: z.email("이메일 형식이 아님"),
        age: z.number("나이는 숫자로").min(14, "14 세 이상"),
        password: z.string().min(8, "비밀번호는 8 글자 이상"),
        confirm: z.string(),
        agree: z.literal(true, "약관에 동의해야 함"),
    })
    .refine(v => v.password === v.confirm, { message: "비밀번호가 다름", path: ["confirm"] });

export type SignupValues = z.infer<typeof signupSchema>;

function FieldError({ message }: { message?: string }) {
    if (!message) return null;
    return (
        <p role="alert" style={{ color: "crimson", fontSize: 13, margin: "2px 0 6px" }}>
            {message}
        </p>
    );
}

export function SignupForm({ onSubmit }: { onSubmit: (values: SignupValues) => void | Promise<void> }) {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<SignupValues>({ resolver: zodResolver(signupSchema) });

    return (
        <form onSubmit={handleSubmit(values => onSubmit(values))} style={{ display: "grid", maxWidth: 320, gap: 2 }}>
            <label>
                아이디 <input {...register("username")} />
            </label>
            <FieldError message={errors.username?.message} />
            <label>
                이메일 <input {...register("email")} />
            </label>
            <FieldError message={errors.email?.message} />
            <label>
                나이 <input type="number" {...register("age", { valueAsNumber: true })} />
            </label>
            <FieldError message={errors.age?.message} />
            <label>
                비밀번호 <input type="password" {...register("password")} />
            </label>
            <FieldError message={errors.password?.message} />
            <label>
                비밀번호 확인 <input type="password" {...register("confirm")} />
            </label>
            <FieldError message={errors.confirm?.message} />
            <label>
                <input type="checkbox" {...register("agree")} /> 약관 동의
            </label>
            <FieldError message={errors.agree?.message} />
            <button disabled={isSubmitting}>{isSubmitting ? "가입 중…" : "가입"}</button>
        </form>
    );
}

export default function Task() {
    const [result, setResult] = useState("");
    return (
        <div>
            <SignupForm
                onSubmit={async values => {
                    await new Promise(r => setTimeout(r, 800)); // 서버에 보내는 척
                    setResult(JSON.stringify(values));
                }}
            />
            <pre style={{ whiteSpace: "pre-wrap" }}>{result}</pre>
        </div>
    );
}
