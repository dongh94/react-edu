/**
 * 과제 02. 할 일 목록 ★★
 * ------------------------------------------------------------
 * 쓰는 것 : useState(배열) · 이벤트 · 폼 · 리스트와 key · 조건부 스타일     (복습: 01_basic 3 · 4 · 6 · 7)
 * 만들 것 : 추가 · 완료 체크 · 삭제 · 필터 · 남은 개수가 있는 할 일 목록
 *
 * [화면 규칙] ← tasks/tests/task02_todo.test.tsx 가 확인하는 것
 *  1. 입력칸 placeholder="할 일 입력" + 버튼 "추가". Enter 로도 추가. 추가하면 입력칸 비우기
 *  2. 빈 칸 · 공백만이면 추가하지 않기. 앞뒤 공백은 지우고(trim) 저장
 *  3. 항목마다 <li>: <label> 로 감싼 체크박스 + 글자 (label 글자 = 할 일 글자) 와 "삭제" 버튼
 *  4. 필터 버튼 "전체" · "할 일"(안 끝난 것) · "완료"
 *  5. "남은 할 일: N개" ← 필터와 상관없이 전체에서 안 끝난 개수
 *
 * [확인]  npm run test:task -- task02
 *
 * [힌트]
 *  - Enter 와 버튼을 한 번에: <form onSubmit={…}> + e.preventDefault()
 *  - 체크/삭제는 id 로: todos.map(t => t.id === id ? { ...t, done: !t.done } : t) / todos.filter(…)
 *  - 필터 타입: type Filter = "all" | "active" | "done"
 */
import { useState } from "react";
import type { LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = { order: 2, title: "할 일 목록 ★★", summary: "추가 · 체크 · 삭제 · 필터 · 남은 개수. 배열 state 를 새 배열로 바꾸기." };

type Todo = { id: number; text: string; done: boolean };

export function TodoApp() {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [text, setText] = useState("");
    
    // TODO: 필터 state

    const add = (e: React.FormEvent<HTMLFormElement>) => {
        // TODO: 공백 검사 · 추가 · 입력칸 비우기 (form 으로 바꾸면 Enter 도 됨)
        e.preventDefault();
        const trimmed = text.trim();
        if (!trimmed) return;
        setTodos([...todos, { id: todos.length + 1, text, done: false }]);
    };

    return (
        <div>
            <form onSubmit={add}>
                <input value={text} onChange={e => setText(e.target.value)} placeholder="할 일 입력" />
                <button type="submit">추가</button>
            </form>
            <ul>
 
            </ul>
            {/* TODO: 필터 버튼 3 개, "남은 할 일: N개" */}
        </div>
    );
}

export default function Task() {
    return <TodoApp />;
}
