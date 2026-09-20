import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { RatingStars } from '../../components/common/RatingStars';
import { UserAvatar } from '../../components/common/UserAvatar';
import { formatDate } from '../../lib/utils';
import { Star, Trash2, CheckCircle2 } from 'lucide-react';

export const AdminReviewsPage: React.FC = () => {
  const { reviews } = useData();
  const [deletedIds, setDeletedIds] = useState<string[]>([]);

  const activeReviews = reviews.filter((r) => !deletedIds.includes(r.id));

  const handleDelete = (id: string) => {
    if (window.confirm('Moderate and delete this review from the public platform?')) {
      setDeletedIds([...deletedIds, id]);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Review & Rating Moderation
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Monitor feedback left by students on marketplace items, rooms, and mess services
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {activeReviews.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            No reviews published on platform.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {activeReviews.map((rev) => (
              <div
                key={rev.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <UserAvatar
                      name={rev.user_name}
                      avatarUrl={rev.user_avatar}
                      size="sm"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-900">{rev.user_name}</span>
                      <span className="text-[10px] text-slate-400 ml-2">{formatDate(rev.created_at)}</span>
                    </div>
                  </div>

                  <RatingStars rating={rev.rating} size="sm" />
                  <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    "{rev.comment}"
                  </p>
                  <p className="text-[10px] text-slate-400">Listing Reference: <span className="font-mono text-slate-600">{rev.listing_id}</span></p>
                </div>

                <div className="self-end sm:self-center shrink-0">
                  <button
                    onClick={() => handleDelete(rev.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-bold rounded-xl transition-colors"
                    title="Delete review"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Review</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
