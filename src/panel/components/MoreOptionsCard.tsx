import type { RankedXPathCandidate } from "../../domain/types";
import CollapsibleCard from "./CollapsibleCard";
import CopyButton from "./CopyButton";

type MoreOptionsCardProps = {
  title: string;
  countLabel: (count: number) => string;
  alternatives: RankedXPathCandidate[];
  defaultCollapsed?: boolean;
};

const MoreOptionsCard = ({
  title,
  countLabel,
  alternatives,
  defaultCollapsed = false
}: MoreOptionsCardProps) => {
  const visibleAlternatives = alternatives.slice(0, 5);

  if (visibleAlternatives.length === 0) {
    return null;
  }

  return (
    <CollapsibleCard
      title={title}
      chip={countLabel(visibleAlternatives.length)}
      className="xpath-panel__alternatives"
      contentClassName="xpath-panel__alternative-list-wrap xpath-panel__alternative-list-wrap--auto"
      defaultCollapsed={defaultCollapsed}
      collapsible={false}
      data-testid="more-options-card"
    >
      <div className="xpath-panel__alternative-list">
        {visibleAlternatives.map((candidate) => (
          <div className="xpath-panel__alternative-row" key={candidate.expression}>
            <div className="xpath-panel__section-header">
              <span className="xpath-panel__alternative-kind">{candidate.kind}</span>
            </div>
            <div className="xpath-panel__field-shell xpath-panel__field-shell--compact">
              <code className="xpath-panel__alternative-expression">{candidate.expression}</code>
              <CopyButton
                label={`Copy ${candidate.kind} XPath`}
                text={candidate.expression}
                className="xpath-panel__copy-button--field"
              />
            </div>
          </div>
        ))}
      </div>
    </CollapsibleCard>
  );
};

export default MoreOptionsCard;
