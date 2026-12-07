/**
 * props
 * ------------------------------------------------------------
 * 한 줄 요약 : 부모가 자식 컴포넌트에게 넘기는 값. 함수의 "인자"와 같다
 * 모양       : <Profile name="민수" age={23} />   →   function Profile({ name, age }: Props)
 *
 * [언제 쓰나]
 *  - 같은 컴포넌트를 내용만 바꿔서 여러 번 쓰고 싶을 때
 *  - 부모가 가진 데이터를 자식에게 보여 주게 할 때
 *
 * [이럴 땐 다른 것]
 *  - 자식이 "스스로 바꾸는" 값 → props 가 아니라 state (basic_useState)
 *  - 아주 깊은 자식까지 계속 넘겨야 함 (props drilling) → Context (02_hooks 에서)
 *
 * [함정]
 *  - props 는 읽기 전용. 자식이 props 를 직접 바꾸면 안 됨 (바꾸고 싶으면 부모에게 알려서 부모가 바꾸게 → basic_event 예제 5)
 *  - 숫자 · boolean · 객체는 { } 로 넘기기: age={23}.  age="23" 은 문자열 "23"
 *  - boolean 은 이름만 쓰면 true: <Button disabled />  =  <Button disabled={true} />
 *  - 기본값은 구조 분해에서 = 로: function Badge({ color = "gray" })
 *
 * [타입]
 *  - type Props = { name: string; age?: number }    ? = 안 넘겨도 되는 props
 *  - children 은 React.ReactNode (글자, 태그, 컴포넌트, 배열 … 화면에 그릴 수 있는 모든 것)
 *  - 함수 props 는 onSelect: (id: number) => void
 */
import type { ReactNode } from "react";
import { Example, type LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = {
    order: 2,
    title: "props",
    summary: "부모가 자식에게 넘기는 값. 함수의 인자처럼 받고, 자식은 읽기만 한다.",
};

// ============================================================
// 예제 1. 기본 - 같은 컴포넌트, 다른 내용
// ============================================================
type ProfileProps = {
    name: string;
    age: number;
};
function Profile({ name, age }: ProfileProps) {
    return (
        <p>
            {name} ({age}살)
        </p>
    );
}

// ============================================================
// 예제 2. 선택 props + 기본값
// ============================================================
type BadgeProps = {
    label: string;
    color?: string; // 안 넘겨도 됨
};
function Badge({ label, color = "gray" }: BadgeProps) {
    return (
        <span style={{ background: color, color: "white", padding: "2px 8px", borderRadius: 10, marginRight: 6 }}>
            {label}
        </span>
    );
}

// ============================================================
// 예제 3. children - 태그 사이에 넣은 내용
// ============================================================
type CardProps = {
    title: string;
    children: ReactNode;
};
function Card({ title, children }: CardProps) {
    return (
        <div style={{ border: "1px solid #d0d7de", borderRadius: 8, padding: 10, marginBottom: 8 }}>
            <strong>{title}</strong>
            <div>{children}</div>
        </div>
    );
}

// ============================================================
// 예제 4. 배열 props → 목록 그리기
// ============================================================
// map 으로 그릴 때는 각 요소에 key (목록에서 서로를 구별하는 값) 를 붙임 → 01_basic 의 리스트·key 레슨에서 자세히
function TagList({ tags }: { tags: string[] }) {
    if (tags.length === 0) return <p>태그 없음</p>;
    return (
        <ul>
            {tags.map(tag => (
                <li key={tag}>#{tag}</li>
            ))}
        </ul>
    );
}

// ============================================================
// 예제 5. boolean · 숫자 props
// ============================================================
type SizeButtonProps = {
    size: number;
    disabled?: boolean;
};
function SizeButton({ size, disabled = false }: SizeButtonProps) {
    return (
        <button disabled={disabled} style={{ fontSize: size }}>
            {size}px {disabled ? "(비활성)" : ""}
        </button>
    );
}

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄들은 일부러 틀리게 쓴 것
// ============================================================
export function typeErrorExamples() {
    // @ts-expect-error age 는 필수 props 인데 안 넘김
    const missing = <Profile name="민수" />;
    // @ts-expect-error age 는 number 인데 문자열 "23" 을 넘김 → age={23}
    const wrongType = <Profile name="민수" age="23" />;
    // @ts-expect-error Profile 에 없는 props (오타도 이렇게 잡힘)
    const unknownProp = <Profile name="민수" age={23} nickname="ms" />;
    return [missing, wrongType, unknownProp];
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="같은 컴포넌트, 다른 내용">
                <Profile name="민수" age={23} />
                <Profile name="지영" age={31} />
            </Example>
            <Example n={2} title="선택 props + 기본값" tryIt="color 를 안 넘긴 '기본' 배지는 회색">
                <Badge label="기본" />
                <Badge label="성공" color="green" />
                <Badge label="위험" color="crimson" />
            </Example>
            <Example n={3} title="children">
                <Card title="공지">이번 주 금요일은 휴무입니다.</Card>
                <Card title="여러 요소도 가능">
                    <Badge label="NEW" color="#0969da" />
                    <em>태그도, 다른 컴포넌트도 넣을 수 있음</em>
                </Card>
            </Example>
            <Example n={4} title="배열 props → 목록">
                <TagList tags={["react", "typescript", "vite"]} />
                <TagList tags={[]} />
            </Example>
            <Example n={5} title="boolean · 숫자 props" tryIt="disabled 만 쓴 버튼은 눌리지 않음">
                <SizeButton size={12} />
                <SizeButton size={18} />
                <SizeButton size={18} disabled />
            </Example>
        </>
    );
}
