import { fireEvent, render, screen } from "@testing-library/react";
import CollapsibleCard from "./CollapsibleCard";

describe("CollapsibleCard", () => {
  it("renders a right-side collapse toggle and hides the body when toggled", () => {
    render(
      <CollapsibleCard title="Target Introduction">
        <p>Section body</p>
      </CollapsibleCard>
    );

    const toggle = screen.getByRole("button", {
      name: "Collapse Target Introduction"
    });
    const body = screen.getByTestId("collapsible-section-body");

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(body).toHaveAttribute("data-collapsed", "false");
    expect(screen.getByText("Section body")).toBeVisible();

    fireEvent.click(toggle);

    expect(
      screen.getByRole("button", { name: "Expand Target Introduction" })
    ).toHaveAttribute("aria-expanded", "false");
    expect(body).toHaveAttribute("data-collapsed", "true");
  });

  it("keeps the body expanded and hides the toggle when collapsing is disabled", () => {
    render(
      <CollapsibleCard title="Target Introduction" collapsible={false}>
        <p>Section body</p>
      </CollapsibleCard>
    );

    expect(screen.getByTestId("collapsible-section-body")).toHaveAttribute(
      "data-collapsed",
      "false"
    );
    expect(screen.queryByRole("button", { name: /Target Introduction/ })).not.toBeInTheDocument();
  });
});
