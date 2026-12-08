import Link from "next/link";
import { PageContainer } from "@/components/PageContainer";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata("/accessibility", {
  title: "Accessibility",
  description:
    "What DebugPad does for accessibility, exactly what has been tested and how, what has not been tested yet, and how to report a problem.",
});

const H2_CLASS = "pt-4 text-lg font-semibold text-ink";
const LINK_CLASS = "text-link underline hover:text-link-hover";

export default function AccessibilityPage() {
  return (
    <PageContainer>
      <h1 className="text-2xl font-bold text-ink">Accessibility</h1>
      <div className="mt-6 max-w-3xl space-y-4 text-muted">
        <p>
          DebugPad aims to meet the Web Content Accessibility Guidelines
          (WCAG) 2.2 at level AA. This page says what has been checked, how,
          and what has not been checked yet. It is a self-assessment, not an
          independent audit, and it does not claim full conformance.
        </p>
        <p>Last updated: 8 December 2026.</p>

        <h2 className={H2_CLASS}>What is checked automatically</h2>
        <p>
          These checks run in a real browser (Chromium) for every proposed
          change, and again on the exact build that is about to be
          published. If one fails there, that build is not published and the
          previous version stays online. Unless a narrower scope is named, a
          check covers every page: the home page, the tools list, every
          tool, every guide and every text page.
        </p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            An automated scan with axe-core for WCAG 2.2 A and AA rules, in
            the light and the dark theme. Tools are scanned with sample data
            loaded, so result areas are included.
          </li>
          <li>
            No horizontal scrolling at a width of 320 CSS pixels (WCAG 1.4.10
            Reflow).
          </li>
          <li>
            A skip link is the first keyboard stop and moves focus to the main
            content.
          </li>
          <li>
            Every link, button and field shows a focus outline, also in the
            browser&apos;s forced-colours emulation.
          </li>
          <li>
            On every page with a switch between options (the tools and the
            tools list), the selected option stays distinguishable in
            forced-colours emulation.
          </li>
          <li>
            On every tool, each button has its own accessible name, for
            example &ldquo;Copy output&rdquo; and &ldquo;Copy input&rdquo;.
          </li>
          <li>
            On the JSON Formatter, validation messages appear in a status
            region that exists before the message does, are linked to the
            field they describe, and do not interrupt typing. The other tools
            use the same components but are not each tested for this.
          </li>
          <li>
            The colour pairs used for text and for the edges of controls are
            computed and compared with the required contrast ratios (4.5:1
            and 3:1).
          </li>
        </ul>

        <h2 className={H2_CLASS}>How the tools are built</h2>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            Inputs are native text fields. There is no custom code editor, so
            the Tab key always moves on and nothing traps the keyboard.
          </li>
          <li>
            Colour is never the only signal. Errors and states are stated in
            words; syntax colours in JSON output are decoration.
          </li>
          <li>
            Keyboard shortcuts use a modifier key and are listed under
            &ldquo;Keyboard&rdquo; on the tools that have them. There are no
            single-key shortcuts.
          </li>
          <li>
            Countdowns (TOTP codes, JWT expiry) are shown as text and are not
            read out every second. A new TOTP code and the moment a token
            expires are announced.
          </li>
          <li>
            The only motion is a short colour transition on hover.
          </li>
        </ul>

        <h2 className={H2_CLASS}>Not tested yet</h2>
        <p>
          Automated checks find only part of what can go wrong. The following
          have not been done, so problems in these areas may exist:
        </p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            Testing with screen readers (VoiceOver, NVDA, JAWS, TalkBack).
            Announcements are built to the specification but have not been
            listened to in each of them.
          </li>
          <li>
            A manual pass at 200% and 400% zoom, and with enlarged text
            spacing.
          </li>
          <li>
            Windows High Contrast on a real Windows system; only Chromium&apos;s
            emulation is tested.
          </li>
          <li>Voice control and switch access.</li>
          <li>Browsers other than Chromium in the automated run.</li>
          <li>Testing by people who rely on assistive technology.</li>
        </ul>

        <h2 className={H2_CLASS}>Known limitations</h2>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            JSON output above 200,000 characters is shown without syntax
            colours.
          </li>
          <li>
            The QR code in the TOTP tool has a text alternative naming its
            purpose; the same information is available as the otpauth URI
            next to it.
          </li>
        </ul>

        <h2 className={H2_CLASS}>Report a problem</h2>
        <p>
          If something does not work for you, please say so on the{" "}
          <Link href="/contact" className={LINK_CLASS}>
            contact page
          </Link>
          . It helps to name the page, your browser and any assistive
          technology you use.
        </p>
      </div>
    </PageContainer>
  );
}
