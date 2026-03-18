import { render, screen } from "@testing-library/react";
import FooterInfo from "./FooterInfo";

describe("FooterInfo", () => {
  it("stays expanded by default", () => {
    render(<FooterInfo />);

    expect(screen.getByTestId("collapsible-section-body")).toHaveAttribute(
      "data-collapsed",
      "false"
    );
    expect(screen.queryByRole("button", { name: /About Plugin/ })).not.toBeInTheDocument();
  });

  it("renders the footer action links immediately", () => {
    render(<FooterInfo />);

    expect(screen.getByRole("link", { name: "Open Source" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Support Sites" })).not.toBeInTheDocument();
  });
});
