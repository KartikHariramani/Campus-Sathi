import React from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { ListingImage } from '../../components/common/ListingImage';
import { formatPrice } from '../../lib/utils';
import { PlusCircle, Eye, Trash2, Building } from 'lucide-react';

export const OwnerListingsPage: React.FC = () => {
  const { listings, deleteListing } = useData();
  const { user } = useAuth();

  const myRooms = listings.filter((l) => l.listing_type === 'room' && l.owner_id === user?.id);

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this accommodation listing?')) {
      await deleteListing(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            My Accommodation Listings
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your PG, Hostel and room units listed on GCOEN Campus Sathi
          </p>
        </div>

        <Link
          to="/owner/listings/new"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          <span>+ Add New Room</span>
        </Link>
      </div>

      {myRooms.length === 0 ? (
        <EmptyState
          icon={Building}
          title="No accommodations listed"
          description="You currently don’t have any active room or PG listings on Campus Sathi."
          actionText="+ Add Accommodation"
          onAction={() => (window.location.href = '/owner/listings/new')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myRooms.map((room) => (
            <div
              key={room.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col justify-between space-y-3"
            >
              <div className="flex items-start gap-3">
                <ListingImage
                  src={room.images[0]}
                  alt={room.title}
                  className="w-20 h-20 rounded-xl object-cover shrink-0 border border-slate-200"
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant={room.status}>{room.status.toUpperCase()}</Badge>
                    <span className="text-[11px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                      {room.room?.property_type}
                    </span>
                  </div>
                  <h3 className="text-xs font-bold text-slate-900 line-clamp-1">{room.title}</h3>
                  <div className="text-sm font-extrabold text-slate-900">
                    {formatPrice(room.price)}
                    <span className="text-xs font-normal text-slate-500"> /month</span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">{room.location}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">{room.room?.occupants || 1} sharing • {room.room?.gender_preference}</span>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/rooms/${room.id}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-purple-700 bg-purple-50 hover:bg-purple-100 font-bold rounded-lg transition-colors text-xs"
                    title="View details"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Public Page</span>
                  </Link>
                  <button
                    onClick={() => handleDelete(room.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-rose-700 bg-rose-50 hover:bg-rose-100 font-bold rounded-lg transition-colors text-xs"
                    title="Delete listing"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
