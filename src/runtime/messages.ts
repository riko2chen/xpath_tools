import type { PanelState } from "../state/store";
import type { DomainListKey } from "../storage/preferences";
import type { InjectionPolicyReason } from "../domain/url/injectionPolicy";

export type RuntimeStatusPayload = {
  autoInject: boolean;
  currentPageInjected: boolean;
  currentDomain: string | null;
  supported: boolean;
  reason: InjectionPolicyReason;
};

export type XPathToolsMessage =
  | {
      type: "xpath-tools:get-panel-state";
    }
  | {
      type: "xpath-tools:evaluate-xpath";
      expression: string;
    }
  | {
      type: "xpath-tools:clear-highlight";
    }
  | {
      type: "xpath-tools:destroy-runtime";
    }
  | {
      type: "xpath-tools:panel-update";
      payload: Pick<
        PanelState,
        "bestCandidate" | "alternatives" | "bestMatchExpression" | "matchedText" | "error"
      >;
    }
  | {
      type: "xpath-tools:get-runtime-status";
    }
  | {
      type: "xpath-tools:set-auto-inject";
      enabled: boolean;
    }
  | {
      type: "xpath-tools:inject-current-page";
    }
  | {
      type: "xpath-tools:add-domain-rule";
      list: DomainListKey;
      domain: string;
    }
  | {
      type: "xpath-tools:panel-mounted";
      windowId: number;
    }
  | {
      type: "xpath-tools:panel-unmounted";
      windowId: number;
    }
  | {
      type: "xpath-tools:runtime-status";
      payload: RuntimeStatusPayload;
    };
