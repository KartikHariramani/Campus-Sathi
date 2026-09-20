import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Listing, ReportReason } from '../../types';
import { useData } from '../../contexts/DataContext';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: Listing | null;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  listing,
}) => {
  const { submitReport } = useData();
  const [reason, setReason] = useState<ReportReason>('fake_listing');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!listing) return null;

  const reasons: { value: ReportReason; label: string }[] = [
    { value: 'fake_listing', label: 'Fake or Non-existent listing' },
    { value: 'incorrect_information', label: 'Incorrect price, distance, or details' },
    { value: 'spam', label: 'Spam or Duplicate item' },
    { value: 'inappropriate_content', label: 'Inappropriate language or photos' },
    { value: 'suspicious_seller', label: 'Suspicious seller behavior' },
    { value: 'other', label: 'Other violation' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await submitReport({
        listingId: listing.id,
        reason,
        description: description.trim(),
      });
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setDescription('');
        onClose();
      }, 1800);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Report Listing" maxWidth="md">
      {isSuccess ? (
        <div className="py-6 text-center space-y-3">
          <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h4 className="text-lg font-bold text-slate-900">Report Submitted</h4>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            Thank you for helping keep the GCOEN campus community safe. Our admin team will investigate this listing promptly.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/80 text-xs text-amber-900 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              Reporting: <strong className="text-amber-950">{listing.title}</strong>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Reason for Report <span className="text-rose-500">*</span>
            </label>
            <div className="space-y-1.5">
              {reasons.map((r) => (
                <label
                  key={r.value}
                  className={`flex items-center p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                    reason === r.value
                      ? 'bg-brand-50 border-brand-300 text-brand-900 font-medium'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="reportReason"
                    value={r.value}
                    checked={reason === r.value}
                    onChange={() => setReason(r.value)}
                    className="mr-2.5 text-brand-600 focus:ring-brand-500"
                  />
                  {r.label}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Additional Details (Optional)
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain why this listing violates campus guidelines..."
              className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm transition-all active:scale-95 disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
