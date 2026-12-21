import { Icon, type IconName } from "./icon";

export function FeatureCard({ icon, title, description }: {
  icon: IconName;
  title: string;
  description?: string;
}) {
  return (
    <div className="feature-card">
      <Icon name={icon} />
      <h3>{title}</h3>
      {description && <p>{description}</p>}
    </div>
  );
}
