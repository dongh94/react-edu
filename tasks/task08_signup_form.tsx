/**
 * 과제 08. 회원가입 폼 (react-hook-form + zod) ★★★★
 * ------------------------------------------------------------
 * 쓰는 것 : zod 스키마 · z.infer · useForm + zodResolver · register · errors · isSubmitting     (복습: 03_app 6)
 * 만들 것 : 칸 6 개짜리 회원가입 폼. 규칙은 전부 signupSchema 한 곳에
 *
 * [signupSchema 규칙] ← 스키마만 따로도 테스트함 (메시지 글자까지 똑같이)
 *  | 칸        | 규칙                        | 메시지                  |
 *  |-----------|-----------------------------|-------------------------|
 *  | username  | 3 ~ 12 글자                 | "아이디는 3~12 글자"    |
 *  | email     | 이메일 형식                 | "이메일 형식이 아님"    |
 *  | age       | 숫자 (문자열 · NaN 은 안 됨) | "나이는 숫자로"         |
 *  |           | 14 이상                     | "14 세 이상"            |
 *  | password  | 8 글자 이상                 | "비밀번호는 8 글자 이상" |
 *  | confirm   | password 와 같아야 함       | "비밀번호가 다름" (confirm 칸에) |
 *  | agree     | true 여야 함                | "약관에 동의해야 함"    |
 *
 * [화면 규칙] ← tasks/tests/task08_signup_form.test.tsx 가 확인하는 것
 *  1. <label> 이 붙은 칸: "아이디" · "이메일" · "나이" · "비밀번호" · "비밀번호 확인" + 체크박스 "약관 동의"
 *  2. 에러는 칸 아래 <p role="alert">메시지</p> (에러가 없으면 그리지 않기)
 *  3. 버튼 "가입". 통과하면 onSubmit(values) 를 부름 (age 는 number). 기다리는 동안 버튼은 "가입 중…" + disabled
 *
 * [확인]  npm run test:task -- task08
 *
 * [힌트]
 *  - 두 칸 비교: z.object({…}).refine(v => v.password === v.confirm, { message: "…", path: ["confirm"] })
 *  - true 만 통과: z.literal(true, "메시지").   숫자 칸: register("age", { valueAsNumber: true })
 *  - 메시지 넣기: z.string().min(3, "메시지"), z.email("메시지"), z.number("메시지")
 */
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = { order: 8, title: "회원가입 폼 ★★★★", summary: "react-hook-form + zod. 메시지까지 정해진 스키마, refine · literal · valueAsNumber." };

// TODO: 표의 규칙대로 (지금은 아이디만)
export const signupSchema = z.object({
    username: z.string().min(3, "아이디는 3~12 글자"),
});

export type SignupValues = z.infer<typeof signupSchema>;

export function SignupForm({ onSubmit }: { onSubmit: (values: SignupValues) => void | Promise<void> }) {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<SignupValues>({ resolver: zodResolver(signupSchema) });

    return (
        <form onSubmit={handleSubmit(values => onSubmit(values))} style={{ display: "grid", maxWidth: 320, gap: 2 }}>
            <label>
                아이디 <input {...register("username")} />
            </label>
            {errors.username && <p role="alert">{errors.username.message}</p>}
            {/* TODO: 이메일 · 나이 · 비밀번호 · 비밀번호 확인 · 약관 동의, 가입 중… */}
            <button>가입</button>
        </form>
    );
}

export default function Task() {
    return <SignupForm onSubmit={values => alert(JSON.stringify(values))} />;
}
