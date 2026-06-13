'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, Shield } from 'lucide-react';
import RalixLogo from '@/components/ui/logo';

export default function PrivacyPolicyPage() {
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
              <Shield className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white">
                Privacy Policy
              </h1>
              <p className="text-[10px] text-neutral-500 uppercase tracking-widest font-mono mt-0.5">
                Last Updated: June 13, 2026
              </p>
            </div>
          </div>

          <div className="space-y-6 text-sm text-neutral-300 leading-relaxed font-sans">
            <section>
              <h2 className="text-base font-bold text-white mb-2">1. Information We Collect</h2>
              <p>
                We value your privacy and keep data collection minimal. We collect the following information:
              </p>
              <ul className="list-disc pl-5 mt-2 space-y-1 text-neutral-400">
                <li><strong className="text-white">Email Address:</strong> Provided by you upon sign-up to authenticate your account and bind your license key.</li>
                <li><strong className="text-white">IP Address:</strong> Captured temporarily on login/activation requests strictly to prevent license key reuse, abuse, and device exploitation.</li>
                <li><strong className="text-white">Checklist Data (Tasks):</strong> Tasks created by you on your dashboard are stored securely in our database and linked directly to your email so you can access them across devices.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-base font-bold text-white mb-2">2. How We Use Your Information</h2>
              <p>
                We use the information we collect for the following core purposes:
              </p>
              <ul className="list-disc pl-5 mt-2 space-y-1 text-neutral-400">
                <li>To verify that you possess an active, valid license key.</li>
                <li>To enable session persistence (keeping you logged in).</li>
                <li>To store, update, and persist your customized focus checklist tasks.</li>
                <li>To detect, prevent, and mitigate unauthorized account sharing or license key abuse.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-base font-bold text-white mb-2">3. Cookies and Session Tokens</h2>
              <p>
                We use cookies to maintain your login session.
              </p>
              <ul className="list-disc pl-5 mt-2 space-y-1 text-neutral-400">
                <li><strong className="text-white">`ralix_session_token`:</strong> A cryptographically random session identifier. If you check &quot;Remember Me&quot; during login, this cookie remains valid for 1 week. If unchecked, it is deleted when you close your web browser.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-base font-bold text-white mb-2">4. Third-Party Services</h2>
              <p>
                We do not sell, trade, or otherwise transfer your personal information to outside parties. Payment processing and license key generation/delivery are handled by SellAuth. We do not store or capture any payment information (such as credit card details, addresses, or billing data). Please refer to SellAuth&apos;s privacy policies for details regarding transaction handling.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-white mb-2">5. Data Retention & Security</h2>
              <p>
                All data is stored securely in our database hosted on Supabase. Your database connection uses TLS encryption. We retain your email, tasks, and license activation data as long as your account exists. If you log out, your database-backed session token is instantly destroyed.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-white mb-2">6. Deleting Your Data</h2>
              <p>
                You have the right to request the complete deletion of your account and all associated task history. If you wish to delete your data, please contact our support team, and we will purge your email, tasks, and sessions from our database.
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
