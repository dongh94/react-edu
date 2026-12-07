/**
 * 리스트 · key
 * ------------------------------------------------------------
 * 한 줄 요약 : 배열을 map 으로 JSX 배열로 바꿔서 그린다. 각 항목에는 "변하지 않는 고유한" key 를 붙인다
 * 모양       : {todos.map(todo => <TodoItem key={todo.id} todo={todo} />)}
 *
 * [key 가 하는 일]
 *  - React 는 다시 그릴 때 key 로 "이전 렌더의 어느 항목이 지금 어느 항목인지" 짝을 맞춤
 *  - 짝이 맞아야 항목 안의 state · 입력값 · 포커스가 제 주인을 따라감
 *
 * [key 로 쓸 것]
 *  | 좋음                                   | 나쁨                                           |
 *  |----------------------------------------|------------------------------------------------|
 *  | 데이터의 id (서버에서 온 id, 만들 때 붙인 id) | 배열 인덱스 - 추가 · 삭제 · 정렬하면 짝이 어긋남 (예제 6) |
 *  | 목록 안에서 겹치지 않는 값 (태그 이름 등)   | Math.random() - 렌더마다 바뀌어서 매번 새로 만듦      |
 *  → 인덱스는 "목록이 절대 안 바뀔 때"만 OK
 *
 * [배열 메서드 연결]
 *  - 걸러서 보여 주기: items.filter(…).map(…)         (01_basic 알고리즘 공부의 basic_filter 와 같음)
 *  - 정렬해서 보여 주기: [...items].sort(…).map(…)    (sort 는 원본을 바꾸니 복사 먼저!)
 *
 * [함정]
 *  - key 를 빼먹으면 콘솔에 경고 + 예제 6 같은 버그 가능 (TS 는 못 잡고, npm run lint 가 잡아 줌)
 *  - key 는 map 안의 "가장 바깥" 요소에. 컴포넌트 안쪽의 <li> 가 아니라 <TodoItem key=…> 에
 *  - key 는 props 로 전달되지 않음 (자식에서 props.key 로 못 읽음). id 가 필요하면 따로 넘기기
 *  - Fragment 에 key 가 필요하면 <></> 대신 <Fragment key={…}>
 *
 * [타입]
 *  - type Todo = { id: number; text: string; done: boolean }  /  useState<Todo[]>(…)
 */
import { Fragment, useState } from "react";
import { Compare, Example, type LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = {
    order: 6,
    title: "리스트 · key",
    summary: "map 으로 그리고, 각 항목에 변하지 않는 고유한 key. 인덱스 key 는 목록이 바뀌면 버그.",
};

type Todo = { id: number; text: string; done: boolean };

// 새 항목 id 만들기 (공부용으로 단순하게. 실제로는 서버 id 나 crypto.randomUUID())
let nextId = 100;
const makeId = () => nextId++;

// ============================================================
// 예제 1. 기본 - 문자열 배열
// ============================================================
function FruitList() {
    const fruits = ["사과", "바나나", "포도"];
    return (
        <ul>
            {fruits.map(fruit => (
                <li key={fruit}>{fruit}</li> // 과일 이름이 겹치지 않으니 이름을 key 로
            ))}
        </ul>
    );
}

// ============================================================
// 예제 2. 객체 배열 + 항목 컴포넌트
// ============================================================
function TodoItem({ todo }: { todo: Todo }) {
    return (
        <li style={{ textDecoration: todo.done ? "line-through" : "none" }}>
            {todo.done ? "✅" : "⬜"} {todo.text}
        </li>
    );
}
const sampleTodos: Todo[] = [
    { id: 1, text: "React 공부", done: true },
    { id: 2, text: "알고리즘 2 문제", done: false },
    { id: 3, text: "운동", done: false },
];
function TodoList() {
    return (
        <ul>
            {sampleTodos.map(todo => (
                <TodoItem key={todo.id} todo={todo} /> // key 는 li 가 아니라 여기 (map 의 가장 바깥)
            ))}
        </ul>
    );
}

// ============================================================
// 예제 3. 걸러서 · 정렬해서 보여 주기
// ============================================================
const scores = [
    { id: 1, name: "민수", score: 72 },
    { id: 2, name: "지영", score: 95 },
    { id: 3, name: "철수", score: 58 },
    { id: 4, name: "영희", score: 88 },
];
function ScoreBoard() {
    const [onlyPass, setOnlyPass] = useState(false);
    const [desc, setDesc] = useState(true);
    const shown = scores
        .filter(s => !onlyPass || s.score >= 70) // 조건이 꺼져 있으면 전부 통과
        .slice()                                  // 원본을 안 건드리게 복사 후
        .sort((a, b) => (desc ? b.score - a.score : a.score - b.score));
    return (
        <div>
            <label>
                <input type="checkbox" checked={onlyPass} onChange={e => setOnlyPass(e.target.checked)} /> 70 점 이상만
            </label>
            <button onClick={() => setDesc(!desc)}>{desc ? "높은 순 ↓" : "낮은 순 ↑"}</button>
            <ol>
                {shown.map(s => (
                    <li key={s.id}>
                        {s.name} {s.score}점
                    </li>
                ))}
            </ol>
        </div>
    );
}
// filter · sort 결과는 state 로 따로 저장하지 않고 "렌더할 때 계산" (원본 + 조건만 state)

// ============================================================
// 예제 4. 빈 목록 처리 + Fragment 에 key
// ============================================================
const glossary = [
    { term: "props", desc: "부모가 자식에게 넘기는 값" },
    { term: "state", desc: "컴포넌트가 기억하는 값" },
];
function Glossary({ items }: { items: typeof glossary }) {
    if (items.length === 0) return <p>(용어 없음)</p>;
    return (
        <dl>
            {items.map(item => (
                <Fragment key={item.term}>
                    <dt>
                        <strong>{item.term}</strong>
                    </dt>
                    <dd>{item.desc}</dd>
                </Fragment>
            ))}
        </dl>
    );
}

// ============================================================
// 예제 5. 추가 · 삭제 · 수정 (id 로 찾기)
// ============================================================
function TodoApp() {
    const [todos, setTodos] = useState<Todo[]>(sampleTodos);
    const [text, setText] = useState("");
    const add = () => {
        if (!text.trim()) return;
        setTodos([...todos, { id: makeId(), text: text.trim(), done: false }]); // 추가: 새 배열
        setText("");
    };
    const toggle = (id: number) => setTodos(todos.map(t => (t.id === id ? { ...t, done: !t.done } : t))); // 수정: map
    const remove = (id: number) => setTodos(todos.filter(t => t.id !== id)); // 삭제: filter
    return (
        <div>
            <input value={text} onChange={e => setText(e.target.value)} placeholder="할 일" />
            <button onClick={add}>추가</button>
            <ul>
                {todos.map(t => (
                    <li key={t.id}>
                        <label style={{ textDecoration: t.done ? "line-through" : "none" }}>
                            <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} /> {t.text}
                        </label>
                        <button onClick={() => remove(t.id)}>삭제</button>
                    </li>
                ))}
            </ul>
            <p>
                남은 일 {todos.filter(t => !t.done).length}개 / 전체 {todos.length}개
            </p>
        </div>
    );
}

// ============================================================
// 예제 6. 함정 - 인덱스를 key 로 쓰면 맨 앞에 추가할 때 입력값이 엉뚱한 줄에 남음
// ============================================================
// 각 줄의 <input> 은 React state 가 아니라 브라우저가 기억하는 값 → key 로 짝을 맞춰서 따라감
type Row = { id: number; name: string };
const firstRows: Row[] = [
    { id: 1, name: "민수" },
    { id: 2, name: "지영" },
];
function MemoRows({ useIndexKey }: { useIndexKey: boolean }) {
    const [rows, setRows] = useState<Row[]>(firstRows);
    const names = ["철수", "영희", "준호", "서연"];
    const addFront = () => setRows([{ id: makeId(), name: names[rows.length % names.length] }, ...rows]);
    return (
        <div>
            <button onClick={addFront}>맨 앞에 추가</button>
            {rows.map((row, index) => (
                // useIndexKey 가 true 면 일부러 틀린 예제: 인덱스 key
                <div key={useIndexKey ? index : row.id} style={{ margin: "4px 0" }}>
                    <span style={{ display: "inline-block", width: 40 }}>{row.name}</span>
                    <input placeholder={`${row.name} 메모`} size={10} />
                </div>
            ))}
        </div>
    );
}

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄은 일부러 틀리게 쓴 것
// ============================================================
export function typeErrorExamples() {
    // @ts-expect-error key 는 문자열이나 숫자만. 객체를 넣으면 안 됨 → key={todo.id}
    const objectKey = <li key={sampleTodos[0]}>항목</li>;
    return [objectKey];
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="기본 - 문자열 배열">
                <FruitList />
            </Example>
            <Example n={2} title="객체 배열 + 항목 컴포넌트">
                <TodoList />
            </Example>
            <Example n={3} title="걸러서 · 정렬해서 보여 주기">
                <ScoreBoard />
            </Example>
            <Example n={4} title="빈 목록 + Fragment 에 key">
                <Glossary items={glossary} />
                <Glossary items={[]} />
            </Example>
            <Example n={5} title="추가 · 삭제 · 수정">
                <TodoApp />
            </Example>
            <Example n={6} title="함정: 인덱스 key" tryIt="양쪽 모두 '민수 메모' 칸에 글자를 입력 → '맨 앞에 추가'. 왼쪽은 입력한 글자가 새로 들어온 줄에 남음">
                <Compare wrong={<MemoRows useIndexKey />} right={<MemoRows useIndexKey={false} />} wrongLabel="key={index}" rightLabel="key={row.id}" />
            </Example>
        </>
    );
}
