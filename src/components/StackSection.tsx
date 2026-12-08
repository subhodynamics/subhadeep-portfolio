import type { ProfileData } from '../data/profile';

interface StackSectionProps {
  stack: ProfileData['stack'];
}

export function StackSection({ stack }: StackSectionProps) {
  return (
    <section id="stack" className="chapter" aria-labelledby="stack-heading">
      <div className="container">
        <div className="chapter__grid">
          <div className="chapter__aside">
            <h2 id="stack-heading" className="chapter__title">
              {stack.heading}
            </h2>
            <p className="chapter__meta">
              Production languages, storage engines &amp; delivery tooling
            </p>
          </div>

          <div className="stack-grid">
            {stack.categories.map((group) => (
              <div key={group.id} className="stack-group">
                <h3 className="stack-group__title">{group.category}</h3>
                <ul className="stack-group__list">
                  {group.items.map((item) => (
                    <li key={item} className="stack-group__item">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
