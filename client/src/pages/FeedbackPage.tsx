import React, { useState } from 'react';
import { Star, CheckCircle2 } from 'lucide-react';

export function FeedbackPage() {
  const [ratings, setRatings] = useState({
    hospital: 5,
    coordinator: 5,
    accommodation: 5,
    transport: 5,
  });
  const [comments, setComments] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  const categories: Array<{ key: keyof typeof ratings; label: string }> = [
    { key: 'hospital', label: 'Hospital & Clinical Team' },
    { key: 'coordinator', label: 'Personal Case Coordinator' },
    { key: 'accommodation', label: 'Accommodation & Stay' },
    { key: 'transport', label: 'Airport Pickup & Local Transport' },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h1 className="text-base font-bold text-slate-900">Post-Treatment Feedback &amp; Ratings</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Help us improve care coordination across our hospitals, stays, and transport partners.
        </p>
      </div>

      {submitted ? (
        <div className="bg-white rounded-2xl border border-emerald-200 p-6 text-center space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
          <p className="text-sm font-bold text-slate-900">Thank you for your feedback!</p>
          <p className="text-xs text-slate-600">Your ratings have been recorded for quality review.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          {categories.map(({ key, label }) => (
            <div key={key} className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <span className="text-xs font-semibold text-slate-800">{label}</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRatings({ ...ratings, [key]: star })}
                    className="p-0.5 focus:outline-none"
                    aria-label={`${label} ${star} stars`}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= ratings[key] ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Additional Comments</label>
            <textarea
              rows={3}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Share what went well or what we can improve..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700"
          >
            Submit Feedback
          </button>
        </form>
      )}
    </div>
  );
}
