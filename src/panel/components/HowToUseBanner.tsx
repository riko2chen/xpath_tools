type HowToUseBannerProps = {
  title: string;
  body: string;
};

const HowToUseBanner = ({ title, body }: HowToUseBannerProps) => {
  return (
    <section className="xpath-panel__section xpath-panel__how">
      <h2>{title}</h2>
      <p>{body}</p>
    </section>
  );
};

export default HowToUseBanner;
