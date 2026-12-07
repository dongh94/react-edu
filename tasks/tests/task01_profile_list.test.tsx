// 과제 01 검사: npm run test:task -- task01
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ProfileList, type Person } from "@target/task01_profile_list";

const people: Person[] = [
    { id: 1, name: "민수", role: "프론트엔드", online: true },
    { id: 2, name: "지영", role: "백엔드", online: false },
    { id: 3, name: "준호", role: "디자이너", online: true },
];

describe("과제 01 프로필 목록", () => {
    it("사람마다 li 하나, 이름 · 역할 · 상태가 보인다", () => {
        render(<ProfileList people={people} />);
        const items = screen.getAllByRole("listitem");
        expect(items).toHaveLength(3);
        expect(items[0]).toHaveTextContent("민수");
        expect(items[0]).toHaveTextContent("프론트엔드");
        expect(items[0]).toHaveTextContent("🟢 온라인");
        expect(items[1]).toHaveTextContent("⚪ 오프라인");
    });

    it("이름은 <strong> 으로 강조한다", () => {
        render(<ProfileList people={people} />);
        expect(screen.getByText("지영").tagName).toBe("STRONG");
    });

    it("처음에는 '총 3명'", () => {
        render(<ProfileList people={people} />);
        expect(screen.getByText("총 3명")).toBeInTheDocument();
    });

    it("'온라인만 보기' 를 켜면 온라인인 사람만, 개수도 바뀜. 끄면 다시 전부", async () => {
        const user = userEvent.setup();
        render(<ProfileList people={people} />);
        await user.click(screen.getByLabelText("온라인만 보기"));
        expect(screen.getAllByRole("listitem")).toHaveLength(2);
        expect(screen.queryByText("지영")).not.toBeInTheDocument();
        expect(screen.getByText("총 2명")).toBeInTheDocument();
        await user.click(screen.getByLabelText("온라인만 보기"));
        expect(screen.getAllByRole("listitem")).toHaveLength(3);
    });

    it("보여 줄 사람이 없으면 '아무도 없음' (목록 없음)", async () => {
        const user = userEvent.setup();
        render(<ProfileList people={[{ id: 9, name: "혼자", role: "PM", online: false }]} />);
        await user.click(screen.getByLabelText("온라인만 보기"));
        expect(screen.getByText("아무도 없음")).toBeInTheDocument();
        expect(screen.queryByRole("list")).not.toBeInTheDocument();
        expect(screen.getByText("총 0명")).toBeInTheDocument();
    });
});
