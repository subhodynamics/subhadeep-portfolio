import type { ProfileData } from '../data/profile';

interface AboutSectionProps {
  about: ProfileData['about'];
  educationLine: string;
  location: string;
}

export function AboutSection({ about, educationLine, location }: AboutSectionProps) {
  return (
    <section id="about" className="chapter" aria-labelledby="about-heading">
      <div className="container">
        <div className="chapter__grid">
          <div className="chapter__aside">
            <h2 id="about-heading" className="chapter__title">
              {about.heading}
            </h2>
            <p className="chapter__meta">
              {educationLine}
              <br />
              Based in {location}
            </p>
          </div>

          <div className="prose">
            {about.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
