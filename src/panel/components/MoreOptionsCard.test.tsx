import { render, screen } from "@testing-library/react";
import type { RankedXPathCandidate } from "../../domain/types";
import MoreOptionsCard from "./MoreOptionsCard";

const countLabel = (count: number) => `${count} alternatives`;

describe("MoreOptionsCard", () => {
  it("is hidden when there are no alternatives", () => {
    const { container } = render(
      <MoreOptionsCard
        title="More Options"
        countLabel={countLabel}
        alternatives={[]}
      />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("shows the alternative count and renders candidate rows", () => {
    const alternatives: RankedXPathCandidate[] = [
      {
        kind: "id",
        expression: "//*[@data-testid='product-link']",
        matchCount: 1,
        matchedText: "Example Product",
        score: 120
      },
      {
        kind: "absolute",
        expression: "/html/body/main/section/a[1]",
        matchCount: 1,
        matchedText: "Example Product",
        score: 72
      }
    ];

    render(
      <MoreOptionsCard
        title="More Options"
        countLabel={countLabel}
        alternatives={alternatives}
      />
    );

    expect(screen.getByRole("heading", { name: "More Options" })).toBeInTheDocument();
    expect(screen.getByText("2 alternatives")).toBeInTheDocument();
    expect(screen.getByText("id")).toBeInTheDocument();
    expect(screen.getByText("/html/body/main/section/a[1]")).toBeInTheDocument();
  });

  it("uses a different visual treatment from the matched text card", () => {
    const alternatives: RankedXPathCandidate[] = [
      {
        kind: "fallback",
        expression: "//a[1]",
        matchCount: 3,
        matchedText: "Example Product",
        score: 12
      }
    ];

    render(
      <MoreOptionsCard
        title="More Options"
        countLabel={countLabel}
        alternatives={alternatives}
      />
    );

    const card = screen.getByTestId("more-options-card");
    expect(card).toHaveClass("xpath-panel__alternatives");
    expect(card).not.toHaveClass("xpath-panel__readonly");
  });

  it("renders a scrollable alternatives area without collapse controls", () => {
    const alternatives: RankedXPathCandidate[] = [
      {
        kind: "fallback",
        expression: "//a[1]",
        matchCount: 3,
        matchedText: "Example Product",
        score: 12
      }
    ];

    render(
      <MoreOptionsCard
        title="More Options"
        countLabel={countLabel}
        alternatives={alternatives}
      />
    );

    expect(screen.getByTestId("collapsible-section-body")).toHaveAttribute(
      "data-collapsed",
      "false"
    );
    expect(screen.queryByRole("button", { name: /More Options/ })).not.toBeInTheDocument();
    expect(screen.getByTestId("collapsible-section-body")).toHaveClass(
      "xpath-panel__alternative-list-wrap"
    );
  });

  it("shows enough vertical space for several rows before scrolling", () => {
    const alternatives: RankedXPathCandidate[] = Array.from({ length: 3 }, (_, index) => ({
      kind: "absolute",
      expression: `/html/body/main/div[${index + 1}]`,
      matchCount: 1,
      matchedText: `Option ${index + 1}`,
      score: 100 - index
    }));

    render(
      <MoreOptionsCard
        title="More Options"
        countLabel={countLabel}
        alternatives={alternatives}
      />
    );

    expect(screen.getByTestId("collapsible-section-body")).toHaveClass(
      "xpath-panel__alternative-list-wrap"
    );
  });

  it("uses auto height when rendering the full 5 visible alternatives", () => {
    const alternatives: RankedXPathCandidate[] = Array.from({ length: 5 }, (_, index) => ({
      kind: "absolute",
      expression: `//*[@id='container-${index + 1}']//div[@data-slot='item-${index + 1}']//button[@type='button']`,
      matchCount: 1,
      matchedText: `Option ${index + 1}`,
      score: 100 - index
    }));

    render(
      <MoreOptionsCard
        title="More Options"
        countLabel={countLabel}
        alternatives={alternatives}
      />
    );

    expect(screen.getByTestId("collapsible-section-body")).toHaveClass(
      "xpath-panel__alternative-list-wrap--auto"
    );
  });
});
