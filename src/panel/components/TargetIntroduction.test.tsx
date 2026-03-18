import { render, screen } from "@testing-library/react";
import TargetIntroduction from "./TargetIntroduction";

describe("TargetIntroduction", () => {
  it("renders expanded by default", () => {
    render(<TargetIntroduction title="Target Introduction" description="Example target" />);

    expect(screen.getByTestId("collapsible-section-body")).toHaveAttribute(
      "data-collapsed",
      "false"
    );
    expect(screen.queryByRole("button", { name: /Target Introduction/ })).not.toBeInTheDocument();
  });

  it("ignores collapsed defaults and stays visible", () => {
    render(
      <TargetIntroduction
        title="Target Introduction"
        description="Example target"
        defaultCollapsed
      />
    );

    expect(screen.getByTestId("collapsible-section-body")).toHaveAttribute(
      "data-collapsed",
      "false"
    );
    expect(screen.getByText("Example target")).toBeVisible();
  });
});
