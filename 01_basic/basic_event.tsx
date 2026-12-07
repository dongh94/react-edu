/**
 * 이벤트 처리 (onClick · onChange · onSubmit)
 * ------------------------------------------------------------
 * 한 줄 요약 : on이벤트이름={함수} 로 "함수 자체"를 넘긴다. React 가 이벤트가 생기면 그 함수를 부른다
 * 모양       : <button onClick={handleClick}>          ← 함수 그대로
 *              <button onClick={() => remove(id)}>    ← 인자가 필요하면 화살표 함수로 감싸기
 *
 * [자주 쓰는 이벤트]
 *  | 이벤트     | 어디에                   | 꺼내 쓰는 값                    |
 *  |------------|--------------------------|---------------------------------|
 *  | onClick    | 버튼 등 모든 요소        | -                               |
 *  | onChange   | input · select · textarea | e.target.value / e.target.checked |
 *  | onSubmit   | form                     | e.preventDefault() 꼭 호출      |
 *  | onKeyDown  | input 등                 | e.key ("Enter", "Escape" …)     |
 *
 * [함정]
 *  - onClick={handleClick()} ← 괄호를 붙이면 "렌더할 때 바로 실행"되고 그 결과(undefined)를 넘김 (TS 가 잡아 줌)
 *  - form 의 onSubmit 에서 e.preventDefault() 를 빼먹으면 페이지가 새로고침되어 state 가 전부 날아감
 *  - 안쪽 요소의 클릭은 바깥 요소의 onClick 도 실행시킴 (이벤트 전파) → 막으려면 e.stopPropagation() (예제 6)
 *
 * [타입]
 *  - 핸들러를 따로 함수로 뺄 때 이벤트 타입:
 *    React.ChangeEvent<HTMLInputElement>, React.FormEvent<HTMLFormElement>, React.MouseEvent<HTMLButtonElement>
 *  - 외우지 않아도 됨: JSX 안에 onChange={e => …} 로 쓰고 VS Code 에서 e 에 마우스를 올리면 타입이 보임
 *  - 자식에게 넘기는 함수 props: onAdd: (amount: number) => void
 */
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Compare, Example, type LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = {
    order: 4,
    title: "이벤트 처리",
    summary: "on이벤트={함수} 로 함수 자체를 넘긴다. 괄호를 붙여 호출하지 않기.",
};

// ============================================================
// 예제 1. 클릭으로 state 바꾸기 - 켜기 / 끄기
// ============================================================
function Toggle() {
    const [on, setOn] = useState(false);
    const handleClick = () => setOn(!on); // 함수를 만들어 두고
    return (
        <div>
            <button onClick={handleClick}>{on ? "끄기" : "켜기"}</button> {/* 괄호 없이 넘김 */}
            <span style={{ marginLeft: 8 }}>{on ? "💡 켜짐" : "⚫ 꺼짐"}</span>
        </div>
    );
}

// ============================================================
// 예제 2. 인자 넘기기 - 화살표 함수로 감싸기
// ============================================================
function FruitPicker() {
    const fruits = ["사과", "바나나", "포도"];
    const [picked, setPicked] = useState<string | null>(null);
    return (
        <div>
            {fruits.map(f => (
                <button key={f} onClick={() => setPicked(f)}>
                    {f}
                </button>
            ))}
            <p>고른 것: {picked ?? "없음"}</p>
        </div>
    );
}

// ============================================================
// 예제 3. 입력값 받기 - onChange + e.target.value
// ============================================================
function NameInput() {
    const [name, setName] = useState("");
    // 핸들러를 따로 뺄 때는 이벤트 타입을 적어 줌
    const handleChange = (e: ChangeEvent<HTMLInputElement>) => setName(e.target.value);
    return (
        <div>
            <input value={name} onChange={handleChange} placeholder="이름 입력" />
            <p>
                안녕하세요, {name || "(이름 없음)"}님 · {name.length}글자
            </p>
        </div>
    );
}
// value={name} + onChange 로 "입력창의 값 = state" 로 맞추는 걸 제어 컴포넌트라고 함 → 01_basic 의 폼 레슨에서 자세히

// ============================================================
// 예제 4. 폼 제출 - onSubmit + preventDefault
// ============================================================
function TodoForm() {
    const [text, setText] = useState("");
    const [todos, setTodos] = useState<string[]>([]);
    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault(); // 이게 없으면 페이지가 새로고침됨
        if (text.trim() === "") return;
        setTodos([...todos, text.trim()]);
        setText("");
    };
    return (
        <form onSubmit={handleSubmit}>
            <input value={text} onChange={e => setText(e.target.value)} placeholder="할 일 (Enter 로 추가)" />
            <button type="submit">추가</button>
            <ul>
                {todos.map((t, i) => (
                    <li key={i}>{t}</li>
                ))}
            </ul>
        </form>
    );
}
// button 을 onClick 대신 form 의 onSubmit 으로 처리하면 Enter 키로도 제출됨
// (여기서 key={i} 는 삭제·순서 변경이 없어서 괜찮음. 이유는 리스트·key 레슨에서)

// ============================================================
// 예제 5. 자식 → 부모로 알리기 - 함수를 props 로 넘기기
// ============================================================
// 자식은 부모의 state 를 직접 바꿀 수 없음 → 부모가 "바꾸는 함수"를 넘겨 주고, 자식은 그걸 부름
type AddButtonProps = {
    amount: number;
    onAdd: (amount: number) => void;
};
function AddButton({ amount, onAdd }: AddButtonProps) {
    return <button onClick={() => onAdd(amount)}>+{amount.toLocaleString()}원</button>;
}
function Wallet() {
    const [total, setTotal] = useState(0);
    const handleAdd = (amount: number) => setTotal(t => t + amount);
    return (
        <div>
            <AddButton amount={1000} onAdd={handleAdd} />
            <AddButton amount={5000} onAdd={handleAdd} />
            <AddButton amount={10000} onAdd={handleAdd} />
            <p>합계: {total.toLocaleString()}원</p>
        </div>
    );
}

// ============================================================
// 예제 6. 함정 - 이벤트 전파 (안쪽 클릭이 바깥까지 올라감)
// ============================================================
function CardWrong() {
    const [cardClicks, setCardClicks] = useState(0);
    const [likes, setLikes] = useState(0);
    return (
        <div onClick={() => setCardClicks(c => c + 1)} style={{ border: "1px dashed #999", padding: 8 }}>
            <p>카드 클릭 {cardClicks}번 (카드를 누르면 상세 페이지로 간다고 생각)</p>
            <button onClick={() => setLikes(l => l + 1)}>좋아요 {likes}</button>
        </div>
    );
}
function CardRight() {
    const [cardClicks, setCardClicks] = useState(0);
    const [likes, setLikes] = useState(0);
    return (
        <div onClick={() => setCardClicks(c => c + 1)} style={{ border: "1px dashed #999", padding: 8 }}>
            <p>카드 클릭 {cardClicks}번 (카드를 누르면 상세 페이지로 간다고 생각)</p>
            <button
                onClick={e => {
                    e.stopPropagation(); // 여기서 멈춤 → 바깥 div 의 onClick 은 실행 안 됨
                    setLikes(l => l + 1);
                }}
            >
                좋아요 {likes}
            </button>
        </div>
    );
}

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄들은 일부러 틀리게 쓴 것
// ============================================================
export function typeErrorExamples() {
    const sayHi = (name: string) => console.log(`안녕 ${name}`);
    const handleInput = (e: ChangeEvent<HTMLInputElement>) => console.log(e.target.value);
    // @ts-expect-error 괄호를 붙이면 지금 실행한 결과(void)를 넘김 → onClick={() => sayHi("민수")}
    const calledNow = <button onClick={sayHi("민수")}>인사</button>;
    // @ts-expect-error input 용 이벤트 타입의 핸들러를 select 에 붙임 → ChangeEvent<HTMLSelectElement>
    const wrongElement = <select onChange={handleInput} />;
    return [calledNow, wrongElement];
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="클릭으로 state 바꾸기">
                <Toggle />
            </Example>
            <Example n={2} title="인자 넘기기 - () => setPicked(f)">
                <FruitPicker />
            </Example>
            <Example n={3} title="입력값 받기 - onChange" tryIt="입력하는 대로 아래 글자가 바로 바뀜">
                <NameInput />
            </Example>
            <Example n={4} title="폼 제출 - onSubmit + preventDefault" tryIt="입력하고 Enter. 페이지가 새로고침되지 않고 목록에 추가됨">
                <TodoForm />
            </Example>
            <Example n={5} title="자식 → 부모로 알리기">
                <Wallet />
            </Example>
            <Example n={6} title="함정: 이벤트 전파" tryIt="좋아요만 눌러 보기. 왼쪽은 카드 클릭 수도 같이 올라감">
                <Compare wrong={<CardWrong />} right={<CardRight />} wrongLabel="그냥 onClick" rightLabel="e.stopPropagation()" />
            </Example>
        </>
    );
}
