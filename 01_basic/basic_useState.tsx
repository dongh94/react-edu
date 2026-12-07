/**
 * useState
 * ------------------------------------------------------------
 * 한 줄 요약 : 컴포넌트가 "기억"해야 하는 값. setter 로 바꾸면 화면이 다시 그려진다 (리렌더)
 * 모양       : const [count, setCount] = useState(0);
 *              setCount(5)                  ← 새 값으로
 *              setCount(prev => prev + 1)   ← 이전 값으로 계산
 *
 * [언제 쓰나]
 *  - 사용자의 조작으로 바뀌고, 바뀌면 화면도 바뀌어야 하는 값 (입력값, 열림/닫힘, 선택된 항목, 목록)
 *
 * [이럴 땐 다른 것]
 *  - 부모에게 받은 값 → 그냥 props 를 쓰기 (state 로 복사하지 않기, 예제 7)
 *  - 다른 state 로 계산할 수 있는 값 → state 로 만들지 말고 렌더할 때 계산 (const total = items.length)
 *  - 바뀌어도 화면에 안 보이는 값 (타이머 id 등) → useRef
 *  - 업데이트 규칙이 복잡함 → useReducer (02_hooks)
 *
 * [함정]
 *  - 일반 변수(let)를 바꾸면 값은 바뀌어도 화면은 안 바뀜 (예제 2)
 *  - setCount(count + 1) 을 연달아 3 번 해도 + 1 만 됨 → 이전 값 기준이면 setCount(c => c + 1) (예제 3)
 *  - 배열 · 객체를 직접 고치고(push, obj.x = 1) set 하면 화면이 안 바뀜 → 항상 "새" 배열 · 객체로 (예제 4, 5)
 *  - setter 를 부른 직후에 state 를 읽어도 아직 옛날 값 (다음 렌더에서 바뀜)
 *
 * [타입]
 *  - 초기값으로 타입이 추론됨: useState(0) → number, useState("") → string
 *  - 빈 배열 · null 로 시작하면 타입을 직접: useState<string[]>([]), useState<User | null>(null)  (예제 6)
 */
import { useState } from "react";
import { Compare, Example, type LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = {
    order: 3,
    title: "useState",
    summary: "컴포넌트가 기억하는 값. setter 로 바꿔야 화면이 다시 그려진다.",
};

// ============================================================
// 예제 1. 카운터
// ============================================================
function Counter() {
    const [count, setCount] = useState(0);
    return (
        <div>
            <p>count: {count}</p>
            <button onClick={() => setCount(count + 1)}>+1</button>
            <button onClick={() => setCount(count - 1)}>-1</button>
            <button onClick={() => setCount(0)}>초기화</button>
        </div>
    );
}

// ============================================================
// 예제 2. 함정 - 일반 변수는 바뀌어도 화면이 안 바뀜
// ============================================================
function VariableCounter() {
    let count = 0; // 렌더할 때마다 0 으로 다시 시작하고, 바꿔도 React 가 모름
    return (
        <div>
            <p>count: {count}</p>
            <button
                onClick={() => {
                    // 일부러 틀린 예제 - 린터(npm run lint)도 "렌더 뒤에 변수 바꾸지 말고 state 를 써라"고 경고해 줌
                    // eslint-disable-next-line react/immutability
                    count = count + 1;
                    console.log("변수 count =", count); // 콘솔엔 1 이 찍히지만 화면은 0
                }}
            >
                +1
            </button>
        </div>
    );
}

// ============================================================
// 예제 3. 함정 - 연달아 set 하기: 값 vs 이전 값 함수
// ============================================================
function PlusThreeWrong() {
    const [count, setCount] = useState(0);
    const plus3 = () => {
        setCount(count + 1); // 세 줄 모두 "지금 렌더의 count(0) + 1" = 1
        setCount(count + 1);
        setCount(count + 1);
    };
    return (
        <div>
            <p>count: {count}</p>
            <button onClick={plus3}>+3 ?</button>
        </div>
    );
}
function PlusThreeRight() {
    const [count, setCount] = useState(0);
    const plus3 = () => {
        setCount(c => c + 1); // 앞에서 바뀐 값을 받아서 이어 계산
        setCount(c => c + 1);
        setCount(c => c + 1);
    };
    return (
        <div>
            <p>count: {count}</p>
            <button onClick={plus3}>+3</button>
        </div>
    );
}

// ============================================================
// 예제 4. 함정 - 배열 state 는 직접 고치지 말고 새 배열로
// ============================================================
function ListWrong() {
    const [items, setItems] = useState<string[]>(["사과"]);
    const add = () => {
        items.push("바나나");   // 원래 배열을 고침
        setItems(items);        // 같은 배열 → React 는 "안 바뀌었네" 하고 다시 안 그림
    };
    return (
        <div>
            <p>{items.join(", ")}</p>
            <button onClick={add}>바나나 추가</button>
        </div>
    );
}
function ListRight() {
    const [items, setItems] = useState<string[]>(["사과"]);
    const add = () => setItems([...items, "바나나"]); // 새 배열
    const removeLast = () => setItems(items.slice(0, -1)); // slice 도 새 배열
    return (
        <div>
            <p>{items.join(", ") || "(비어 있음)"}</p>
            <button onClick={add}>바나나 추가</button>
            <button onClick={removeLast}>마지막 삭제</button>
        </div>
    );
}
// 배열 state 에서 쓰는 메서드 정리
//   추가: [...arr, x]       삭제: arr.filter(v => v.id !== id)       수정: arr.map(v => v.id === id ? { ...v, done: true } : v)
//   push · pop · splice · sort · reverse 는 원본을 바꿈 → 쓰려면 먼저 복사 [...arr].sort()

// ============================================================
// 예제 5. 객체 state - 스프레드로 복사하고 일부만 바꾸기
// ============================================================
type Profile = { name: string; age: number };
function ProfileEditor() {
    const [profile, setProfile] = useState<Profile>({ name: "민수", age: 23 });
    return (
        <div>
            <p>
                {profile.name} ({profile.age}살)
            </p>
            <button onClick={() => setProfile({ ...profile, age: profile.age + 1 })}>나이 +1</button>
            <button onClick={() => setProfile({ ...profile, name: profile.name === "민수" ? "지영" : "민수" })}>
                이름 바꾸기
            </button>
        </div>
    );
}
// { ...profile, age: 24 } = profile 의 모든 속성을 복사한 뒤 age 만 덮어쓴 "새" 객체

// ============================================================
// 예제 6. 타입 - null 로 시작하는 state
// ============================================================
type User = { name: string };
function Login() {
    const [user, setUser] = useState<User | null>(null); // 로그인 전엔 null
    return (
        <div>
            {/* user 가 null 일 수 있어서 바로 user.name 을 쓰면 TS 에러 → 먼저 확인 */}
            {user ? <p>{user.name}님 환영해요</p> : <p>로그인이 필요해요</p>}
            {user ? (
                <button onClick={() => setUser(null)}>로그아웃</button>
            ) : (
                <button onClick={() => setUser({ name: "민수" })}>로그인</button>
            )}
        </div>
    );
}

// ============================================================
// 예제 7. 함정 - props 를 state 로 복사하면 부모가 바꿔도 안 따라옴
// ============================================================
// useState(초기값) 의 초기값은 "처음 한 번"만 쓰임
function ColorBoxWrong({ color }: { color: string }) {
    const [boxColor] = useState(color);
    return <div style={{ background: boxColor, color: "white", padding: 8 }}>{boxColor}</div>;
}
function ColorBoxRight({ color }: { color: string }) {
    return <div style={{ background: color, color: "white", padding: 8 }}>{color}</div>;
}
function ColorParent() {
    const [color, setColor] = useState("crimson");
    return (
        <>
            <button onClick={() => setColor(color === "crimson" ? "teal" : "crimson")}>부모의 color 바꾸기 (지금: {color})</button>
            <Compare
                wrong={<ColorBoxWrong color={color} />}
                right={<ColorBoxRight color={color} />}
                wrongLabel="useState(color) 로 복사"
                rightLabel="props 를 그대로 사용"
            />
        </>
    );
}

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄들은 일부러 틀리게 쓴 것 (호출하지 않는 함수)
// ============================================================
export function useTypeErrorExamples() {
    const [list, setList] = useState([]); // 타입을 안 적으면 never[] (아무것도 못 넣는 배열)
    const add = () =>
        // @ts-expect-error string 은 never 에 넣을 수 없음 → useState<string[]>([]) 로
        setList(["사과"]);

    const [user] = useState<User | null>(null);
    // @ts-expect-error user 가 null 일 수 있음 → user?.name 또는 if (user) 로 확인
    const name = user.name;

    return [list, add, name];
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="카운터">
                <Counter />
            </Example>
            <Example n={2} title="함정: 일반 변수 vs state" tryIt="두 버튼을 여러 번 눌러 보기. 왼쪽은 화면이 그대로 (콘솔에는 1 이 찍힘)">
                <Compare wrong={<VariableCounter />} right={<Counter />} wrongLabel="let count" rightLabel="useState" />
            </Example>
            <Example n={3} title="함정: 연달아 set 하기" tryIt="둘 다 +3 을 눌러 보기. 왼쪽은 1 씩, 오른쪽은 3 씩 오름">
                <Compare
                    wrong={<PlusThreeWrong />}
                    right={<PlusThreeRight />}
                    wrongLabel="setCount(count + 1) × 3"
                    rightLabel="setCount(c => c + 1) × 3"
                />
            </Example>
            <Example n={4} title="함정: 배열 state 직접 고치기" tryIt="왼쪽 버튼은 눌러도 화면이 안 바뀜 (배열 안에는 바나나가 쌓이는 중)">
                <Compare wrong={<ListWrong />} right={<ListRight />} wrongLabel="push 후 같은 배열로 set" rightLabel="[...items, 새 값]" />
            </Example>
            <Example n={5} title="객체 state">
                <ProfileEditor />
            </Example>
            <Example n={6} title="타입: null 로 시작하는 state">
                <Login />
            </Example>
            <Example n={7} title="함정: props 를 state 로 복사" tryIt="위 버튼을 누르면 오른쪽만 색이 바뀜">
                <ColorParent />
            </Example>
        </>
    );
}
