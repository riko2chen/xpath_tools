import { fireEvent, render, screen } from "@testing-library/react";
import ThemePicker from "./ThemePicker";

describe("ThemePicker", () => {
  it("stays expanded and keeps theme selection interactive", () => {
    const onChange = vi.fn();

    render(<ThemePicker title="Theme" value="pink" onChange={onChange} />);

    expect(screen.getByTestId("collapsible-section-body")).toHaveAttribute(
      "data-collapsed",
      "false"
    );
    expect(screen.queryByRole("button", { name: /Theme/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "indigo" }));
    expect(onChange).toHaveBeenCalledWith("indigo");
  });

  it("shows the active theme as selected", () => {
    render(
      <ThemePicker title="Theme" value="indigo" onChange={vi.fn()} defaultCollapsed={false} />
    );

    expect(screen.getByRole("button", { name: "indigo" })).toHaveClass(
      "xpath-panel__theme-button--active"
    );
  });

  it("renders the full 12-color theme palette", () => {
    render(
      <ThemePicker title="Theme" value="pink" onChange={vi.fn()} defaultCollapsed={false} />
    );

    expect(screen.getAllByRole("button")).toHaveLength(12);
    expect(screen.getByRole("button", { name: "deep-purple" })).toBeInTheDocument();
  });
});
