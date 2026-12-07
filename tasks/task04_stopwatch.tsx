/**
 * 과제 04. 랩 스톱워치 ★★★
 * ------------------------------------------------------------
 * 쓰는 것 : useEffect 정리 함수 · updater 함수 · (useRef)     (복습: 01_basic 9 · 10, 02_hooks 4 예제 3)
 * 만들 것 : 시작/정지 · 기록(랩) · 초기화가 있는 스톱워치
 *
 * [화면 규칙] ← tasks/tests/task04_stopwatch.test.tsx 가 확인하는 것
 *  1. 시간은 0.1 초마다 늘고 "1.2초" 처럼 소수 첫째 자리 + "초"
 *  2. 버튼 하나가 멈춰 있으면 "시작", 도는 중이면 "정지". 다시 시작하면 이어서 셈
 *  3. "기록" 버튼: 도는 중에만 누를 수 있음(아니면 disabled). 누르면 <li> 로 "1. 1.2초" (오래된 것이 위)
 *  4. "초기화" 버튼: 멈추고 0.0초, 기록도 전부 지움
 *  5. 화면에서 사라지면(언마운트) 타이머가 남지 않아야 함
 *
 * [확인]  npm run test:task -- task04
 *
 * [힌트]
 *  - 시간 표시: (ms / 1000).toFixed(1) + "초"
 *  - interval 안에서는 setMs(m => m + 100) (setMs(ms + 100) 은 처음 값에 갇힘)
 *  - running state 를 의존성으로 하는 effect 하나로 시작 · 정지 · 정리를 모두 처리할 수 있음
 */
import { useState } from "react";
import type { LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = { order: 4, title: "랩 스톱워치 ★★★", summary: "useEffect 정리 함수 · updater 함수. 시작/정지 · 기록 · 초기화." };

export function Stopwatch() {
    const [ms, setMs] = useState(0);
    // TODO: 도는 중인지, 기록 목록, 타이머 (+ 정리)
    return (
        <div>
            <p style={{ fontSize: 24, margin: "4px 0" }}>{(ms / 1000).toFixed(1)}초</p>
            <button onClick={() => setMs(m => m + 100)}>시작</button> {/* TODO: 지금은 누를 때마다 0.1 초씩만 늘어남 */}
        </div>
    );
}

export default function Task() {
    return <Stopwatch />;
}
