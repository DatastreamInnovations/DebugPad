import { PageContainer } from "@/components/PageContainer";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata("/impressum", {
  title: "Legal Notice (Impressum)",
  description: "Legal notice (Impressum) for DebugPad.",
  // Reachable from every page via the footer, but kept out of search results.
  robots: { index: false, follow: true },
});

const LINK_CLASS =
  "text-blue-600 underline hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300";
const HEADING_CLASS = "text-lg font-semibold text-gray-900 dark:text-gray-100";

export default function ImpressumPage() {
  return (
    <PageContainer>
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Legal Notice (<span lang="de">Impressum</span>)
        </h1>
        <div className="mt-6 max-w-none space-y-4 text-gray-600 dark:text-gray-400">
          <h2 className={HEADING_CLASS}>Service provider (<span lang="de">Diensteanbieter</span>)</h2>
          <p>
            Sebastian Vonhoff
            <br />
            Neustraße 65
            <br />
            50171 Kerpen, Germany
          </p>

          <h2 className={HEADING_CLASS}>Contact (<span lang="de">Kontakt</span>)</h2>
          <p>
            Email:{" "}
            <a href="mailto:sebastian.vonhoff@outlook.com" className={LINK_CLASS}>
              sebastian.vonhoff@outlook.com
            </a>
          </p>

          <h2 className={HEADING_CLASS}>Editorial content (<span lang="de">journalistisch-redaktionelle Angebote</span>)</h2>
          <p>
            Responsible for content (<span lang="de">inhaltlich verantwortlich</span>): Sebastian
            Vonhoff (address as above)
          </p>

          {/* Credit line required by the free generator; kept in its original German. */}
          <p className="text-sm" lang="de">
            <a
              href="https://datenschutz-generator.de/"
              title="Rechtstext von Dr. Schwenke - für weitere Informationen bitte anklicken."
              target="_blank"
              rel="noopener noreferrer nofollow"
              className={LINK_CLASS}
            >
              Erstellt mit kostenlosem Datenschutz-Generator.de von Dr. Thomas Schwenke
            </a>
          </p>
        </div>
      </div>
    </PageContainer>
  );
}
