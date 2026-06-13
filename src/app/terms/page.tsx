'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, FileText } from 'lucide-react';
import RalixLogo from '@/components/ui/logo';

export default function TermsOfServicePage() {
  return (
    <main className="relative min-h-screen bg-neutral-950 bg-cyber-grid text-white flex flex-col items-center justify-start p-6 md:p-12 overflow-y-auto">
      {/* Background Ambient Glows */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Content Card */}
      <div className="w-full max-w-3xl z-10">
        {/* Back Link */}
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-xs text-neutral-400 hover:text-cyan-400 transition-colors duration-300 mb-8 focus:outline-none"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="glass-panel rounded-2xl border border-white/10 p-8 md:p-10 shadow-glass relative overflow-hidden"
        >
          {/* Top colored aesthetic bar */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-blue-500 to-cyan-500 shadow-[0_1px_10px_rgba(34,211,238,0.5)]" />
          
          <div className="flex items-center gap-3.5 mb-6 pb-6 border-b border-white/5">
            <div className="w-10 h-10 rounded-xl bg-cyan-950/40 border border-cyan-500/20 flex items-center justify-center">
              <FileText className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white">
                Terms of Service
              </h1>
              <p className="text-[10px] text-neutral-500 uppercase tracking-widest font-mono mt-0.5">
                Last Updated: June 13, 2026
              </p>
            </div>
          </div>

          <div className="space-y-6 text-sm text-neutral-300 leading-relaxed font-sans">
            <section>
              <h2 className="text-base font-bold text-white mb-2">1. Agreement to Terms</h2>
              <p>
                By accessing or using Ralix (&quot;the Service&quot;, &quot;we&quot;, &quot;us&quot;, &quot;our&quot;), you agree to be bound by these Terms of Service. If you do not agree to all of these terms, do not access or use our Service.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-white mb-2">2. Subscription Tiers & License Keys</h2>
              <p>
                Ralix operates on a paid subscription model (Weekly, Monthly, and Yearly sprint passes) distributed via License Keys.
              </p>
              <ul className="list-disc pl-5 mt-2 space-y-1 text-neutral-400">
                <li>License keys are purchased through our authorized merchant processing partner, SellAuth.</li>
                <li>Each license key is intended for individual use and is bound to a single registered email address upon activation.</li>
                <li>You may not share, sell, distribute, or transfer your license key to any other individual or account.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-base font-bold text-white mb-2">3. User Authentication & Sessions</h2>
              <p>
                To secure access and prevent account sharing, we store active session tokens in our database. Your session is authenticated via temporary cookie tokens. We capture your client IP address upon login strictly for security, device counting, and preventing key exploitation.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-white mb-2">4. Acceptable Use Policy</h2>
              <p>
                You agree not to exploit, modify, scrape, or reverse engineer any part of the Ralix Service, including the client application, API routers, database schema, or authentication mechanisms. Any automated scraping or bypass of licensing checks will result in immediate termination of your active session and permanent banning of your license keys and email address.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-white mb-2">5. Disclaimer of Warranties</h2>
              <p>
                Ralix is provided &quot;as is&quot; and &quot;as available&quot; without warranty of any kind, either express or implied, including but not limited to the implied warranties of merchantability, fitness for a particular purpose, or non-infringement. We do not guarantee that the Service will be uninterrupted, secure, or free from error.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-white mb-2">6. Limitation of Liability</h2>
              <p>
                In no event shall Ralix or its creators be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your access to or use of the Service.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-white mb-2">7. Changes to Terms</h2>
              <p>
                We reserve the right, at our sole discretion, to modify or replace these Terms of Service at any time. Your continued use of the Service after any changes constitutes acceptance of the new Terms.
              </p>
            </section>
          </div>
        </motion.div>

        {/* Footer */}
        <div className="mt-8 flex justify-between items-center text-xs text-neutral-600">
          <RalixLogo size="sm" />
          <span>© {new Date().getFullYear()} Ralix. All rights reserved.</span>
        </div>
      </div>
    </main>
  );
}
