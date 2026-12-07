// 과제 03 검사: npm run test:task -- task03
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { TemperatureConverter } from "@target/task03_temperature";

function setup() {
    const user = userEvent.setup();
    render(<TemperatureConverter />);
    return { user, c: screen.getByLabelText("섭씨"), f: screen.getByLabelText("화씨") };
}

describe("과제 03 온도 변환기", () => {
    it("처음에는 둘 다 빈 칸이고 끓는지 문장도 없음", () => {
        const { c, f } = setup();
        expect(c).toHaveValue("");
        expect(f).toHaveValue("");
        expect(screen.queryByText(/끓어요/)).not.toBeInTheDocument();
    });

    it("섭씨 100 → 화씨 212, '물이 끓어요'", async () => {
        const { user, c, f } = setup();
        await user.type(c, "100");
        expect(f).toHaveValue("212");
        expect(screen.getByText("물이 끓어요")).toBeInTheDocument();
    });

    it("화씨 32 → 섭씨 0, '물이 안 끓어요'", async () => {
        const { user, c, f } = setup();
        await user.type(f, "32");
        expect(c).toHaveValue("0");
        expect(screen.getByText("물이 안 끓어요")).toBeInTheDocument();
    });

    it("소수 첫째 자리까지 반올림: 섭씨 36.6 → 화씨 97.9", async () => {
        const { user, c, f } = setup();
        await user.type(c, "36.6");
        expect(f).toHaveValue("97.9");
        expect(c).toHaveValue("36.6"); // 입력한 칸은 입력한 그대로
    });

    it("화씨 212 → 섭씨 100 → '물이 끓어요'", async () => {
        const { user, c, f } = setup();
        await user.type(f, "212");
        expect(c).toHaveValue("100");
        expect(screen.getByText("물이 끓어요")).toBeInTheDocument();
    });

    it("지우면 다른 칸도 비고, 숫자가 아니면 다른 칸은 빈 칸", async () => {
        const { user, c, f } = setup();
        await user.type(c, "20");
        await user.clear(c);
        expect(f).toHaveValue("");
        await user.type(c, "abc");
        expect(f).toHaveValue("");
        expect(screen.queryByText(/끓어요/)).not.toBeInTheDocument();
    });
});
