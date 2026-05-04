import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | Kathua Fresh",
  description: "Read the terms and conditions governing your use of Kathua Fresh's platform and services.",
};

export default function TermsPage() {
  return (
    <main className="pt-24 pb-20">
      <div className="container-custom max-w-3xl mx-auto">
        <div className="mb-10">
          <h1 className="text-4xl font-extrabold text-[var(--brand-dark)] mb-3">Terms of Service</h1>
          <p className="text-sm text-[var(--brand-gray)]">Last updated: March 2026</p>
        </div>

        <div className="prose prose-gray max-w-none space-y-8">
          <section>
            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-3">1. Acceptance of Terms</h2>
            <p className="text-[var(--brand-gray)] leading-relaxed">
              By accessing and using the Kathua Fresh platform (kathuafresh.com), you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, please discontinue use of our services immediately.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-3">2. Use of Services</h2>
            <p className="text-[var(--brand-gray)] leading-relaxed mb-3">You agree to use Kathua Fresh for lawful purposes only. You must not:</p>
            <ul className="list-disc list-inside text-[var(--brand-gray)] space-y-2">
              <li>Provide false or misleading information during registration or checkout</li>
              <li>Attempt to gain unauthorized access to our systems or databases</li>
              <li>Use automated tools to scrape or abuse our platform</li>
              <li>Place fraudulent or spam orders</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-3">3. Orders & Payments</h2>
            <ul className="list-disc list-inside text-[var(--brand-gray)] space-y-2">
              <li>All prices are listed in Indian Rupees (INR) and include applicable taxes.</li>
              <li>Orders are confirmed once payment is verified (for online payments) or accepted by our team (for COD).</li>
              <li>We reserve the right to cancel orders if the product is unavailable or if fraud is suspected.</li>
              <li>For COD orders, payment must be made in full at the time of delivery.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-3">4. Returns & Refunds</h2>
            <ul className="list-disc list-inside text-[var(--brand-gray)] space-y-2">
              <li>Due to the perishable nature of our products, returns are accepted only within 2 hours of delivery.</li>
              <li>Eligible returns: items that are incorrect, damaged, or significantly different from what was ordered.</li>
              <li>Refunds for online payments will be processed within 5–7 business days to the original payment method.</li>
              <li>To initiate a return, contact us immediately via WhatsApp with a photo of the issue.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-3">5. Delivery</h2>
            <ul className="list-disc list-inside text-[var(--brand-gray)] space-y-2">
              <li>Delivery is available within our serviceable zones in Kathua.</li>
              <li>Estimated delivery times are indicative and may vary due to demand or traffic conditions.</li>
              <li>Kathua Fresh is not liable for delays caused by external factors beyond our control.</li>
              <li>You must ensure someone is available at the delivery address to receive the order.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-3">6. Intellectual Property</h2>
            <p className="text-[var(--brand-gray)] leading-relaxed">
              All content on this platform — including the logo, product photos, text, and UI design — is the intellectual property of Kathua Fresh. You may not copy, reproduce, or distribute any content without prior written permission.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-3">7. Limitation of Liability</h2>
            <p className="text-[var(--brand-gray)] leading-relaxed">
              Kathua Fresh is not liable for any indirect, incidental, or consequential damages arising from the use of our platform or services. Our total liability, in any case, shall not exceed the order amount paid by the customer.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-3">8. Account Termination</h2>
            <p className="text-[var(--brand-gray)] leading-relaxed">
              We reserve the right to suspend or terminate your account if you violate these terms, engage in fraudulent activity, or misuse our platform. You may also request account deletion by contacting our support team.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-3">9. Governing Law</h2>
            <p className="text-[var(--brand-gray)] leading-relaxed">
              These Terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of courts in Kathua, Jammu & Kashmir.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-3">10. Contact</h2>
            <p className="text-[var(--brand-gray)]">
              For any questions regarding these Terms of Service, please contact:<br />
              Email: <a href="mailto:hello@kathuafresh.com" className="text-green-600 hover:underline">hello@kathuafresh.com</a><br />
              Address: Kathua, Jammu & Kashmir, India
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
