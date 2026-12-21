import { Icon } from "./icon";

export function Faq({ items }: { items: readonly { question: string; answer: string }[] }) {
  return (
    <div className="faq-list">
      {items.map((item) => (
        <details key={item.question} className="faq-item">
          <summary><span>{item.question}</span><Icon name="chevron" /></summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </div>
  );
}

