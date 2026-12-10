import Link from "next/link";

export const metadata = {
  title: "Datenschutz",
  description: "Datenschutz notice pending publication.",
  robots: { index: false, follow: false },
};

export default function DatenschutzPage() {
  return (
    <div className="iv-page">
      <section className="iv-panel" aria-labelledby="datenschutz-title">
        <div className="iv-section-head">
          <span className="iv-kicker">LEGAL</span>
          <h1 id="datenschutz-title">Datenschutz</h1>
        </div>
        <p className="iv-note">
          Status: to be completed. This page does not yet contain a published
          privacy notice. The required data-processing information will be added
          before this page is treated as complete. No processing purposes,
          recipients, retention periods or contact details are asserted here.
        </p>
        <Link href="/" className="iv-inline-link">
          Return to THE FOURTH →
        </Link>
      </section>
    </div>
  );
}