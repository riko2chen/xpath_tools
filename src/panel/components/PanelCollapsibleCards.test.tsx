import { fireEvent, render, screen } from "@testing-library/react";
import FooterInfo from "./FooterInfo";
import TargetIntroduction from "./TargetIntroduction";
import ThemePicker from "./ThemePicker";

describe("panel collapsible cards", () => {
  it("keeps target introduction always expanded", () => {
    render(
      <TargetIntroduction
        title="Target Introduction"
        description="Best match explanation"
      />
    );

    expect(screen.getByText("Best match explanation")).toBeVisible();
    expect(screen.queryByRole("button", { name: /Target Introduction/ })).not.toBeInTheDocument();
  });

  it("keeps theme selection interactive inside the shared card shell", () => {
    const handleChange = vi.fn();

    render(<ThemePicker title="Theme" value="pink" onChange={handleChange} />);

    fireEvent.click(screen.getByRole("button", { name: "indigo" }));

    expect(handleChange).toHaveBeenCalledWith("indigo");
    expect(screen.queryByRole("button", { name: /Theme/ })).not.toBeInTheDocument();
  });

  it("keeps footer info visible without a collapse toggle", () => {
    render(<FooterInfo />);

    expect(screen.getByRole("link", { name: "Open Source" })).toBeVisible();
    expect(screen.queryByRole("button", { name: /About Plugin/ })).not.toBeInTheDocument();
  });
});
