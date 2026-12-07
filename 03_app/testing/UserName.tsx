// 테스트할 컴포넌트 3: 서버에서 불러오기 (비동기)
import { useEffect, useState } from "react";
import { api, type User } from "../fake_api";

type State = { status: "loading" } | { status: "success"; user: User } | { status: "error"; message: string };

export function UserName({ id }: { id: number }) {
    const [state, setState] = useState<State>({ status: "loading" });
    useEffect(() => {
        let ignore = false;
        api.getUser(id)
            .then(user => !ignore && setState({ status: "success", user }))
            .catch((e: Error) => !ignore && setState({ status: "error", message: e.message }));
        return () => {
            ignore = true;
        };
    }, [id]);
    if (state.status === "loading") return <p>⏳ 불러오는 중</p>;
    if (state.status === "error") return <p role="alert">⚠️ {state.message}</p>;
    return <p>👤 {state.user.name}</p>;
}
