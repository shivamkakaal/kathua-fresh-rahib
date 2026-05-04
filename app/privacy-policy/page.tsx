import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Kathua Fresh",
  description: "Read how Kathua Fresh collects, uses, and protects your personal information.",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="pt-24 pb-20">
      <div className="container-custom max-w-3xl mx-auto">
        <div className="mb-10">
          <h1 className="text-4xl font-extrabold text-[var(--brand-dark)] mb-3">Privacy Policy</h1>
          <p className="text-sm text-[var(--brand-gray)]">Last updated: March 2026</p>
        </div>

        <div className="prose prose-gray max-w-none space-y-8">
          <section>
            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-3">1. Introduction</h2>
            <p className="text-[var(--brand-gray)] leading-relaxed">
              Welcome to Kathua Fresh. We are committed to protecting your personal information and your right to privacy. This Privacy Policy explains how we collect, use, and safeguard your information when you use our platform at kathuafresh.com.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-3">2. Information We Collect</h2>
            <ul className="list-disc list-inside text-[var(--brand-gray)] space-y-2">
              <li><strong>Phone Number:</strong> Used as your unique login identifier. Required for placing orders.</li>
              <li><strong>Name & Email:</strong> Optional profile information you may provide for personalization.</li>
              <li><strong>Delivery Address:</strong> Required to fulfill delivery orders.</li>
              <li><strong>Order History:</strong> Records of your past orders for service improvement and re-ordering.</li>
              <li><strong>Device & Usage Data:</strong> Browser type, pages visited, and session duration for analytics.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-3">3. How We Use Your Information</h2>
            <ul className="list-disc list-inside text-[var(--brand-gray)] space-y-2">
              <li>To process and fulfill your orders</li>
              <li>To communicate order status updates via WhatsApp or SMS</li>
              <li>To improve our menu, services, and user experience</li>
              <li>To send promotional offers (only if you opt-in)</li>
              <li>To prevent fraud and ensure platform security</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-3">4. Data Sharing</h2>
            <p className="text-[var(--brand-gray)] leading-relaxed">
              We do not sell or rent your personal information to third parties. We may share data with trusted service providers (delivery partners, payment processors) solely to fulfil your orders. These partners are contractually bound to handle your data securely.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-3">5. Data Security</h2>
            <p className="text-[var(--brand-gray)] leading-relaxed">
              Your data is stored securely using Supabase infrastructure with row-level security policies. All connections are encrypted via HTTPS. We regularly review our security practices to safeguard your information.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-3">6. Your Rights</h2>
            <ul className="list-disc list-inside text-[var(--brand-gray)] space-y-2">
              <li>Request access to the personal data we hold about you</li>
              <li>Request correction of inaccurate data</li>
              <li>Request deletion of your account and associated personal data</li>
              <li>Opt out of promotional communications at any time</li>
            </ul>
            <p className="text-[var(--brand-gray)] mt-3">To exercise these rights, contact us at: <a href="mailto:hello@kathuafresh.com" className="text-green-600 hover:underline">hello@kathuafresh.com</a></p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-3">7. Cookies</h2>
            <p className="text-[var(--brand-gray)] leading-relaxed">
              We use essential cookies to maintain your login session and cart state. We do not use tracking or advertising cookies. You may disable cookies in your browser settings, which may affect certain functionalities.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-3">8. Changes to This Policy</h2>
            <p className="text-[var(--brand-gray)] leading-relaxed">
              We may update this Privacy Policy from time to time. We will notify you of significant changes via your registered contact method. Continued use of our platform after changes constitutes acceptance of the updated policy.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-3">9. Contact</h2>
            <p className="text-[var(--brand-gray)]">
              For privacy-related queries, please reach us at:<br />
              Email: <a href="mailto:hello@kathuafresh.com" className="text-green-600 hover:underline">hello@kathuafresh.com</a><br />
              Address: Kathua, Jammu & Kashmir, India
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
