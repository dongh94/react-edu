/**
 * [풀이] 과제 03. 온도 변환기 ★★
 * ------------------------------------------------------------
 * [풀이 아이디어]
 *  - "섭씨 칸 state + 화씨 칸 state" 두 개를 effect 로 맞추지 않는다
 *    → 마지막에 입력한 칸(scale)과 그 글자(value) 하나만 state. 다른 칸은 렌더 중에 계산
 *  - 칸 하나를 컴포넌트로 빼고(TemperatureInput), 값과 onChange 를 부모가 내려 줌 = 상태 끌어올리기
 *  - 계산 결과는 소수 첫째 자리 반올림: Math.round(x * 10) / 10 → String() 하면 "212", "97.9"
 *
 * [함정]
 *  - Number("") 는 0 → 빈 칸이 0 으로 바뀜. 빈 칸은 따로 처리
 *  - Number("abc") 는 NaN → Number.isNaN 으로 걸러서 빈 칸
 *  - 섭씨 칸에 쓴 "36.60" 을 다시 계산해서 넣으면 커서가 튐 → 입력한 칸은 입력한 글자 그대로 보여 주기
 */
import { useState } from "react";
import type { LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = { order: 3, title: "[풀이] 온도 변환기 ★★", summary: "state 는 마지막에 입력한 칸과 글자 하나. 다른 칸은 계산." };

type Scale = "c" | "f";

const round1 = (x: number) => Math.round(x * 10) / 10;
const toF = (c: number) => (c * 9) / 5 + 32;
const toC = (f: number) => ((f - 32) * 5) / 9;

/** 글자를 숫자로 바꿔 변환. 빈 칸 · 숫자 아님이면 "" */
function convert(value: string, fn: (x: number) => number): string {
    if (value.trim() === "") return "";
    const n = Number(value);
    if (Number.isNaN(n)) return "";
    return String(round1(fn(n)));
}

function TemperatureInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
    return (
        <label style={{ display: "block" }}>
            {label} <input value={value} onChange={e => onChange(e.target.value)} />
        </label>
    );
}

export function TemperatureConverter() {
    const [input, setInput] = useState<{ scale: Scale; value: string }>({ scale: "c", value: "" });
    const celsius = input.scale === "c" ? input.value : convert(input.value, toC);
    const fahrenheit = input.scale === "f" ? input.value : convert(input.value, toF);
    const c = Number(celsius);
    const valid = celsius.trim() !== "" && !Number.isNaN(c);

    return (
        <div>
            <TemperatureInput label="섭씨" value={celsius} onChange={value => setInput({ scale: "c", value })} />
            <TemperatureInput label="화씨" value={fahrenheit} onChange={value => setInput({ scale: "f", value })} />
            {valid && <p>{c >= 100 ? "물이 끓어요" : "물이 안 끓어요"}</p>}
        </div>
    );
}

export default function Task() {
    return <TemperatureConverter />;
}
