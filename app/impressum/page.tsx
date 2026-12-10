import Link from "next/link";

export const metadata = {
  title: "Impressum",
  description: "Impressum pending publication.",
  robots: { index: false, follow: false },
};

export default function ImpressumPage() {
  return (
    <div className="iv-page">
      <section className="iv-panel" aria-labelledby="impressum-title">
        <div className="iv-section-head">
          <span className="iv-kicker">LEGAL</span>
          <h1 id="impressum-title">Impressum</h1>
        </div>
        <p className="iv-note">
          Status: to be completed. This page does not yet contain a published
          Impressum. The required provider and contact information will be added
          before this page is treated as a complete legal notice. No provider
          name, address, register entry, VAT identifier or contact details are
          asserted here.
        </p>
        <Link href="/" className="iv-inline-link">
          Return to THE FOURTH →
        </Link>
      </section>
    </div>
  );
}