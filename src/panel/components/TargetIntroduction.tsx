import CollapsibleCard from "./CollapsibleCard";

type TargetIntroductionProps = {
  title: string;
  description: string;
  defaultCollapsed?: boolean;
};

const TargetIntroduction = ({
  title,
  description,
  defaultCollapsed = false
}: TargetIntroductionProps) => {
  return (
    <CollapsibleCard title={title} defaultCollapsed={defaultCollapsed} collapsible={false}>
      <p>{description}</p>
    </CollapsibleCard>
  );
};

export default TargetIntroduction;
