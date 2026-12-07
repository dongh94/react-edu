/**
 * 폼 (제어 컴포넌트)
 * ------------------------------------------------------------
 * 한 줄 요약 : 입력칸의 값을 state 와 묶는다 (value={state} + onChange 로 setState) → "화면의 값 = state"
 * 모양       : <input value={name} onChange={e => setName(e.target.value)} />
 *
 * [입력 종류별로 꺼내는 값]
 *  | 입력                         | 묶는 속성              | 꺼내는 값            |
 *  |------------------------------|------------------------|----------------------|
 *  | input (text, email …) · textarea | value              | e.target.value       |
 *  | select                       | value                  | e.target.value       |
 *  | checkbox                     | checked                | e.target.checked     |
 *  | radio                        | checked={값 === "a"}   | e.target.value       |
 *  | input type="number"          | value                  | e.target.value (문자열!) |
 *
 * [언제 제어 / 비제어]
 *  - 제어 (이 파일 대부분): 입력할 때마다 검사 · 글자 수 표시 · 버튼 비활성화 등 "입력 중"에 뭔가 할 때
 *  - 비제어 (예제 6): 제출할 때 한 번만 읽으면 될 때 → FormData. 코드가 짧음
 *  - 폼이 아주 크면 → react-hook-form 같은 라이브러리 (03_app)
 *
 * [함정]
 *  - number 입력도 e.target.value 는 "문자열" → 계산 전에 Number() (예제 5)
 *  - checkbox 는 value 가 아니라 checked
 *  - value 만 주고 onChange 를 안 주면 입력이 안 됨 (읽기 전용이 됨 + 콘솔 경고)
 *  - 초기값을 undefined 로 시작하면 "비제어 → 제어로 바뀜" 경고 → 문자열은 "" 로 시작
 *  - form 의 onSubmit 에서 e.preventDefault() 잊지 않기 (basic_event 예제 4)
 *
 * [타입]
 *  - select 의 값은 string → 유니온 타입 state 에 넣을 땐 as 로 알려 주기: e.target.value as Role
 *  - 여러 입력에 핸들러 하나: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>)
 */
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Compare, Example, type LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = {
    order: 7,
    title: "폼 (제어 컴포넌트)",
    summary: "value + onChange 로 입력값을 state 와 묶는다. number 입력도 값은 문자열.",
};

// ============================================================
// 예제 1. textarea + 글자 수
// ============================================================
function Bio() {
    const [bio, setBio] = useState("");
    const max = 50;
    return (
        <div>
            <textarea value={bio} onChange={e => setBio(e.target.value)} maxLength={max} rows={3} cols={40} placeholder="자기소개" />
            <p style={{ color: bio.length >= max ? "crimson" : "#656d76", margin: 0 }}>
                {bio.length} / {max}
            </p>
        </div>
    );
}

// ============================================================
// 예제 2. select - 유니온 타입 state
// ============================================================
type Role = "frontend" | "backend" | "fullstack";
const roleLabel: Record<Role, string> = { frontend: "프론트엔드", backend: "백엔드", fullstack: "풀스택" };
function RoleSelect() {
    const [role, setRole] = useState<Role>("frontend");
    return (
        <div>
            <select value={role} onChange={e => setRole(e.target.value as Role)}>
                {(Object.keys(roleLabel) as Role[]).map(r => (
                    <option key={r} value={r}>
                        {roleLabel[r]}
                    </option>
                ))}
            </select>
            <span> → 선택: {roleLabel[role]}</span>
        </div>
    );
}

// ============================================================
// 예제 3. checkbox · radio
// ============================================================
type Contact = "email" | "phone";
function Preferences() {
    const [agree, setAgree] = useState(false);
    const [contact, setContact] = useState<Contact>("email");
    return (
        <div>
            <label>
                <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} /> 마케팅 수신 동의
            </label>
            <div>
                연락 방법:
                {(["email", "phone"] as const).map(c => (
                    <label key={c} style={{ marginLeft: 8 }}>
                        <input type="radio" name="contact" value={c} checked={contact === c} onChange={() => setContact(c)} />
                        {c === "email" ? "이메일" : "전화"}
                    </label>
                ))}
            </div>
            <p>
                동의: {agree ? "예" : "아니오"} · 연락: {contact}
            </p>
        </div>
    );
}

// ============================================================
// 예제 4. 여러 입력을 객체 state 하나로 + 검사 + 제출
// ============================================================
type SignUp = { name: string; email: string; role: Role };
const emptyForm: SignUp = { name: "", email: "", role: "frontend" };
function SignUpForm() {
    const [form, setForm] = useState<SignUp>(emptyForm);
    const [submitted, setSubmitted] = useState<SignUp | null>(null);

    // input · select 모두 name 속성으로 어느 칸인지 구분 → 핸들러 하나로
    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setForm({ ...form, [name]: value });
    };

    // 검사 결과는 state 가 아니라 렌더할 때 계산
    const errors = {
        name: form.name.trim().length < 2 ? "이름은 2 글자 이상" : "",
        email: !form.email.includes("@") ? "이메일 형식이 아니에요" : "",
    };
    const canSubmit = !errors.name && !errors.email;

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!canSubmit) return;
        setSubmitted(form);
        setForm(emptyForm);
    };

    return (
        <form onSubmit={handleSubmit}>
            <div>
                <input name="name" value={form.name} onChange={handleChange} placeholder="이름" />
                {form.name && errors.name && <small style={{ color: "crimson" }}> {errors.name}</small>}
            </div>
            <div>
                <input name="email" value={form.email} onChange={handleChange} placeholder="이메일" />
                {form.email && errors.email && <small style={{ color: "crimson" }}> {errors.email}</small>}
            </div>
            <div>
                <select name="role" value={form.role} onChange={handleChange}>
                    {(Object.keys(roleLabel) as Role[]).map(r => (
                        <option key={r} value={r}>
                            {roleLabel[r]}
                        </option>
                    ))}
                </select>
            </div>
            <button type="submit" disabled={!canSubmit}>
                가입
            </button>
            {submitted && <pre style={{ background: "#f6f8fa", padding: 8 }}>{JSON.stringify(submitted, null, 2)}</pre>}
        </form>
    );
}
// 에러는 "입력을 시작한 칸"에만 보여 줌 (form.name && …) → 처음부터 빨간 글씨가 뜨지 않게

// ============================================================
// 예제 5. 함정 - number 입력의 값은 문자열
// ============================================================
function QuantityWrong() {
    const [qty, setQty] = useState("1");
    return (
        <div>
            <input type="number" value={qty} onChange={e => setQty(e.target.value)} style={{ width: 60 }} />
            <p>+ 1 하면: {qty + 1}</p>
        </div>
    );
}
function QuantityRight() {
    const [qty, setQty] = useState(1);
    return (
        <div>
            <input type="number" value={qty} onChange={e => setQty(Number(e.target.value))} style={{ width: 60 }} />
            <p>+ 1 하면: {qty + 1}</p>
        </div>
    );
}

// ============================================================
// 예제 6. 비제어 - 제출할 때 FormData 로 한 번에 읽기
// ============================================================
function QuickSearch() {
    const [result, setResult] = useState("");
    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget); // name 속성으로 값 꺼내기
        const keyword = String(data.get("keyword") ?? "");
        const exact = data.get("exact") === "on";   // 체크된 checkbox 는 "on"
        setResult(`"${keyword}" 검색 (정확히 일치: ${exact ? "예" : "아니오"})`);
    };
    return (
        <form onSubmit={handleSubmit}>
            <input name="keyword" placeholder="검색어" defaultValue="react" /> {/* value 대신 defaultValue = 처음 값만 */}
            <label>
                <input name="exact" type="checkbox" /> 정확히
            </label>
            <button type="submit">검색</button>
            {result && <p>{result}</p>}
        </form>
    );
}

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄들은 일부러 틀리게 쓴 것
// ============================================================
export function typeErrorExamples() {
    const handleRole = (e: ChangeEvent<HTMLSelectElement>) => {
        // @ts-expect-error e.target.value 는 그냥 string 이라 Role 에 바로 못 넣음 → as Role
        const role: Role = e.target.value;
        return role;
    };
    // @ts-expect-error checked 는 boolean. 문자열 "true" 가 아니라 checked={true} 또는 그냥 checked
    const stringChecked = <input type="checkbox" checked="true" readOnly />;
    return [handleRole, stringChecked];
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="textarea + 글자 수">
                <Bio />
            </Example>
            <Example n={2} title="select - 유니온 타입 state">
                <RoleSelect />
            </Example>
            <Example n={3} title="checkbox · radio">
                <Preferences />
            </Example>
            <Example n={4} title="여러 입력 + 검사 + 제출" tryIt="이름 1 글자, 이메일에 @ 없이 입력해 보기 → 빨간 안내 + 가입 버튼 비활성">
                <SignUpForm />
            </Example>
            <Example n={5} title="함정: number 입력의 값은 문자열" tryIt="양쪽 숫자를 5 로 바꿔 보기. 왼쪽은 51, 오른쪽은 6">
                <Compare wrong={<QuantityWrong />} right={<QuantityRight />} wrongLabel="문자열 그대로 + 1" rightLabel="Number() 로 바꿔서" />
            </Example>
            <Example n={6} title="비제어 폼 - FormData">
                <QuickSearch />
            </Example>
        </>
    );
}
