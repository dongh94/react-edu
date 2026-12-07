/**
 * JSX · 컴포넌트
 * ------------------------------------------------------------
 * 한 줄 요약 : 컴포넌트 = "JSX 를 return 하는 함수". JSX = JS 안에 쓰는 HTML 비슷한 문법
 * 모양       : function Hello() { return <p>안녕</p>; }   →   <Hello /> 로 사용 (이름은 대문자로 시작)
 *
 * [JSX 규칙 5 가지]
 *  1. return 하는 최상위 요소는 하나 → 여러 개면 <>...</> (Fragment) 로 감싸기
 *  2. { } 안에는 "값이 나오는 JS 표현식"만 (변수, 계산, 함수 호출, 삼항 연산자). if 문 · for 문은 X
 *  3. class → className, for → htmlFor
 *  4. style 은 문자열이 아니라 객체, 속성 이름은 camelCase   style={{ fontSize: 20 }}
 *  5. 내용 없는 태그는 꼭 닫기   <br />, <img />, <input />
 *
 * [언제 컴포넌트로 나누나]
 *  - 같은 모양이 2 번 이상 반복될 때
 *  - 한 컴포넌트가 길어져서, 부분에 이름을 붙이면 읽기 쉬워질 때
 *
 * [함정]
 *  - 컴포넌트 이름을 소문자로 쓰면 HTML 태그로 취급됨 → <hello /> 는 안 됨 (TS 가 에러로 잡아 줌)
 *  - {count && <p>…</p>} 에서 count 가 0 이면 화면에 "0" 이 찍힘 (예제 5)
 *  - 객체를 {user} 로 그대로 넣으면 에러 → {user.name} 처럼 값을 꺼내서
 *  - 컴포넌트 "안에서" 다른 컴포넌트를 정의하지 않기 → 렌더될 때마다 새 컴포넌트가 되어 state 가 초기화됨
 *    컴포넌트는 항상 파일 맨 바깥에 정의
 *
 * [타입]
 *  - 컴포넌트의 반환 타입은 보통 안 적어도 됨 (TS 가 알아서 추론)
 */
import { Compare, Example, type LessonMeta } from "../src/lesson-kit";

export const meta: LessonMeta = {
    order: 1,
    title: "JSX · 컴포넌트",
    summary: "컴포넌트는 JSX 를 return 하는 함수. JSX 의 { } 안에는 값이 나오는 표현식만.",
};

// ============================================================
// 예제 1. 가장 작은 컴포넌트 - 만들고, 여러 번 쓰기
// ============================================================
function Hello() {
    return <p>안녕하세요 👋</p>;
}

// ============================================================
// 예제 2. { } 안에 JS 표현식
// ============================================================
function Expressions() {
    const name = "민수";
    const age = 23;
    const fruits = ["사과", "바나나", "포도"];
    return (
        <ul>
            <li>변수: {name}님</li>
            <li>계산: 내년에 {age + 1}살</li>
            <li>함수 호출: {"react".toUpperCase()}</li>
            <li>삼항 연산자: {age >= 20 ? "성인" : "미성년"}</li>
            <li>배열 메서드: {fruits.join(", ")} ({fruits.length}개)</li>
        </ul>
    );
}
// 화면: 민수님 / 내년에 24살 / REACT / 성인 / 사과, 바나나, 포도 (3개)

// ============================================================
// 예제 3. Fragment - 감싸는 태그 없이 여러 요소 돌려주기
// ============================================================
// <div> 로 감싸면 <dl> 안에 <div> 가 끼어서 구조가 어색해짐 → <> </> 는 화면에 아무 태그도 안 남김
function NameRow() {
    return (
        <>
            <dt>이름</dt>
            <dd>민수</dd>
        </>
    );
}

// ============================================================
// 예제 4. className · style 객체
// ============================================================
function Styled() {
    const size = 20;
    return (
        <>
            <p className="try">className 으로 CSS 클래스 붙이기 (이 상자는 .try 스타일)</p>
            <p style={{ color: "crimson", fontSize: size, fontWeight: 700 }}>style 은 객체 · camelCase · 숫자는 px</p>
        </>
    );
}

// ============================================================
// 예제 5. 함정 - && 앞에 숫자 0
// ============================================================
// false · null · undefined 는 화면에 안 그려지지만, 숫자 0 은 그려짐
function ZeroWrong() {
    const count = 0;
    return <div>{count && <p>새 메시지 {count}개</p>}</div>;
}
// 화면: 0
function ZeroRight() {
    const count = 0;
    return <div>{count > 0 && <p>새 메시지 {count}개</p>}</div>;
}
// 화면: (아무것도 없음)

// ============================================================
// [TS 가 잡아 주는 실수] - 아래 줄들은 일부러 틀리게 쓴 것
// 아래 각 줄 위의 ts-expect-error 주석 = "다음 줄에서 타입 에러가 나야 정상". 에러가 안 나면 npm run check 가 실패해서 알려 줌
// ============================================================
export function typeErrorExamples() {
    const user = { name: "민수" };
    // @ts-expect-error 소문자 이름은 HTML 태그로 취급 → <hello> 라는 태그는 없음
    const lowercase = <hello />;
    // @ts-expect-error 객체는 화면에 그릴 수 없음 → {user.name}
    const objectChild = <p>{user}</p>;
    // @ts-expect-error class 가 아니라 className
    const classAttr = <p class="title">제목</p>;
    return [lowercase, objectChild, classAttr];
}

export default function Lesson() {
    return (
        <>
            <Example n={1} title="가장 작은 컴포넌트" tryIt="Hello 를 세 번 썼더니 세 줄이 나옴">
                <Hello />
                <Hello />
                <Hello />
            </Example>
            <Example n={2} title="{ } 안에 JS 표현식">
                <Expressions />
            </Example>
            <Example n={3} title="Fragment <> </>" tryIt="브라우저 개발자 도구로 보면 <dl> 바로 아래에 <dt>, <dd> 만 있음">
                <dl>
                    <NameRow />
                </dl>
            </Example>
            <Example n={4} title="className · style 객체">
                <Styled />
            </Example>
            <Example n={5} title="함정: && 앞에 숫자 0" tryIt="count 가 0 일 때 왼쪽은 0 이 찍히고, 오른쪽은 아무것도 안 나옴">
                <Compare
                    wrong={<ZeroWrong />}
                    right={<ZeroRight />}
                    wrongLabel="{count && …}"
                    rightLabel="{count > 0 && …}"
                />
            </Example>
        </>
    );
}
