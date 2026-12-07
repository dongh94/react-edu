// 테스트할 컴포넌트 1: 버튼을 누르면 숫자가 바뀜
import { useState } from "react";

export function Counter({ initial = 0 }: { initial?: number }) {
    const [count, setCount] = useState(initial);
    return (
        <div>
            <p>count: {count}</p>
            <button onClick={() => setCount(c => c + 1)}>+1</button>
            <button onClick={() => setCount(initial)}>초기화</button>
        </div>
    );
}
