'use client';

import Link from 'next/link';
import Image from 'next/image';
import { HiLocationMarker, HiEye, HiHeart } from 'react-icons/hi';
import type { Listing } from '@/lib/types';
import { formatPrice, amenityLabels } from '@/lib/utils';
import StarRating from '@/components/ui/StarRating';

interface ListingCardProps {
  listing: Listing;
  onToggleFavorite?: (id: string) => void;
  isFavorited?: boolean;
}

export default function ListingCard({ listing, onToggleFavorite, isFavorited }: ListingCardProps) {
  const advertiser = typeof listing.advertiser === 'object' ? listing.advertiser : null;

  return (
    <div className={`group bg-card rounded-xl border border-border overflow-hidden hover:shadow-lg transition-all duration-300 animate-fade-in ${listing.isFeatured ? 'ring-2 ring-warning' : ''}`}>
      <div className="relative aspect-[4/3] overflow-hidden">
        {listing.images && listing.images.length > 0 ? (
          <Image
            src={listing.images[0].url}
            alt={listing.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full bg-secondary flex items-center justify-center">
            <span className="text-muted-foreground">No Image</span>
          </div>
        )}

        {listing.isFeatured && (
          <span className="absolute top-3 left-3 bg-warning text-white text-xs font-bold px-2 py-1 rounded-full">
            Featured
          </span>
        )}

        {listing.plan !== 'basic' && !listing.isFeatured && (
          <span className="absolute top-3 left-3 bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded-full capitalize">
            {listing.plan}
          </span>
        )}

        {onToggleFavorite && (
          <button
            onClick={(e) => { e.preventDefault(); onToggleFavorite(listing._id); }}
            className="absolute top-3 right-3 p-2 bg-white/80 dark:bg-black/50 rounded-full hover:scale-110 transition-transform"
          >
            <HiHeart className={`h-5 w-5 ${isFavorited ? 'text-danger fill-current' : 'text-muted-foreground'}`} />
          </button>
        )}

        <div className="absolute bottom-3 right-3 bg-black/60 text-white text-lg font-bold px-3 py-1 rounded-lg">
          {formatPrice(listing.price)}/mo
        </div>
      </div>

      <Link href={`/listings/${listing._id}`} className="block p-4">
        <h3 className="text-lg font-semibold text-card-foreground line-clamp-1 group-hover:text-primary transition-colors">
          {listing.title}
        </h3>

        <div className="flex items-center gap-1 mt-1 text-muted-foreground">
          <HiLocationMarker className="h-4 w-4 shrink-0" />
          <span className="text-sm line-clamp-1">{listing.location.address}, {listing.location.city}</span>
        </div>

        <div className="flex items-center gap-3 mt-2">
          <StarRating rating={listing.averageRating || 0} size="sm" />
          <span className="text-xs text-muted-foreground">({listing.numReviews || 0})</span>
          <span className="text-xs text-muted-foreground flex items-center gap-1 ml-auto">
            <HiEye className="h-3 w-3" /> {listing.views}
          </span>
        </div>

        {listing.amenities && listing.amenities.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {listing.amenities.slice(0, 3).map((amenity) => (
              <span key={amenity} className="text-xs bg-accent text-accent-foreground px-2 py-0.5 rounded-full">
                {amenityLabels[amenity] || amenity}
              </span>
            ))}
            {listing.amenities.length > 3 && (
              <span className="text-xs text-muted-foreground">+{listing.amenities.length - 3} more</span>
            )}
          </div>
        )}

        {advertiser && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border">
            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-medium">
              {advertiser.name?.charAt(0)}
            </div>
            <span className="text-xs text-muted-foreground">{advertiser.name}</span>
          </div>
        )}
      </Link>
    </div>
  );
}
