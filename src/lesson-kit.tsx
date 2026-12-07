/**
 * 레슨 파일에서 같이 쓰는 틀
 *  - <Example>  : 예제 하나를 번호 · 제목 · "이렇게 해 보기" 안내와 함께 보여 줌
 *  - <Compare>  : ❌ 틀린 버전과 ✅ 맞는 버전을 나란히 (함정 예제용)
 *  - useRenderBadge() : 이 컴포넌트가 다시 그려질 때마다 숫자가 오르고 노랗게 깜빡이는 표시
 *  - LessonMeta : 레슨 파일마다 export 하는 정보 (왼쪽 목록에 쓰임)
 */
import { useEffect, useRef, type ReactNode } from "react";

export type LessonMeta = {
    order: number;   // 목록에서의 순서
    title: string;   // 목록 / 제목에 보이는 이름
    summary: string; // 한 줄 요약
};

type ExampleProps = {
    n: number;
    title: string;
    tryIt?: string;  // "이렇게 해 보기 → 이렇게 됨"
    children: ReactNode;
};

export function Example({ n, title, tryIt, children }: ExampleProps) {
    return (
        <section className="example">
            <h3>
                <span className="example-n">예제 {n}</span> {title}
            </h3>
            {tryIt && <p className="try">👉 {tryIt}</p>}
            <div className="example-body">{children}</div>
        </section>
    );
}

type CompareProps = {
    wrong: ReactNode;
    right: ReactNode;
    wrongLabel?: string;
    rightLabel?: string;
};

export function Compare({ wrong, right, wrongLabel = "틀린 버전", rightLabel = "맞는 버전" }: CompareProps) {
    return (
        <div className="compare">
            <div className="compare-side wrong">
                <div className="compare-label">❌ {wrongLabel}</div>
                {wrong}
            </div>
            <div className="compare-side right">
                <div className="compare-label">✅ {rightLabel}</div>
                {right}
            </div>
        </div>
    );
}

/**
 * "다시 그려졌나?"를 눈으로 보는 표시. 컴포넌트 안에서 const badge = useRenderBadge(); 하고 {badge} 를 그리면 됨.
 *  - 화면에 실제로 반영된(커밋된) 렌더만 셈. 개발 모드가 effect 를 두 번 실행해도 한 번으로 셈
 *  - 숫자를 state 로 두면 그 자체가 다시 그리기를 일으키므로, ref 로 세고 DOM 글자만 직접 바꿈
 *    (레슨용 도구라서 쓰는 방법. 평소 코드에서는 화면 글자를 직접 바꾸지 않음)
 */
export function useRenderBadge(): ReactNode {
    const countRef = useRef(0);
    const lastRenderRef = useRef<object | null>(null);
    const spanRef = useRef<HTMLSpanElement>(null);
    const thisRender = {}; // 렌더마다 새 객체 → effect 가 "어느 렌더의 것인지" 구분
    useEffect(() => {
        if (lastRenderRef.current === thisRender) return; // 같은 렌더의 effect 가 또 실행됨 (개발 모드)
        lastRenderRef.current = thisRender;
        countRef.current += 1;
        const el = spanRef.current;
        if (!el) return;
        el.textContent = `그린 횟수 ${countRef.current}`;
        el.animate([{ background: "#ffd54f" }, { background: "#eef1f4" }], { duration: 600 });
    });
    return <span ref={spanRef} className="render-badge" />;
}
