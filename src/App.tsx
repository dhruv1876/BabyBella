import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Send, CheckCircle2, AlertCircle, Loader2, ExternalLink } from 'lucide-react';

declare global {
  interface Window {
    Razorpay: any;
  }
}

const TELEGRAM_INVITE_PLACEHOLDER = "https://t.me/joinchat/example";

export default function App() {
  const [loading, setLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handlePayment = async () => {
    setLoading(true);
    setPaymentStatus('processing');
    setErrorMessage(null);

    try {
      // 1. Create Subscription on Server
      const subResponse = await fetch('/api/create-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!subResponse.ok) {
        const errorData = await subResponse.json();
        throw new Error(errorData.error || 'Failed to create subscription');
      }

      const subscription = await subResponse.json();

      // 2. Initialize Razorpay Checkout
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || '', // Public key
        subscription_id: subscription.id,
        name: 'BabyBella Exclusive',
        description: 'Monthly Subscription Access',
        handler: async (response: any) => {
          try {
            // 3. Verify Payment on Server
            const verifyResponse = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_subscription_id: response.razorpay_subscription_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const result = await verifyResponse.json();
            if (result.success) {
              setInviteLink(result.inviteLink);
              setPaymentStatus('success');
            } else {
              throw new Error(result.message || 'Payment verification failed');
            }
          } catch (err: any) {
            setErrorMessage(err.message);
            setPaymentStatus('error');
          }
        },
        prefill: {
          name: '',
          email: '',
          contact: '',
        },
        theme: {
          color: '#4F46E5',
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            setPaymentStatus('idle');
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err: any) {
      setErrorMessage(err.message);
      setPaymentStatus('error');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-indigo-500/30">
      {/* Background Atmosphere */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-pink-600/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/10 blur-[120px]" />
      </div>

      <main className="relative z-10 max-w-lg mx-auto px-6 pt-24 pb-12 min-h-screen flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {paymentStatus === 'idle' || paymentStatus === 'processing' ? (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-8 text-center"
            >
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-pink-500/10 border border-pink-500/20 mb-4">
                <Send className="w-10 h-10 text-pink-400" />
              </div>

              <div className="space-y-4">
                <h1 className="text-5xl font-bold tracking-tight leading-tight">
                  Meet BabyBella <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400">your SweetHeart</span>
                </h1>
                <p className="text-zinc-400 text-lg leading-relaxed">
                  Subscribe for exclusive, daily content from BabyBella. 
                  High-quality photos, videos, and direct interaction in our private group.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800 backdrop-blur-sm space-y-4">
                <div className="flex justify-between items-center text-sm font-medium">
                  <span className="text-zinc-500 uppercase tracking-wider">Monthly Subscription</span>
                  <span className="text-2xl text-white">₹29<span className="text-sm text-zinc-500 font-normal">/mo</span></span>
                </div>
                <div className="h-px bg-zinc-800" />
                <ul className="text-left space-y-3 text-sm text-zinc-400">
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-4 h-4 text-pink-500" />
                    Daily exclusive content
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-4 h-4 text-pink-500" />
                    Exclusive 4K Photos & Videos
                  </li>
                  <li className="flex items-center gap-3">
                    <CheckCircle2 className="w-4 h-4 text-pink-500" />
                    Private community chat
                  </li>
                </ul>
              </div>

              <button
                onClick={handlePayment}
                disabled={loading}
                className="group relative w-full py-4 px-6 rounded-xl bg-pink-600 hover:bg-pink-500 disabled:bg-pink-800 transition-all duration-200 font-semibold text-lg flex items-center justify-center gap-3 overflow-hidden"
              >
                {loading ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <>
                    <span>Pay & Join Now</span>
                    <ShieldCheck className="w-5 h-5 opacity-70 group-hover:opacity-100 transition-opacity" />
                  </>
                )}
              </button>

              <div className="space-y-2">
                <p className="text-xs text-zinc-500 flex items-center justify-center gap-2">
                  <ShieldCheck className="w-3 h-3" />
                  Secure payment powered by Razorpay
                </p>
                <p className="text-[10px] text-zinc-600">
                  Manage or cancel your subscription anytime via the link in your Razorpay confirmation email.
                </p>
              </div>
            </motion.div>
          ) : paymentStatus === 'success' ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-8"
            >
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-pink-500/10 border border-pink-500/20 mb-4">
                <CheckCircle2 className="w-12 h-12 text-pink-500" />
              </div>

              <div className="space-y-4">
                <h2 className="text-4xl font-bold">Subscription Active!</h2>
                <p className="text-zinc-400">
                  Welcome to the BabyBella community. Your invitation link is ready.
                </p>
              </div>

              <div className="p-8 rounded-3xl bg-zinc-900/80 border border-pink-500/30 shadow-[0_0_40px_rgba(236,72,153,0.1)]">
                <p className="text-sm text-zinc-500 uppercase tracking-widest mb-4">Your Invite Link</p>
                <a
                  href={inviteLink || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 text-2xl font-mono text-pink-400 hover:text-pink-300 transition-colors break-all"
                >
                  {inviteLink || TELEGRAM_INVITE_PLACEHOLDER}
                  <ExternalLink className="w-5 h-5 flex-shrink-0" />
                </a>
              </div>

              <a
                href={inviteLink || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full py-4 px-6 rounded-xl bg-pink-600 hover:bg-pink-500 transition-all duration-200 font-semibold text-lg"
              >
                Open Telegram
              </a>
            </motion.div>
          ) : (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-8"
            >
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-500/10 border border-red-500/20 mb-4">
                <AlertCircle className="w-10 h-10 text-red-500" />
              </div>

              <div className="space-y-4">
                <h2 className="text-3xl font-bold">Payment Failed</h2>
                <p className="text-zinc-400">
                  {errorMessage || "Something went wrong during the transaction."}
                </p>
              </div>

              <button
                onClick={() => setPaymentStatus('idle')}
                className="w-full py-4 px-6 rounded-xl bg-zinc-800 hover:bg-zinc-700 transition-all duration-200 font-semibold"
              >
                Try Again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="fixed bottom-8 left-0 right-0 text-center text-zinc-600 text-sm">
        &copy; {new Date().getFullYear()} Premium Community Access
      </footer>
    </div>
  );
}
