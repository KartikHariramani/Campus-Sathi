import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Listing } from '../../types';
import { ListingImage } from '../common/ListingImage';
import { UserAvatar } from '../common/UserAvatar';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { formatPrice } from '../../lib/utils';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ContactSellerModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: Listing | null;
}

export const ContactSellerModal: React.FC<ContactSellerModalProps> = ({
  isOpen,
  onClose,
  listing,
}) => {
  const { user } = useAuth();
  const { sendInquiry } = useData();

  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!listing) return null;

  const quickQuestions = [
    'Is this item still available?',
    'Can I inspect it today on campus?',
    'What is your final price?',
    'When can I pick it up?',
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError('Please write a message or question for the seller.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await sendInquiry({
        listingId: listing.id,
        receiverId: listing.owner_id,
        message: message.trim(),
      });

      setIsSuccess(true);
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.7 } });
      setTimeout(() => {
        setIsSuccess(false);
        setMessage('');
        onClose();
      }, 1800);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to send inquiry';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Contact Seller" maxWidth="md">
      {isSuccess ? (
        <div className="py-8 text-center space-y-3">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h3 className="text-xl font-bold text-slate-800">Inquiry Sent Successfully!</h3>
          <p className="text-sm text-slate-500 max-w-xs mx-auto">
            The seller has received your message. You can track their replies under your Inquiries tab.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Listing Summary Header */}
          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
            <div className="w-14 h-14 rounded-lg overflow-hidden border border-slate-200 shrink-0">
              <ListingImage
                src={listing.images?.[0]}
                alt={listing.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-semibold text-slate-800 line-clamp-1">
                {listing.title}
              </h4>
              <p className="text-sm font-bold text-brand-600">
                {formatPrice(listing.price)}
                {listing.listing_type === 'room' && ' /mo'}
                {listing.listing_type === 'mess' && ' /mo'}
                {listing.marketplace?.transaction_type === 'rent' && ' /day'}
              </p>
              <p className="text-[11px] text-slate-500">
                Seller: <span className="font-medium text-slate-700">{listing.owner_name}</span>
              </p>
            </div>
          </div>

          {/* Quick Prompts */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              Quick Questions:
            </label>
            <div className="flex flex-wrap gap-1.5">
              {quickQuestions.map((q, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setMessage(q)}
                  className="text-xs bg-slate-100 hover:bg-brand-50 hover:text-brand-700 text-slate-600 px-2.5 py-1 rounded-lg border border-slate-200 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Message Field */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Your Message <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Hi, I am interested in this listing. Is it available for handover today?"
              className="w-full text-sm rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Sender Identity Preview */}
          <div className="text-xs text-slate-500 bg-brand-50/50 p-2.5 rounded-lg border border-brand-100/50">
            Sending inquiry as <strong className="text-brand-900">{user?.full_name || 'Guest Student'}</strong> ({user?.phone || user?.email || 'GCOEN Scholar'}).
          </div>

          {error && (
            <div className="flex items-center gap-2 p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Action Buttons */}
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
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-sm transition-all active:scale-95 disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              {isSubmitting ? 'Sending...' : 'Send Inquiry'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
