'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';

const categories = [
  'Productivity', 'Education', 'Entertainment', 'Health', 'Finance',
  'AI Tools', 'Creative', 'Gaming', 'Business', 'Personal Growth',
  'Tech News', 'Coding', 'Design', 'Lifestyle', 'Music', 'Art',
];

export default function OnboardingPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const toggle = (category: string) => {
    setSelected(prev =>
      prev.includes(category)
        ? prev.filter(i => i !== category)
        : [...prev, category]
    );
  };

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSubmit = async () => {
    if (!selected.length) {
      showToast('error', 'Select at least one interest!');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interests: selected }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        showToast('error', data.error || 'Failed to save preferences.');
        setLoading(false);
        return;
      }

      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      showToast('success', 'Preferences saved! Updating session…');

      // 🔥 force session refresh properly
      const refresh = await fetch('/api/auth/refresh-token');
      const refreshData = await refresh.json();

      if (!refresh.ok || !refreshData.ok) {
        showToast('error', 'Failed to refresh session.');
        setLoading(false);
        return;
      }

      router.push('/explore');
    } catch (err) {
      console.error('🚨 Error:', err);
      showToast('error', 'Unexpected error. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-3xl w-full"
      >
        <h1 className="text-4xl font-extrabold text-center mb-2">Welcome to ProtonWorld 🌍</h1>
        <p className="text-center text-gray-600 mb-8">
          Let’s personalize your experience. Select your interests 👇
        </p>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          {categories.map(cat => (
            <motion.button
              key={cat}
              whileTap={{ scale: 0.95 }}
              onClick={() => toggle(cat)}
              className={`px-4 py-3 rounded-xl text-sm shadow-sm border transition ${
                selected.includes(cat)
                  ? 'bg-black text-white'
                  : 'bg-white text-gray-800 hover:bg-gray-100'
              }`}
            >
              {cat}
            </motion.button>
          ))}
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading || !selected.length}
          className="w-full mt-6 py-3 bg-black text-white rounded-xl text-lg font-medium flex justify-center items-center gap-2 disabled:opacity-50"
        >
          {loading ? 'Saving…' : 'Get Started →'}
        </button>

        {toast && (
          <div
            className={`fixed bottom-6 right-6 px-4 py-2 rounded-xl shadow-lg text-white ${
              toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
            }`}
          >
            {toast.message}
          </div>
        )}
      </motion.div>
    </main>
  );
}
