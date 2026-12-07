// 테스트할 컴포넌트 2: 입력 검사 + 부모에게 알리기(onLogin)
import { useState, type FormEvent } from "react";

export function LoginForm({ onLogin }: { onLogin: (email: string) => void }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (!email.includes("@")) return setError("이메일 형식이 아님");
        if (password.length < 4) return setError("비밀번호는 4 글자 이상");
        setError("");
        onLogin(email);
    };
    return (
        <form onSubmit={submit}>
            <label>
                이메일 <input value={email} onChange={e => setEmail(e.target.value)} />
            </label>
            <label>
                비밀번호 <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
            </label>
            <button>로그인</button>
            {error && <p role="alert">{error}</p>}
        </form>
    );
}
