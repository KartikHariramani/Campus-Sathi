import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Listing } from '../../types';
import { RatingStars } from '../common/RatingStars';
import { ListingImage } from '../common/ListingImage';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { AlertCircle, CheckCircle2, Star } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: Listing | null;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  isOpen,
  onClose,
  listing,
}) => {
  const { user } = useAuth();
  const { addReview } = useData();

  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  if (!listing) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) {
      setError('Please write a short review or feedback.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    const res = await addReview(listing.id, rating, comment.trim());
    if (res.success) {
      setIsSuccess(true);
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
      setTimeout(() => {
        setIsSuccess(false);
        setComment('');
        onClose();
      }, 1600);
    } else {
      setError(res.error || 'Failed to submit review');
    }
    setIsSubmitting(false);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Write a Campus Review" maxWidth="md">
      {isSuccess ? (
        <div className="py-6 text-center space-y-3">
          <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h4 className="text-lg font-bold text-slate-900">Review Published!</h4>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            Your review helps other GCOEN students make better decisions.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3">
            <ListingImage
              src={listing.images[0]}
              alt={listing.title}
              className="w-12 h-12 object-cover rounded-lg border border-slate-200 shrink-0"
            />
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{listing.title}</h4>
              <p className="text-[11px] text-slate-500">{listing.location}</p>
            </div>
          </div>

          <div className="text-center py-2">
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Select Your Rating
            </label>
            <RatingStars
              rating={rating}
              size="lg"
              interactive
              onRatingChange={setRating}
              className="justify-center"
            />
            <span className="inline-block mt-1 text-xs font-bold text-brand-700">
              {rating === 5 && 'Outstanding / 100% Recommended'}
              {rating === 4 && 'Very Good'}
              {rating === 3 && 'Average / Decent'}
              {rating === 2 && 'Needs Improvement'}
              {rating === 1 && 'Poor Experience'}
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Your Review & Experience <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell fellow students about the cleanliness, food taste, product condition, or landlord behavior..."
              className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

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
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-sm transition-all active:scale-95 disabled:opacity-50"
            >
              <Star className="w-3.5 h-3.5 fill-white text-white" />
              {isSubmitting ? 'Posting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
