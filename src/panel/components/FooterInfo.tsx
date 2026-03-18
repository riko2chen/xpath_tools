import CollapsibleCard from "./CollapsibleCard";

type FooterInfoProps = {
  defaultCollapsed?: boolean;
};

const FooterInfo = ({ defaultCollapsed = false }: FooterInfoProps) => {
  return (
    <CollapsibleCard
      title="About Plugin"
      tagName="footer"
      className="xpath-panel__footer"
      defaultCollapsed={defaultCollapsed}
      collapsible={false}
    >
      <p>XPath helper panel for inspecting page elements and comparing selector strategies.</p>
      <div className="xpath-panel__footer-links">
        <a
          className="xpath-panel__link-button"
          href="https://example.com/sites"
          target="_blank"
          rel="noreferrer"
        >
          Support Sites
        </a>
        <a
          className="xpath-panel__link-button"
          href="https://github.com/mads"
          target="_blank"
          rel="noreferrer"
        >
          Support
        </a>
        <a
          className="xpath-panel__link-button"
          href="https://github.com/mads/xpath-tools"
          target="_blank"
          rel="noreferrer"
        >
          Open Source
        </a>
      </div>
    </CollapsibleCard>
  );
};

export default FooterInfo;
