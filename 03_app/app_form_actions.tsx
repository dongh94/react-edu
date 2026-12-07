/**
 * 폼 1 - React 19 폼 액션 (useActionState · useFormStatus · useOptimistic)
 * ------------------------------------------------------------
 * 한 줄 요약 : <form action={함수}> 로 제출을 처리. 대기 중 · 결과 · 미리 보여 주기를 React 가 관리
 * 모양       : const [state, formAction, isPending] = useActionState(signupAction, 처음state);
 *              <form action={formAction}> <input name="name" /> <SubmitButton /> </form>
 *              async function signupAction(prev, formData) { … return 새state; }   ← 결과가 다음 state
 *
 * [basic_form(onSubmit + useState) 와 비교]
 *  |                    | onSubmit + useState            | action + useActionState            |
 *  |--------------------|--------------------------------|------------------------------------|
 *  | 기본 동작 막기     | e.preventDefault() 직접        | 필요 없음                          |
 *  | 입력값             | 칸마다 state (제어)            | formData.get("name") (비제어)      |
 *  | 보내는 중 표시     | const [pending, setPending]    | isPending / useFormStatus          |
 *  | 결과 · 에러 메시지 | state 따로                     | 액션이 돌려준 값이 곧 state        |
 *  | 성공 후 입력칸     | 직접 비우기                    | 자동으로 비워짐 (form reset)       |
 *
 * [함정]
 *  - 액션이 끝나면 폼이 자동으로 비워짐 → 에러일 때도 비워져서 다시 입력해야 함 (예제 2)
 *    → state 에 입력값도 같이 돌려주고 defaultValue={state.values.name}
 *  - useFormStatus 는 <form> "안쪽 자식" 컴포넌트에서만 동작. form 을 그리는 컴포넌트에서 부르면 늘 false (예제 3)
 *  - useOptimistic 의 값은 액션이 끝나면 진짜 state 로 돌아감 → 성공하면 진짜 state 도 꼭 바꾸기 (예제 4)
 *  - 복잡한 검사 · 칸이 많은 폼은 react-hook-form + zod 가 편함 (다음 레슨)
 *
 * [타입]
 *  - 액션: (prevState: S, formData: FormData) => S | Promise<S>
 *  - formData.get("x") 는 FormDataEntryValue | null (string 또는 File) → String(…) 으로 바꾸기
 */
import { useActionState, useOptimistic, useState } from "react";
import { useFormStatus } from "react-dom";
import { Compare, Example, type LessonMeta } from "../src/lesson-kit";
import { api, apiSettings, type Message } from "./fake_api";

export const meta: LessonMeta = {
    order: 5,
    title: "폼 액션 (React 19)",
    summary: "<form action> + useActionState 로 제출 · 결과 · 대기 중을 한 번에. useFormStatus 는 자식에서, useOptimistic 으로 먼저 보여 주기.",
};

// ============================================================
// 예제 1. useActionState - 제출 · 대기 중 · 결과
// ============================================================
type SignupState = { ok: boolean; message: string; values: { name: string } };
const initialSignup: SignupState = { ok: false, message: "", values: { name: "" } };

// 액션: 이전 state + 폼 데이터 → 다음 state. async 가능
async function signupAction(_prev: SignupState, formData: FormData): Promise<SignupState> {
    const name = String(formData.get("name") ?? "").trim();
    const values = { name };
    if (name.length < 2) return { ok: false, message: "아이디는 2 글자 이상", values };
    const available = await api.checkUsername(name); // 서버에 물어보기 (0.4 초)
    if (!available) return { ok: false, message: `"${name}" 은 이미 있는 아이디`, values };
    return { ok: true, message: `🎉 ${name} 님 가입 완료`, values: { name: "" } };
}

function SignupBasic() {
    const [state, formAction, isPending] = useActionState(signupAction, initialSignup);
    return (
        <form action={formAction}>
            <input name="name" placeholder="아이디 (admin · react 는 이미 있음)" defaultValue={state.values.name} />
            <button disabled={isPending}>{isPending ? "확인 중…" : "가입"}</button>
            <p style={{ color: state.ok ? "green" : "crimson" }}>{state.message || "　"}</p>
        </form>
    );
}

// ============================================================
// 예제 2. 함정 - 에러가 나도 입력칸이 비워짐
// ============================================================
function SignupWrong() {
    const [state, formAction, isPending] = useActionState(signupAction, initialSignup);
    return (
        <form action={formAction}>
            <input name="name" placeholder="admin 입력 후 가입" /> {/* defaultValue 없음 → 끝나면 빈 칸 */}
            <button disabled={isPending}>가입</button>
            <p style={{ color: state.ok ? "green" : "crimson" }}>{state.message || "　"}</p>
        </form>
    );
}
function SignupRight() {
    const [state, formAction, isPending] = useActionState(signupAction, initialSignup);
    return (
        <form action={formAction}>
            <input name="name" placeholder="admin 입력 후 가입" defaultValue={state.values.name} /> {/* 돌려받은 값으로 다시 채움 */}
            <button disabled={isPending}>가입</button>
            <p style={{ color: state.ok ? "green" : "crimson" }}>{state.message || "　"}</p>
        </form>
    );
}

// ============================================================
// 예제 3. 함정 - useFormStatus 는 form 안쪽 자식에서만
// ============================================================
async function slowSave(formData: FormData) {
    await api.checkUsername(String(formData.get("memo") ?? "")); // 그냥 0.4 초 기다리기용
}

function MemoFormWrong() {
    const { pending } = useFormStatus(); // 이 컴포넌트는 form "바깥" → 항상 false
    return (
        <form action={slowSave}>
            <input name="memo" defaultValue="메모" />
            <button>{pending ? "저장 중…" : "저장"}</button>
        </form>
    );
}
function SubmitButton() {
    const { pending } = useFormStatus(); // 가장 가까운 부모 <form> 의 상태
    return <button disabled={pending}>{pending ? "저장 중…" : "저장"}</button>;
}
function MemoFormRight() {
    return (
        <form action={slowSave}>
            <input name="memo" defaultValue="메모" />
            <SubmitButton />
        </form>
    );
}

// ============================================================
// 예제 4. useOptimistic - 서버 응답 전에 먼저 보여 주기
// ============================================================
type ShownMessage = Message & { sending?: boolean };

function Chat() {
    const [messages, setMessages] = useState<ShownMessage[]>([{ id: 1, text: "안녕하세요!" }]);
    const [error, setError] = useState("");
    const [failNext, setFailNext] = useState(false);
    // 진짜 state(messages) + "보내는 중" 메시지를 잠깐 덧붙인 화면용 목록
    const [shown, addOptimistic] = useOptimistic(messages, (current: ShownMessage[], text: string) => [...current, { id: -1, text, sending: true }]);

    async function send(formData: FormData) {
        const text = String(formData.get("text") ?? "").trim();
        if (!text) return;
        setError("");
        addOptimistic(text); // 바로 보임 (흐리게)
        apiSettings.failNext = failNext;
        try {
            const saved = await api.sendMessage(text); // 1.2 초
            setMessages(m => [...m, saved]); // 진짜 state 에 넣기 → 액션이 끝나도 남음
        } catch (e) {
            setError(e instanceof Error ? e.message : "실패"); // 진짜 state 는 그대로 → 낙관적 메시지가 사라짐
        }
    }

    return (
        <div>
            <ul className="box" style={{ listStyle: "none", paddingLeft: 8 }}>
                {shown.map((m, i) => (
                    <li key={`${m.id}-${i}`} style={{ opacity: m.sending ? 0.5 : 1 }}>
                        💬 {m.text} {m.sending && "(보내는 중…)"}
                    </li>
                ))}
            </ul>
            <form action={send}>
                <input name="text" placeholder="메시지" />
                <SubmitButtonLabel label="보내기" />
                <label>
                    <input type="checkbox" checked={failNext} onChange={e => setFailNext(e.target.checked)} /> 다음 전송 실패시키기
                </label>
            </form>
            {error && <p style={{ color: "crimson" }}>⚠️ {error}</p>}
        </div>
    );
}
function SubmitButtonLabel({ label }: { label: string }) {
    const { pending } = useFormStatus();
    return <button disabled={pending}>{label}</button>;
}

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄들은 일부러 틀리게 쓴 것 (호출하지 않는 함수)
// ============================================================
export function useTypeErrorExamples() {
    // @ts-expect-error 액션이 돌려주는 값과 처음 state 의 모양이 다름 (values 가 빠짐)
    const wrongInitial = useActionState(signupAction, { ok: false, message: "" });
    const read = (formData: FormData) => {
        // @ts-expect-error get 의 결과는 string | File | null → String(…) 으로
        const name: string = formData.get("name");
        return name;
    };
    return [wrongInitial, read];
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="useActionState - 제출 · 대기 중 · 결과" tryIt="한 글자 → 에러, admin → 이미 있음 (0.4 초 확인 중), 다른 아이디 → 가입 완료 + 칸 비워짐">
                <SignupBasic />
            </Example>
            <Example n={2} title="함정: 에러가 나도 입력칸이 비워짐" tryIt="양쪽 admin 입력 → 가입. 왼쪽은 에러인데 칸이 비어서 다시 입력해야 함">
                <Compare wrong={<SignupWrong />} right={<SignupRight />} wrongLabel="defaultValue 없음" rightLabel="defaultValue={state.values.name}" />
            </Example>
            <Example n={3} title="함정: useFormStatus 는 form 안쪽 자식에서만" tryIt="양쪽 저장. 왼쪽 버튼은 '저장 중…' 이 안 뜸">
                <Compare wrong={<MemoFormWrong />} right={<MemoFormRight />} wrongLabel="form 그리는 컴포넌트에서 호출" rightLabel="<SubmitButton /> 안에서 호출" />
            </Example>
            <Example n={4} title="useOptimistic - 응답 전에 먼저 보여 주기" tryIt="메시지 보내기 → 바로 흐리게 보였다가 1.2 초 뒤 진하게. '실패시키기' 를 켜고 보내면 잠시 보였다가 사라지고 에러">
                <Chat />
            </Example>
        </>
    );
}
