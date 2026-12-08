import type { ReactNode } from "react";
import { PageContainer } from "@/components/PageContainer";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata("/privacy", {
  title: "Privacy Policy",
  description:
    "How DebugPad handles personal data: hosting on Cloudflare, cookieless analytics with Umami, and tools that process your input in the browser.",
});

const LINK_CLASS =
  "text-blue-600 underline hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300";
const H2_CLASS = "pt-4 text-lg font-semibold text-gray-900 dark:text-gray-100";
const LIST_CLASS = "list-disc space-y-2 pl-6";

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
      {children}
    </a>
  );
}

function Term({ children }: { children: ReactNode }) {
  return <strong className="text-gray-900 dark:text-gray-100">{children}</strong>;
}

export default function PrivacyPage() {
  return (
    <PageContainer>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Privacy Policy</h1>
      <div className="mt-6 max-w-none space-y-4 text-gray-600 dark:text-gray-400">
        <p>Last updated: 8 December 2026</p>

        <h2 className={H2_CLASS}>In short</h2>
        <ul className={LIST_CLASS}>
          <li>
            All tools run in your browser. Content you paste (JSON, XML, tokens
            and other data) is processed locally and is not sent to us.
          </li>
          <li>The site sets no cookies and shows no advertising.</li>
          <li>
            The site is hosted on Cloudflare. Cloudflare processes technical
            connection data such as your IP address to deliver the pages.
          </li>
          <li>
            We count page views and tool usage with Umami, without cookies. The
            statistics are stored in the EU.
          </li>
        </ul>

        <h2 className={H2_CLASS}>Preamble</h2>
        <p>
          With this privacy policy we inform you which personal data (in short
          “data”) we process, for which purposes and to what extent. The policy
          applies to all processing of data that we carry out, in particular on
          this website (the “online offering”). The terms used are not
          gender-specific.
        </p>

        <h2 className={H2_CLASS}>Controller</h2>
        <p>
          Sebastian Vonhoff
          <br />
          Neustraße 65
          <br />
          50171 Kerpen, Germany
        </p>
        <p>
          Email:{" "}
          <a href="mailto:sebastian.vonhoff@outlook.com" className={LINK_CLASS}>
            sebastian.vonhoff@outlook.com
          </a>
        </p>

        <h2 className={H2_CLASS}>Overview of processing</h2>
        <p>
          The following overview summarises the types of data processed, the
          purposes of processing and the data subjects concerned.
        </p>
        <p>
          <Term>Types of data processed</Term>
        </p>
        <ul className={LIST_CLASS}>
          <li>Usage data.</li>
          <li>Meta, communication and procedural data.</li>
          <li>Log data.</li>
          <li>Contact and content data, only if you write to us.</li>
        </ul>
        <p>
          <Term>Categories of data subjects</Term>
        </p>
        <ul className={LIST_CLASS}>
          <li>Users (website visitors).</li>
          <li>Communication partners (people who contact us).</li>
        </ul>
        <p>
          <Term>Purposes of processing</Term>
        </p>
        <ul className={LIST_CLASS}>
          <li>Provision of our online offering and user-friendliness.</li>
          <li>Information technology infrastructure.</li>
          <li>Security measures.</li>
          <li>Reach measurement.</li>
          <li>Answering enquiries.</li>
        </ul>

        <h2 className={H2_CLASS}>Relevant legal bases</h2>
        <p>
          <Term>Legal bases under the GDPR:</Term> Below is the legal basis of
          the GDPR on which we process personal data. In addition to the GDPR,
          national data protection rules of your or our country of residence
          may apply.
        </p>
        <ul className={LIST_CLASS}>
          <li>
            <Term>Legitimate interests (Art. 6 (1) (f) GDPR)</Term> – processing
            is necessary for the purposes of the legitimate interests of the
            controller or a third party, provided these are not overridden by
            the interests or fundamental rights and freedoms of the data
            subject which require protection of personal data.
          </li>
        </ul>
        <p>
          <Term>National data protection rules in Germany:</Term> In addition
          to the GDPR, national data protection rules apply in Germany, in
          particular the Federal Data Protection Act (Bundesdatenschutzgesetz,
          BDSG). The BDSG contains special rules on the right of access, the
          right to erasure, the right to object, the processing of special
          categories of personal data, processing for other purposes, and
          transmission and automated individual decision-making including
          profiling. State data protection laws of the individual federal
          states may also apply.
        </p>

        <h2 className={H2_CLASS}>Security measures</h2>
        <p>
          In accordance with legal requirements, and taking into account the
          state of the art, the costs of implementation, the nature, scope,
          context and purposes of processing, and the varying likelihood and
          severity of risks to the rights and freedoms of natural persons, we
          take suitable technical and organisational measures to ensure a level
          of protection appropriate to the risk.
        </p>
        <p>
          <Term>TLS encryption (HTTPS):</Term> To protect data transmitted via
          this website from unauthorised access, connections are encrypted with
          TLS. You can recognise this by “https” in the address bar of your
          browser.
        </p>

        <h2 className={H2_CLASS}>Transmission of personal data</h2>
        <p>
          In the course of our processing, data may be transmitted to or
          disclosed to other bodies, companies, legally independent
          organisational units or persons. Recipients may include service
          providers entrusted with IT tasks or providers of services that are
          integrated into a website. In such cases we observe the legal
          requirements.
        </p>

        <h2 className={H2_CLASS}>International data transfers</h2>
        <p>
          If we transfer data to a third country (outside the European Union or
          the European Economic Area), or if this happens when using
          third-party services, this is done in accordance with the legal
          requirements. Such a transfer is recognisable by the postal address
          of the respective provider or by an explicit note in this policy.
        </p>
        <p>Depending on the recipient and country, a transfer is based on:</p>
        <ul className={LIST_CLASS}>
          <li>
            an adequacy decision of the EU Commission for the country
            concerned; for transfers to the USA in particular the EU-US Data
            Privacy Framework (DPF), recognised by adequacy decision of 10 July
            2023, which requires certification of the recipient,
          </li>
          <li>
            appropriate safeguards within the meaning of Art. 46 GDPR, in
            particular the standard contractual clauses of the EU Commission,
          </li>
          <li>an exception under Art. 49 GDPR.</li>
        </ul>
        <p>
          A list of companies certified under the DPF is available from the US
          Department of Commerce at{" "}
          <ExternalLink href="https://www.dataprivacyframework.gov/">
            dataprivacyframework.gov
          </ExternalLink>
          . Information on third-country transfers and adequacy decisions is
          available from the{" "}
          <ExternalLink href="https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection_en">
            EU Commission
          </ExternalLink>
          .
        </p>

        <h2 className={H2_CLASS}>Data storage and deletion</h2>
        <p>
          We delete personal data that we process in accordance with the legal
          provisions as soon as there is no further legal basis for processing,
          for example when the original purpose no longer applies or the data
          is no longer needed. Exceptions exist where legal obligations or
          special interests require longer retention or archiving, for example
          to assert, exercise or defend legal claims.
        </p>
        <p>
          Additional information on retention and deletion for specific
          processing operations is given in the sections below.
        </p>

        <h2 className={H2_CLASS}>Rights of data subjects</h2>
        <p>
          As a data subject you have various rights under the GDPR, arising in
          particular from Art. 15 to 21 GDPR:
        </p>
        <ul className={LIST_CLASS}>
          <li>
            <Term>
              Right to object: You have the right to object at any time, on
              grounds relating to your particular situation, to processing of
              personal data concerning you which is based on Art. 6 (1) (e) or
              (f) GDPR; this also applies to profiling based on these
              provisions. If personal data concerning you is processed for
              direct marketing, you have the right to object at any time to
              such processing; this also applies to profiling to the extent
              that it is related to such direct marketing.
            </Term>
          </li>
          <li>
            <Term>Right to withdraw consent:</Term> You have the right to
            withdraw any consent given at any time.
          </li>
          <li>
            <Term>Right of access:</Term> You have the right to request
            confirmation as to whether data concerning you is being processed,
            and to information about this data, further information and a copy
            of the data in accordance with the legal requirements.
          </li>
          <li>
            <Term>Right to rectification:</Term> You have the right to request
            completion of data concerning you or correction of inaccurate data
            concerning you.
          </li>
          <li>
            <Term>Right to erasure and restriction of processing:</Term> You
            have the right to demand that data concerning you be erased without
            delay, or alternatively to demand restriction of the processing of
            the data, in accordance with the legal requirements.
          </li>
          <li>
            <Term>Right to data portability:</Term> You have the right to
            receive data concerning you that you have provided to us in a
            structured, commonly used and machine-readable format, or to
            request its transmission to another controller.
          </li>
          <li>
            <Term>Complaint to a supervisory authority:</Term> Without
            prejudice to any other administrative or judicial remedy, you have
            the right to lodge a complaint with a data protection supervisory
            authority, in particular in the Member State of your habitual
            residence, your place of work or the place of the alleged
            infringement, if you consider that the processing of your personal
            data infringes the GDPR.
          </li>
        </ul>

        <h2 className={H2_CLASS}>Provision of the online offering and web hosting</h2>
        <p>
          We process user data in order to make this website available. For
          this purpose the IP address of the user is processed, which is
          necessary to transmit the content and functions of the website to the
          browser or device of the user.
        </p>
        <ul className={LIST_CLASS}>
          <li>
            <Term>Types of data processed:</Term> Usage data (for example pages
            viewed, device types and operating systems used); meta,
            communication and procedural data (for example IP addresses, times,
            identification numbers); log data (for example log files on the
            retrieval of data or access times).
          </li>
          <li>
            <Term>Data subjects:</Term> Users (website visitors).
          </li>
          <li>
            <Term>Purposes and legitimate interests:</Term> Provision of our
            online offering and user-friendliness; information technology
            infrastructure; security measures.
          </li>
          <li>
            <Term>Legal basis:</Term> Legitimate interests (Art. 6 (1) (f)
            GDPR).
          </li>
        </ul>
        <p>
          <Term>Further information on processing operations and services:</Term>
        </p>
        <ul className={LIST_CLASS}>
          <li>
            <Term>Hosting on rented infrastructure:</Term> To provide this
            website we use storage space, computing capacity and software that
            we obtain from a hosting provider.
          </li>
          <li>
            <Term>Access data and log files:</Term> Access to this website is
            logged by the hosting provider in server log files. These can
            include the address and name of the pages and files retrieved, date
            and time of retrieval, volume of data transferred, notification of
            successful retrieval, browser type and version, the operating
            system of the user, the referrer URL (the page visited before) and,
            as a rule, IP addresses and the requesting provider. Log files are
            used for security purposes, for example to prevent overload of the
            servers (in particular during abusive attacks, known as DDoS
            attacks), and to ensure the stability of the servers. We do not
            operate these servers ourselves; how long log data is kept is
            determined by the hosting provider named below.
          </li>
          <li>
            <Term>Content delivery network:</Term> We use a content delivery
            network (CDN). A CDN is a service that delivers the content of a
            website faster and more securely with the help of regionally
            distributed servers connected via the internet.
          </li>
          <li>
            <Term>Cloudflare Pages:</Term> Hosting and content delivery network
            for this website. Provider: Cloudflare, Inc., 101 Townsend St, San
            Francisco, CA 94107, USA. Cloudflare may process the data described
            above in countries outside the EU, including the USA.{" "}
            <ExternalLink href="https://www.cloudflare.com/privacypolicy/">
              Cloudflare privacy policy
            </ExternalLink>
            ;{" "}
            <ExternalLink href="https://www.cloudflare.com/cloudflare-customer-dpa/">
              Cloudflare data processing addendum
            </ExternalLink>
            .
          </li>
          <li>
            <Term>Storage on your device:</Term> This website sets no cookies.
            If you switch between light and dark mode, your choice is saved in
            the local storage of your browser so that it is kept on your next
            visit. This value stays on your device, is not transmitted to us,
            and can be removed by clearing the site data in your browser.
          </li>
        </ul>

        <h2 className={H2_CLASS}>Web analytics</h2>
        <p>
          Web analytics (also called reach measurement) is used to evaluate the
          flow of visitors to this website. With it we can see, for example,
          which pages and tools are used most often and which areas need
          improvement.
        </p>
        <p>
          No clear data of users (such as email addresses or names) is stored
          for this purpose. We do not know the identity of the users. No
          cookies are set for analytics, and visitors are not tracked across
          other websites.
        </p>
        <ul className={LIST_CLASS}>
          <li>
            <Term>Types of data processed:</Term> Usage data (for example pages
            viewed, tool events such as “JSON formatted” or “copy clicked”,
            referrer, device type, browser and operating system, approximate
            country); meta, communication and procedural data (for example IP
            addresses, which are needed technically to receive the request).
          </li>
          <li>
            <Term>Not included:</Term> Content you paste into or generate with
            the tools is never part of an analytics event.
          </li>
          <li>
            <Term>Data subjects:</Term> Users (website visitors).
          </li>
          <li>
            <Term>Purposes and legitimate interests:</Term> Reach measurement
            (access statistics) and improvement of the website.
          </li>
          <li>
            <Term>Legal basis:</Term> Legitimate interests (Art. 6 (1) (f)
            GDPR).
          </li>
          <li>
            <Term>Umami Cloud:</Term> Analytics service. Provider: Umami
            Software, Inc., San Francisco, CA, USA. The analytics script is
            loaded from cloud.umami.is. The statistics for this website are
            stored in the EU region (Frankfurt, Germany) and kept for six
            months.{" "}
            <ExternalLink href="https://umami.is/privacy">Umami privacy policy</ExternalLink>.
          </li>
          <li>
            <Term>Opting out:</Term> You can prevent the analytics script from
            loading with the tracking protection of your browser or a content
            blocker. The tools keep working without it.
          </li>
        </ul>

        <h2 className={H2_CLASS}>Contacting us</h2>
        <p>
          If you contact us by email, we process your email address and the
          content of your message in order to answer your enquiry (legitimate
          interests, Art. 6 (1) (f) GDPR). We delete enquiries once they are
          dealt with and no legal reason for keeping them remains. Feedback
          submitted through GitHub is processed by GitHub under its own privacy
          policy.
        </p>

        <h2 className={H2_CLASS}>Changes and updates</h2>
        <p>
          Please check the content of this privacy policy regularly. We adapt
          it as soon as changes to our data processing make this necessary.
          Addresses and contact details of companies and organisations given
          here can change over time; please verify them before making contact.
        </p>

        <h2 className={H2_CLASS}>Definitions</h2>
        <ul className={LIST_CLASS}>
          <li>
            <Term>Personal data:</Term> any information relating to an
            identified or identifiable natural person (“data subject”). A
            natural person is identifiable if they can be identified directly
            or indirectly, in particular by reference to an identifier such as
            a name, an identification number, location data or an online
            identifier.
          </li>
          <li>
            <Term>Controller:</Term> the natural or legal person, public
            authority, agency or other body which, alone or jointly with
            others, determines the purposes and means of the processing of
            personal data.
          </li>
          <li>
            <Term>Processing:</Term> any operation or set of operations
            performed on personal data, whether or not by automated means. The
            term is broad and covers practically every handling of data, such
            as collecting, evaluating, storing, transmitting or erasing.
          </li>
          <li>
            <Term>Usage data:</Term> information on how users interact with a
            digital offering, for example which pages and functions they use,
            when, and with which device.
          </li>
          <li>
            <Term>Meta, communication and procedural data:</Term> information
            about how data is processed, transmitted and managed, for example
            IP addresses, timestamps and transmission paths.
          </li>
          <li>
            <Term>Log data:</Term> information about events or activities
            logged in a system or network, typically timestamps, IP addresses,
            actions and error messages.
          </li>
          <li>
            <Term>Reach measurement:</Term> also called web analytics; the
            evaluation of visitor flows of an online offering, for example at
            what time users visit a website and which content they are
            interested in.
          </li>
        </ul>

        <p className="pt-4 text-sm">
          Based on a text created with the free generator below; translated
          into English and adapted to this website by the site operator. The
          translation and adaptations were not reviewed by the generator&apos;s
          author.
        </p>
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
    </PageContainer>
  );
}
