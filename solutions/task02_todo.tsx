/**
 * [풀이] 과제 02. 할 일 목록 ★★
 * ------------------------------------------------------------
 * [풀이 아이디어]
 *  - state: todos 배열 · 입력값 · 필터 (3 개). 보여 줄 목록과 "남은 개수"는 렌더 중에 계산
 *  - 추가는 <form onSubmit> → 버튼 클릭과 Enter 를 한 번에 처리 (e.preventDefault())
 *  - 바꿀 때는 항상 새 배열: [...todos, 새것] · map 으로 바꾼 것만 새 객체 · filter 로 삭제
 *  - id 는 컴포넌트 밖 카운터 (Date.now() 도 되지만 빠르게 두 번 추가하면 겹칠 수 있음)
 *
 * [함정]
 *  - todos.push(…) 후 setTodos(todos) → 같은 배열이라 화면이 안 바뀜
 *  - "남은 할 일" 을 필터 걸린 목록에서 세면 "완료" 필터일 때 0 이 됨 → 전체 todos 에서 세기
 *  - 체크박스를 label 로 감싸야 글자를 눌러도 체크되고, 테스트도 getByLabelText 로 찾을 수 있음
 */
import { useState, type FormEvent } from "react";
import type { LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = { order: 2, title: "[풀이] 할 일 목록 ★★", summary: "state 3 개 (목록 · 입력 · 필터). 새 배열로 바꾸기, 개수는 전체에서 세기." };

type Todo = { id: number; text: string; done: boolean };
type Filter = "all" | "active" | "done";
const filterNames: Record<Filter, string> = { all: "전체", active: "할 일", done: "완료" };

let nextId = 1;

export function TodoApp() {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [text, setText] = useState("");
    const [filter, setFilter] = useState<Filter>("all");

    const add = (e: FormEvent) => {
        e.preventDefault();
        const trimmed = text.trim();
        if (!trimmed) return;
        setTodos(ts => [...ts, { id: nextId++, text: trimmed, done: false }]);
        setText("");
    };
    const toggle = (id: number) => setTodos(ts => ts.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
    const remove = (id: number) => setTodos(ts => ts.filter(t => t.id !== id));

    const shown = todos.filter(t => (filter === "all" ? true : filter === "done" ? t.done : !t.done));
    const remaining = todos.filter(t => !t.done).length;

    return (
        <div>
            <form onSubmit={add}>
                <input value={text} onChange={e => setText(e.target.value)} placeholder="할 일 입력" />
                <button>추가</button>
            </form>
            <div>
                {(Object.keys(filterNames) as Filter[]).map(f => (
                    <button key={f} onClick={() => setFilter(f)} style={{ fontWeight: f === filter ? 700 : 400 }}>
                        {filterNames[f]}
                    </button>
                ))}
            </div>
            <ul>
                {shown.map(t => (
                    <li key={t.id}>
                        <label style={{ textDecoration: t.done ? "line-through" : "none" }}>
                            <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} />
                            {t.text}
                        </label>
                        <button onClick={() => remove(t.id)}>삭제</button>
                    </li>
                ))}
            </ul>
            <p>남은 할 일: {remaining}개</p>
        </div>
    );
}

export default function Task() {
    return <TodoApp />;
}
