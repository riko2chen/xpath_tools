import { useId, useState, type HTMLAttributes, type ReactNode } from "react";

type CollapsibleCardProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  title: string;
  children: ReactNode;
  chip?: ReactNode;
  className?: string;
  contentClassName?: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  tagName?: "section" | "footer";
};

const CollapsibleCard = ({
  title,
  children,
  chip,
  className,
  contentClassName,
  collapsible = true,
  defaultCollapsed = false,
  tagName = "section",
  ...rest
}: CollapsibleCardProps) => {
  const [collapsed, setCollapsed] = useState(collapsible ? defaultCollapsed : false);
  const contentId = useId();
  const Tag = tagName;

  const rootClassName = [
    "xpath-panel__section",
    "xpath-panel__collapsible",
    collapsed ? "xpath-panel__collapsible--collapsed" : "xpath-panel__collapsible--expanded",
    className
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Tag className={rootClassName} {...rest}>
      <div className="xpath-panel__section-header xpath-panel__collapsible-header">
        <h2 className="xpath-panel__collapsible-title">{title}</h2>

        <div className="xpath-panel__collapsible-actions">
          {chip ? <span className="xpath-panel__chip">{chip}</span> : null}
          {collapsible ? (
            <button
              aria-controls={contentId}
              aria-expanded={!collapsed}
              aria-label={`${collapsed ? "Expand" : "Collapse"} ${title}`}
              className="xpath-panel__collapsible-toggle"
              type="button"
              onClick={() => setCollapsed((current) => !current)}
            >
              <span className="xpath-panel__collapsible-toggle-text" aria-hidden="true">
                {collapsed ? "Show" : "Hide"}
              </span>
              <span className="xpath-panel__collapsible-toggle-icon" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      <div
        className={[
          "xpath-panel__collapsible-body",
          contentClassName
        ]
          .filter(Boolean)
          .join(" ")}
        id={contentId}
        data-collapsed={collapsed ? "true" : "false"}
        data-testid="collapsible-section-body"
        aria-hidden={collapsed}
        inert={collapsible && collapsed}
      >
        <div className="xpath-panel__collapsible-body-inner">{children}</div>
      </div>
    </Tag>
  );
};

export default CollapsibleCard;
