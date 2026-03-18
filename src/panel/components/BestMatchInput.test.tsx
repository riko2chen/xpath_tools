import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BestMatchInput from "./BestMatchInput";

describe("BestMatchInput", () => {
  it("shows the generated XPath and notifies when edited", () => {
    const onChange = vi.fn();

    render(
      <BestMatchInput
        title="Best Match"
        label="Best Match"
        pendingLabel="Pending XPath re-evaluation"
        value="/html/body/main/.../button"
        pending={false}
        onChange={onChange}
      />
    );

    const input = screen.getByLabelText("Best Match");
    expect(input).toHaveValue("/html/body/main/.../button");

    fireEvent.change(input, {
      target: { value: "//*[@data-testid='updated-link']" }
    });

    expect(onChange).toHaveBeenCalledWith("//*[@data-testid='updated-link']");
  });

  it("shows the pending status when re-evaluation is in progress", () => {
    render(
      <BestMatchInput
        title="Best Match"
        label="Best Match"
        pendingLabel="Pending XPath re-evaluation"
        value="//*[@data-testid='updated-link']"
        pending
        onChange={vi.fn()}
      />
    );

    expect(screen.getByText("Pending XPath re-evaluation")).toBeInTheDocument();
  });

  it("copies the current XPath", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);

    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText }
    });

    render(
      <BestMatchInput
        title="Best Match"
        label="Best Match"
        pendingLabel="Pending XPath re-evaluation"
        value="//*[@data-testid='updated-link']"
        pending={false}
        onChange={vi.fn()}
      />
    );

    await user.click(screen.getByRole("button", { name: "Copy Best Match" }));

    expect(writeText).toHaveBeenCalledWith("//*[@data-testid='updated-link']");
  });
});
