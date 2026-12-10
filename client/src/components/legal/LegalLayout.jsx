import Link from "next/link";
import Breadcrumb from "@/components/Breadcrumb";
import { SITE_INFO } from "@/utils/siteInfo";
import "./legal.css";

// sections: [{ id, title, body: [ "paragraph" | { list: ["item", ...] } ] }]
export default function LegalLayout({ eyebrow, title, intro, sections }) {
  return (
    <main className="lg">
      <div className="gr-page lg-body">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: title }]} />
        <header className="lg-head">
          <p className="gr-eyebrow">{eyebrow}</p>
          <h1 className="gr-h1">{title}</h1>
          <p className="gr-lede">{intro}</p>
          <p className="gr-help gr-mono">Last updated {SITE_INFO.legalUpdated}</p>
        </header>

        <div className="lg-cols">
          <nav className="gr-card lg-toc" aria-label="On this page">
            <p className="gr-eyebrow">On this page</p>
            <ol>
              {sections.map((s) => (
                <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>
              ))}
            </ol>
          </nav>

          <article className="lg-article">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="lg-sec" aria-labelledby={`${s.id}-h`}>
                <h2 id={`${s.id}-h`} className="gr-h3">{i + 1}. {s.title}</h2>
                {s.body.map((b, j) =>
                  typeof b === "string" ? (
                    <p key={j}>{b}</p>
                  ) : (
                    <ul key={j}>{b.list.map((item, k) => <li key={k}>{item}</li>)}</ul>
                  ),
                )}
              </section>
            ))}
            <p className="gr-help lg-foot">
              Questions? <Link href="/contact" className="rc-link">Contact us</Link> or email {SITE_INFO.supportEmail}. See also:{" "}
              <Link href="/privacy" className="rc-link">Privacy</Link> · <Link href="/terms" className="rc-link">Terms</Link> · <Link href="/refunds" className="rc-link">Refunds and cancellation</Link>.
            </p>
          </article>
        </div>
      </div>
    </main>
  );
}
