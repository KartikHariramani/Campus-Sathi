import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Inquiry } from '../../types';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { formatTimeAgo, formatPrice } from '../../lib/utils';
import { Send, CheckCircle2, UserCheck, MessageSquare } from 'lucide-react';

interface InquiryThreadModalProps {
  isOpen: boolean;
  onClose: () => void;
  inquiry: Inquiry | null;
}

export const InquiryThreadModal: React.FC<InquiryThreadModalProps> = ({
  isOpen,
  onClose,
  inquiry,
}) => {
  const { user } = useAuth();
  const { replyToInquiry, updateInquiryStatus } = useData();
  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);

  if (!inquiry) return null;

  const isReceiver = user?.id === inquiry.receiver_id;
  const isSender = user?.id === inquiry.sender_id;

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    setIsSending(true);
    try {
      await replyToInquiry(inquiry.id, replyText.trim());
      setReplyText('');
    } catch (e) {
      console.error(e);
    } finally {
      setIsSending(false);
    }
  };

  const handleCloseThread = async () => {
    await updateInquiryStatus(inquiry.id, 'closed');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Inquiry: ${inquiry.listing_title}`} maxWidth="lg">
      <div className="flex flex-col h-[520px]">
        {/* Thread Header Info */}
        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200/80 mb-4 shrink-0">
          <div className="flex items-center gap-3">
            {inquiry.listing_image && (
              <img
                src={inquiry.listing_image}
                alt={inquiry.listing_title}
                className="w-12 h-12 object-cover rounded-lg border border-slate-200"
              />
            )}
            <div>
              <p className="text-xs font-bold text-slate-800 line-clamp-1">{inquiry.listing_title}</p>
              {inquiry.listing_price ? (
                <p className="text-xs font-semibold text-brand-600">
                  {formatPrice(inquiry.listing_price)}
                </p>
              ) : null}
              <p className="text-[11px] text-slate-500">
                Between <span className="font-semibold text-slate-700">{inquiry.sender_name}</span> &{' '}
                <span className="font-semibold text-slate-700">{inquiry.receiver_name || 'Seller'}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1">
            <span
              className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                inquiry.status === 'closed'
                  ? 'bg-slate-200 text-slate-700'
                  : inquiry.status === 'read'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              Status: {inquiry.status.toUpperCase()}
            </span>
            {inquiry.status !== 'closed' && (
              <button
                onClick={handleCloseThread}
                className="text-[11px] text-slate-500 hover:text-slate-800 underline"
              >
                Mark Closed
              </button>
            )}
          </div>
        </div>

        {/* Message Log */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-2 mb-4">
          {/* Initial Inquiry Message */}
          <div className="flex flex-col items-start max-w-[85%]">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mb-1 ml-1">
              <span className="font-bold text-slate-700">{inquiry.sender_name}</span>
              <span>•</span>
              <span>{formatTimeAgo(inquiry.created_at)}</span>
            </div>
            <div className="bg-brand-50 border border-brand-100 text-slate-800 text-xs p-3 rounded-2xl rounded-tl-sm shadow-sm leading-relaxed">
              {inquiry.message}
            </div>
            {inquiry.sender_phone && (
              <span className="text-[10px] text-slate-400 mt-1 ml-1">
                Contact: {inquiry.sender_phone}
              </span>
            )}
          </div>

          {/* Conversation Replies */}
          {inquiry.replies?.map((reply) => {
            const isMe = reply.sender_id === user?.id;
            return (
              <div
                key={reply.id}
                className={`flex flex-col ${isMe ? 'items-end ml-auto' : 'items-start'} max-w-[85%]`}
              >
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mb-1 px-1">
                  <span className="font-bold text-slate-700">{reply.sender_name}</span>
                  <span>•</span>
                  <span>{formatTimeAgo(reply.created_at)}</span>
                </div>
                <div
                  className={`text-xs p-3 rounded-2xl shadow-sm leading-relaxed ${
                    isMe
                      ? 'bg-brand-600 text-white rounded-tr-sm'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm'
                  }`}
                >
                  {reply.message}
                </div>
              </div>
            );
          })}
        </div>

        {/* Reply Input Bar */}
        <form onSubmit={handleSendReply} className="flex items-center gap-2 pt-2 border-t border-slate-100">
          <input
            type="text"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder={
              inquiry.status === 'closed'
                ? 'This inquiry is marked closed.'
                : 'Write a response back to the buyer / seller...'
            }
            disabled={inquiry.status === 'closed' || isSending}
            className="flex-1 text-xs sm:text-sm rounded-xl border border-slate-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent disabled:bg-slate-100"
          />
          <button
            type="submit"
            disabled={!replyText.trim() || isSending || inquiry.status === 'closed'}
            className="inline-flex items-center gap-1 px-4 py-2.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-sm transition-all active:scale-95 disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </Modal>
  );
};
