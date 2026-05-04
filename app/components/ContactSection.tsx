"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

interface Props {
    settings: Record<string, string>;
}

export default function ContactSection({ settings }: Props) {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    const phone = settings.store_phone || '+91 98765 43210';
    const whatsapp = settings.store_whatsapp || '919876543210';
    const address = settings.store_address || 'Main Market, Kathua, J&K';
    const email = settings.store_email || 'hello@kathuafresh.com';
    const mapsUrl = settings.google_maps_url || 'https://maps.google.com';

    const contactCards = [
        { icon: '📞', title: 'Call Us', info: phone, action: `tel:${phone.replace(/\s/g, '')}`, cta: 'Call Now', color: 'from-blue-50 to-blue-100', border: 'border-blue-200' },
        { icon: '💬', title: 'WhatsApp', info: phone, action: `https://wa.me/${whatsapp}`, cta: 'Chat Now', color: 'from-green-50 to-green-100', border: 'border-green-200' },
        { icon: '📍', title: 'Visit Us', info: address, action: mapsUrl || 'https://maps.google.com', cta: 'Get Directions', color: 'from-orange-50 to-orange-100', border: 'border-orange-200' },
        { icon: '📧', title: 'Email Us', info: email, action: `mailto:${email}`, cta: 'Send Email', color: 'from-purple-50 to-purple-100', border: 'border-purple-200' },
    ];

    return (
        <section
            id="contact"
            className="section-padding bg-gradient-to-b from-white to-gray-50"
            ref={ref}
        >
            <div className="container-custom">
                <div className="grid md:grid-cols-2 gap-10 lg:gap-16 items-stretch">
                    {/* Left: Info and Cards */}
                    <div className="flex flex-col justify-center">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={isInView ? { opacity: 1, y: 0 } : {}}
                            transition={{ duration: 0.6 }}
                            className="mb-10 text-center md:text-left"
                        >
                            <h2 className="section-title md:text-left">
                                Get in{" "}
                                <span className="text-gradient-green">Touch</span>
                            </h2>
                            <p className="section-subtitle md:mx-0 md:text-left">
                                Have questions? We&apos;d love to hear from you. Reach out anytime!
                            </p>
                        </motion.div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
                            {contactCards.map((card, i) => (
                                <motion.a
                                    key={i}
                                    href={card.action}
                                    target={card.action.startsWith("http") ? "_blank" : "_self"}
                                    rel="noopener noreferrer"
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                                    transition={{ duration: 0.5, delay: i * 0.1 }}
                                    className={`bg-gradient-to-br ${card.color} rounded-2xl p-5 text-center card-hover border ${card.border} no-underline flex flex-col items-center justify-center`}
                                >
                                    <span className="text-3xl mb-3 block">{card.icon}</span>
                                    <h3 className="text-sm font-bold text-[var(--brand-dark)] mb-1">
                                        {card.title}
                                    </h3>
                                    <p className="text-xs text-[var(--brand-gray)] mb-3">
                                        {card.info}
                                    </p>
                                    <span className="text-xs font-semibold text-[var(--brand-primary)] mt-auto">
                                        {card.cta} →
                                    </span>
                                </motion.a>
                            ))}
                        </div>
                    </div>

                    {/* Right: Map */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={isInView ? { opacity: 1, y: 0 } : {}}
                        transition={{ duration: 0.6, delay: 0.4 }}
                        className="rounded-2xl overflow-hidden border border-gray-200 h-full min-h-[400px] w-full"
                        style={{ boxShadow: "var(--shadow-card)" }}
                    >
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d53717.2!2d75.49!3d32.37!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x391c53a8bcd37e97%3A0xf5f6ca6e2a47e77!2sKathua%2C%20Jammu%20and%20Kashmir!5e0!3m2!1sen!2sin!4v1710537600000"
                            width="100%"
                            height="100%"
                            style={{ border: 0, minHeight: "400px" }}
                            allowFullScreen
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            title="Kathua Fresh location"
                        />
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
