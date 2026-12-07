/**
 * 폼 2 - react-hook-form + zod (검사 규칙이 많은 폼)
 * ------------------------------------------------------------
 * 한 줄 요약 : 검사 규칙은 zod 스키마 한 곳에, 입력칸 연결 · 에러 · 제출 상태는 react-hook-form 이
 * 모양       : const schema = z.object({ email: z.email("이메일 형식이 아님"), age: z.number().min(14) });
 *              type FormValues = z.infer<typeof schema>;             ← 스키마에서 타입을 뽑음 (두 번 안 씀)
 *              const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });
 *              <input {...register("email")} />  {errors.email?.message}
 *              <form onSubmit={handleSubmit(async values => { … })}>  ← 검사를 통과해야만 호출됨
 *
 * [언제 쓰나]
 *  - 칸이 많고 검사 규칙(형식 · 길이 · 서로 비교)이 많은 폼: 회원가입 · 설정 · 주문서
 *  - 같은 규칙을 서버에서도 쓰고 싶을 때 (zod 스키마는 그냥 TS 코드라 서버와 공유 가능)
 *  - 칸이 한두 개면 useState 나 폼 액션(앞 레슨)으로 충분
 *
 * [어떻게 다른가]
 *  - register 는 "비제어" 입력: 칸에 쓸 때마다 컴포넌트를 다시 그리지 않음 (예제 3)
 *  - 에러는 처음엔 안 보이다가 mode 에 따라: "onSubmit"(기본) · "onTouched"(칸을 떠날 때부터) · "onChange"
 *
 * [함정]
 *  - input 값은 항상 문자열 → z.number() 칸에는 register("age", { valueAsNumber: true }) (예제 2)
 *    (또는 스키마에서 z.coerce.number())
 *  - 두 칸 비교(비밀번호 확인)는 객체 단위 .refine(…, { path: ["confirm"] }) → 에러가 어느 칸에 붙을지 path 로
 *  - 제출 함수 안에서 에러를 던지면 isSubmitting 은 끝나지만 화면엔 아무 표시 없음 → setError("root", …) 로 보여 주기
 *
 * [타입]
 *  - register("emial") 처럼 없는 이름은 TS 에러 (스키마에서 뽑은 타입 덕분)
 *  - handleSubmit 에 넘긴 함수의 values 는 검사를 통과한 타입 (age 는 number)
 */
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Compare, Example, useRenderBadge, type LessonMeta } from "../src/lesson-kit";
import { api } from "./fake_api";

export const meta: LessonMeta = {
    order: 6,
    title: "react-hook-form + zod",
    summary: "검사 규칙은 zod 스키마 한 곳에, 타입도 스키마에서. 숫자 칸은 valueAsNumber. 입력해도 다시 안 그린다.",
};

const errorStyle = { color: "crimson", fontSize: 13, margin: "2px 0 6px" };

// ============================================================
// 예제 1. 회원가입 - 스키마 · register · errors · isSubmitting
// ============================================================
const signupSchema = z
    .object({
        username: z.string().min(2, "2 글자 이상"),
        email: z.email("이메일 형식이 아님"),
        password: z.string().min(8, "8 글자 이상"),
        confirm: z.string(),
    })
    .refine(v => v.password === v.confirm, { message: "비밀번호가 서로 다름", path: ["confirm"] });
type SignupValues = z.infer<typeof signupSchema>; // { username: string; email: string; password: string; confirm: string }

function SignupForm() {
    const [done, setDone] = useState("");
    const {
        register,
        handleSubmit,
        setError,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<SignupValues>({ resolver: zodResolver(signupSchema), mode: "onTouched" });

    const onSubmit = async (values: SignupValues) => {
        setDone("");
        const available = await api.checkUsername(values.username); // 검사를 통과한 값만 여기로
        if (!available) {
            setError("username", { message: "이미 있는 아이디" }); // 서버에서 온 에러도 칸에 붙이기
            return;
        }
        setDone(`🎉 ${values.username} 님 가입 완료`);
        reset();
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: "grid", maxWidth: 320 }}>
            <input {...register("username")} placeholder="아이디 (admin 은 이미 있음)" />
            <p style={errorStyle}>{errors.username?.message}</p>
            <input {...register("email")} placeholder="이메일" />
            <p style={errorStyle}>{errors.email?.message}</p>
            <input {...register("password")} type="password" placeholder="비밀번호" />
            <p style={errorStyle}>{errors.password?.message}</p>
            <input {...register("confirm")} type="password" placeholder="비밀번호 확인" />
            <p style={errorStyle}>{errors.confirm?.message}</p>
            <button disabled={isSubmitting}>{isSubmitting ? "확인 중…" : "가입"}</button>
            <p style={{ color: "green" }}>{done}</p>
        </form>
    );
}

// ============================================================
// 예제 2. 함정 - 숫자 칸인데 문자열이 들어감
// ============================================================
const ageSchema = z.object({
    age: z.number("숫자가 아님 (문자열이 들어옴)").min(14, "14 세 이상"),
});
type AgeValues = z.infer<typeof ageSchema>;

function AgeForm({ asNumber }: { asNumber: boolean }) {
    const [result, setResult] = useState("");
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<AgeValues>({ resolver: zodResolver(ageSchema) });
    return (
        <form onSubmit={handleSubmit(v => setResult(`통과: age = ${v.age} (${typeof v.age})`))}>
            <input type="number" defaultValue={20} {...register("age", asNumber ? { valueAsNumber: true } : {})} />
            <button>확인</button>
            <p style={errorStyle}>{errors.age?.message}</p>
            <p style={{ color: "green" }}>{result}</p>
        </form>
    );
}

// ============================================================
// 예제 3. 다시 그리는 횟수 - useState 제어 폼 vs register
// ============================================================
function StateForm() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const badge = useRenderBadge();
    return (
        <div>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="이름" />
            <input value={email} onChange={e => setEmail(e.target.value)} placeholder="이메일" />
            <p>폼 컴포넌트 {badge}</p>
        </div>
    );
}
function HookForm() {
    const { register } = useForm<{ name: string; email: string }>();
    const badge = useRenderBadge();
    return (
        <div>
            <input {...register("name")} placeholder="이름" />
            <input {...register("email")} placeholder="이메일" />
            <p>폼 컴포넌트 {badge}</p>
        </div>
    );
}

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄들은 일부러 틀리게 쓴 것 (호출하지 않는 함수)
// ============================================================
export function useTypeErrorExamples() {
    const { register } = useForm<SignupValues>({ resolver: zodResolver(signupSchema) });
    // @ts-expect-error 스키마에 없는 이름 (오타) → "email"
    const typo = register("emial");
    const values: SignupValues = { username: "민수", email: "a@b.c", password: "12345678", confirm: "12345678" };
    // @ts-expect-error 스키마에서 뽑은 타입에 없는 필드
    const extra: SignupValues = { ...values, age: 3 };
    return [typo, extra];
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="회원가입 - 스키마 · register · errors" tryIt="칸을 하나씩 눌렀다 떠나 보기 (onTouched). 비밀번호를 다르게, 아이디 admin 으로도 가입해 보기">
                <SignupForm />
            </Example>
            <Example n={2} title="함정: 숫자 칸인데 문자열" tryIt="양쪽 20 그대로 확인. 왼쪽은 숫자를 넣었는데도 '숫자가 아님'">
                <Compare wrong={<AgeForm asNumber={false} />} right={<AgeForm asNumber />} wrongLabel='register("age")' rightLabel='register("age", { valueAsNumber: true })' />
            </Example>
            <Example n={3} title="다시 그리는 횟수 - useState 제어 폼 vs register" tryIt="양쪽 이름 칸에 몇 글자 입력. 왼쪽은 한 글자마다 폼 전체를 다시 그림, 오른쪽은 처음 숫자 그대로 (처음에 한 번 더 그리는 건 폼 준비 과정. 틀린 건 아니지만 칸이 많으면 차이가 큼)">
                <Compare wrong={<StateForm />} right={<HookForm />} wrongLabel="useState 제어 폼" rightLabel="react-hook-form" />
            </Example>
        </>
    );
}
