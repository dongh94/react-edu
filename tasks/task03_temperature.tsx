/**
 * 과제 03. 온도 변환기 ★★
 * ------------------------------------------------------------
 * 쓰는 것 : 상태 끌어올리기 · 계산으로 되는 값은 state 로 두지 않기     (복습: 01_basic 8 · 02_hooks 4 예제 1)
 * 만들 것 : 섭씨 칸에 쓰면 화씨 칸이, 화씨 칸에 쓰면 섭씨 칸이 바뀌는 변환기
 *
 * [화면 규칙] ← tasks/tests/task03_temperature.test.tsx 가 확인하는 것
 *  1. <label> 이 붙은 입력칸 2 개: "섭씨", "화씨" (type 은 기본 text)
 *  2. 한쪽에 쓰면 다른 쪽에 변환값. 소수 첫째 자리 반올림 (36.6 → "97.9", 100 → "212")
 *     화씨 = 섭씨 × 9 / 5 + 32,  섭씨 = (화씨 - 32) × 5 / 9
 *  3. 입력한 칸은 입력한 글자 그대로 보여 주기
 *  4. 빈 칸이거나 숫자가 아니면 다른 칸은 빈 칸
 *  5. 올바른 숫자일 때만 섭씨 100 이상이면 "물이 끓어요", 아니면 "물이 안 끓어요"
 *
 * [확인]  npm run test:task -- task03
 *
 * [힌트]
 *  - state 두 개(celsius, fahrenheit)를 effect 로 서로 맞추지 말기
 *    → "마지막에 입력한 칸(scale)과 그 글자(value)" 하나만 기억하고, 다른 칸은 렌더 중에 계산
 *  - 반올림: Math.round(x * 10) / 10.   빈 칸 조심: Number("") 는 0
 */
import { useState } from "react";
import type { LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = { order: 3, title: "온도 변환기 ★★", summary: "상태 끌어올리기 · 계산되는 값은 state 로 두지 않기. 섭씨 ↔ 화씨." };

export function TemperatureConverter() {
    const [celsius, setCelsius] = useState("");
    // TODO: 화씨 칸도, 서로 바뀌게, "물이 끓어요" 문장
    return (
        <div>
            <label style={{ display: "block" }}>
                섭씨 <input value={celsius} onChange={e => setCelsius(e.target.value)} />
            </label>
        </div>
    );
}

export default function Task() {
    return <TemperatureConverter />;
}
