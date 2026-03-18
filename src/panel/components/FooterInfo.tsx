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
      <p>XPath Tools is a Chrome extension for inspecting page elements and generating stable XPath candidates.</p>
      <div className="xpath-panel__footer-links">
        <a
          className="xpath-panel__link-button"
          href="https://github.com/riko2chen/xpath_tools"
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
