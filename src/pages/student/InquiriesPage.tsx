import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { InquiryThreadModal } from '../../components/inquiry/InquiryThreadModal';
import { EmptyState } from '../../components/common/EmptyState';
import { Inquiry } from '../../types';
import { formatTimeAgo, formatPrice } from '../../lib/utils';
import {
  MessageSquare,
  Inbox,
  Send,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  ChevronRight
} from 'lucide-react';

export const InquiriesPage: React.FC = () => {
  const { inquiries, updateInquiryStatus } = useData();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'received' | 'sent'>('received');
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);

  const receivedInquiries = inquiries.filter((inq) => inq.receiver_id === user?.id);
  const sentInquiries = inquiries.filter((inq) => inq.sender_id === user?.id);

  const activeList = activeTab === 'received' ? receivedInquiries : sentInquiries;

  const handleOpenThread = (inq: Inquiry) => {
    setSelectedInquiry(inq);
    if (inq.receiver_id === user?.id && inq.status === 'new') {
      updateInquiryStatus(inq.id, 'read');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-brand-600" />
          <span>Inquiries & Messages</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Direct messaging threads for student marketplace items, room inquiries, and mess bookings
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-2xl w-fit">
        <button
          onClick={() => setActiveTab('received')}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'received'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ArrowDownLeft className="w-3.5 h-3.5 text-brand-600" />
          <span>Received ({receivedInquiries.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('sent')}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'sent'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600" />
          <span>Sent ({sentInquiries.length})</span>
        </button>
      </div>

      {/* Inquiries List */}
      {activeList.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No inquiries yet."
          description={
            activeTab === 'received'
              ? 'When other students contact you about your marketplace listings or rooms, messages will appear here.'
              : 'You haven’t messaged any sellers yet. Click “Contact Seller” on any listing to start an inquiry.'
          }
          actionText="Explore Marketplace"
          onAction={() => (window.location.href = '/marketplace')}
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs divide-y divide-slate-100">
          {activeList.map((inq) => {
            const hasReplies = inq.replies && inq.replies.length > 0;
            const lastMessage = hasReplies
              ? inq.replies![inq.replies!.length - 1].message
              : inq.message;

            return (
              <div
                key={inq.id}
                onClick={() => handleOpenThread(inq)}
                className="p-4 sm:p-5 hover:bg-slate-50 cursor-pointer transition-colors flex items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  {inq.listing_image ? (
                    <img
                      src={inq.listing_image}
                      alt={inq.listing_title}
                      className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                      <MessageSquare className="w-6 h-6" />
                    </div>
                  )}

                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">
                        {activeTab === 'received' ? inq.sender_name : inq.receiver_name || 'Seller'}
                      </span>
                      <span className="text-[10px] text-slate-400">•</span>
                      <span className="text-[11px] text-slate-400">{formatTimeAgo(inq.updated_at || inq.created_at)}</span>
                      {inq.status === 'new' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-500 text-white animate-pulse">
                          NEW
                        </span>
                      )}
                    </div>

                    <h4 className="text-xs font-semibold text-brand-700 line-clamp-1">
                      {inq.listing_title}
                    </h4>

                    <p className="text-xs text-slate-600 line-clamp-1 leading-relaxed">
                      {lastMessage}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full uppercase hidden sm:inline ${
                      inq.status === 'closed'
                        ? 'bg-slate-100 text-slate-600'
                        : inq.status === 'read'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {inq.status}
                  </span>
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Inquiry Thread Modal */}
      <InquiryThreadModal
        isOpen={Boolean(selectedInquiry)}
        onClose={() => setSelectedInquiry(null)}
        inquiry={selectedInquiry}
      />
    </div>
  );
};
