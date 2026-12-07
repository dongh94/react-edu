/**
 * [풀이] 과제 04. 랩 스톱워치 ★★★
 * ------------------------------------------------------------
 * [풀이 아이디어]
 *  - 화면에 보이는 값(ms, laps, running)은 state, 화면에 안 보이는 타이머 id 는 ref
 *  - 타이머는 "running 일 때만 도는 것"으로 생각 → useEffect(() => { if (!running) return; … return 정리 }, [running])
 *    이렇게 하면 정지 · 초기화 · 레슨을 떠날 때(언마운트) 모두 정리 함수 하나로 멈춤 (ref 도 필요 없어짐)
 *  - 기록은 지금 ms 를 배열에 추가. 번호는 index + 1
 *
 * [함정]
 *  - setMs(ms + 100) 을 interval 안에서 → 처음 값에 갇혀서 0.1 에서 멈춤 (stale closure) → setMs(m => m + 100)
 *  - 정리 함수를 안 쓰면 개발 모드에서 타이머 2 개 → 2 배 속도, 언마운트 뒤에도 계속 돎
 *  - 초기화에서 running 만 false 로 바꾸고 ms 를 안 지우면 다시 시작할 때 이어서 셈
 */
import { useEffect, useState } from "react";
import type { LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = { order: 4, title: "[풀이] 랩 스톱워치 ★★★", summary: "running 일 때만 도는 effect + 정리 함수. updater 함수로 옛날 값 함정 피하기." };

const format = (ms: number) => `${(ms / 1000).toFixed(1)}초`;

export function Stopwatch() {
    const [ms, setMs] = useState(0);
    const [running, setRunning] = useState(false);
    const [laps, setLaps] = useState<number[]>([]);

    useEffect(() => {
        if (!running) return;
        const id = setInterval(() => setMs(m => m + 100), 100);
        return () => clearInterval(id); // 정지 · 초기화 · 언마운트 모두 여기서 멈춤
    }, [running]);

    const reset = () => {
        setRunning(false);
        setMs(0);
        setLaps([]);
    };

    return (
        <div>
            <p style={{ fontSize: 24, margin: "4px 0" }}>{format(ms)}</p>
            <button onClick={() => setRunning(r => !r)}>{running ? "정지" : "시작"}</button>
            <button onClick={() => setLaps(l => [...l, ms])} disabled={!running}>
                기록
            </button>
            <button onClick={reset}>초기화</button>
            <ol style={{ listStyle: "none", paddingLeft: 0 }}>
                {laps.map((lap, i) => (
                    <li key={i}>
                        {i + 1}. {format(lap)}
                    </li>
                ))}
            </ol>
        </div>
    );
}
// (laps 는 뒤에 추가만 하고 순서가 안 바뀌므로 index key 를 써도 괜찮은 드문 경우)

export default function Task() {
    return <Stopwatch />;
}
