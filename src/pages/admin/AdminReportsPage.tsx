import React from 'react';
import { useData } from '../../contexts/DataContext';
import { Badge } from '../../components/common/Badge';
import { formatDate } from '../../lib/utils';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Trash2,
  Eye,
  ShieldAlert
} from 'lucide-react';

export const AdminReportsPage: React.FC = () => {
  const { reports, updateReportStatus, deleteListing } = useData();

  const handleResolveAndRemove = async (reportId: string, listingId: string) => {
    if (window.confirm('Resolve report and remove the reported listing from the platform?')) {
      await deleteListing(listingId);
      await updateReportStatus(reportId, 'resolved');
    }
  };

  const handleDismiss = async (reportId: string) => {
    await updateReportStatus(reportId, 'dismissed');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Violation & Safety Reports
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Review community reports regarding fake listings, incorrect pricing, or inappropriate content
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {reports.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            No violation reports reported by students.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {reports.map((r) => (
              <div
                key={r.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full capitalize">
                      {r.reason.replace('_', ' ')}
                    </span>
                    <span className="text-[11px] text-slate-400">• Reported {formatDate(r.created_at)}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                        r.status === 'resolved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : r.status === 'dismissed'
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      Status: {r.status}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">
                    Listing: {r.listing_title}
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    {r.description || 'No additional note provided by reporter.'}
                  </p>

                  <p className="text-[11px] text-slate-400">
                    Reported by: <strong className="text-slate-700">{r.reporter_name}</strong>
                  </p>
                </div>

                {/* Actions */}
                {r.status === 'pending' && (
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <button
                      onClick={() => handleResolveAndRemove(r.id, r.listing_id)}
                      className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
                    >
                      Remove Listing & Resolve
                    </button>
                    <button
                      onClick={() => handleDismiss(r.id)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
