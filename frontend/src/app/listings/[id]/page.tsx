'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import api from '@/lib/api';
import type { Listing, Review, User } from '@/lib/types';
import { formatPrice, formatDate, amenityLabels, propertyTypeLabels } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import StarRating from '@/components/ui/StarRating';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import toast from 'react-hot-toast';
import { HiLocationMarker, HiEye, HiChat, HiHeart, HiArrowLeft, HiPhone, HiMail } from 'react-icons/hi';

export default function ListingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const res = await api.get(`/listings/${params.id}`);
        setListing(res.data.data.listing);
      } catch {
        toast.error('Listing not found');
        router.push('/listings');
      } finally {
        setLoading(false);
      }
    };
    fetchListing();
  }, [params.id, router]);

  const toggleFavorite = async () => {
    if (!isAuthenticated || user?.role !== 'student') {
      toast.error('Please login as a student');
      return;
    }
    try {
      const res = await api.post(`/favorites/${listing?._id}`);
      setListing((prev) => prev ? { ...prev, isFavorited: res.data.data.isFavorited } : null);
      toast.success(res.data.message);
    } catch {
      toast.error('Failed to update favorite');
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || user?.role !== 'student') {
      toast.error('Only students can leave reviews');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post(`/reviews/listing/${listing?._id}`, {
        rating: reviewRating,
        comment: reviewText,
      });
      setListing((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          reviews: [res.data.data.review, ...(prev.reviews || [])],
        };
      });
      setReviewText('');
      setReviewRating(5);
      toast.success('Review added!');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const sendMessage = async () => {
    if (!isAuthenticated) {
      toast.error('Please login first');
      return;
    }
    if (!messageText.trim()) return;
    setSendingMessage(true);
    const advertiser = listing?.advertiser as User;
    try {
      await api.post('/messages', {
        receiverId: advertiser._id,
        content: messageText,
        listingId: listing?._id,
      });
      setMessageText('');
      toast.success('Message sent to advertiser!');
    } catch {
      toast.error('Failed to send message');
    } finally {
      setSendingMessage(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;
  if (!listing) return null;

  const advertiser = typeof listing.advertiser === 'object' ? listing.advertiser : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => router.back()} className="flex items-center gap-1 text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <HiArrowLeft className="h-5 w-5" /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Image Gallery */}
          <div className="bg-card rounded-xl overflow-hidden border border-border">
            <div className="relative aspect-[16/10]">
              {listing.images && listing.images.length > 0 ? (
                <Image
                  src={listing.images[currentImageIndex].url}
                  alt={listing.title}
                  fill
                  className="object-cover"
                  priority
                />
              ) : (
                <div className="w-full h-full bg-secondary flex items-center justify-center">
                  <span className="text-muted-foreground text-lg">No Images Available</span>
                </div>
              )}
              {listing.isFeatured && (
                <span className="absolute top-4 left-4 bg-warning text-white text-sm font-bold px-3 py-1.5 rounded-full">Featured</span>
              )}
            </div>
            {listing.images && listing.images.length > 1 && (
              <div className="flex gap-2 p-3 overflow-x-auto">
                {listing.images.map((img, i) => (
                  <button key={i} onClick={() => setCurrentImageIndex(i)}
                    className={`relative w-20 h-16 rounded-lg overflow-hidden shrink-0 ${i === currentImageIndex ? 'ring-2 ring-primary' : 'opacity-60 hover:opacity-100'}`}>
                    <Image src={img.url} alt="" fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="bg-card rounded-xl border border-border p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-foreground">{listing.title}</h1>
                <div className="flex items-center gap-1 mt-1 text-muted-foreground">
                  <HiLocationMarker className="h-5 w-5" />
                  <span>{listing.location.address}, {listing.location.city}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-primary">{formatPrice(listing.price)}</div>
                <div className="text-sm text-muted-foreground">per month</div>
              </div>
            </div>

            <div className="flex items-center gap-4 mb-6 text-sm text-muted-foreground">
              <StarRating rating={listing.averageRating || 0} />
              <span>({listing.numReviews || 0} reviews)</span>
              <span className="flex items-center gap-1"><HiEye className="h-4 w-4" /> {listing.views} views</span>
              <span className="capitalize bg-accent text-accent-foreground px-2 py-0.5 rounded-full text-xs">
                {propertyTypeLabels[listing.propertyType] || listing.propertyType}
              </span>
            </div>

            <div className="prose max-w-none mb-6">
              <h3 className="text-lg font-semibold text-foreground mb-2">Description</h3>
              <p className="text-muted-foreground whitespace-pre-wrap">{listing.description}</p>
            </div>

            {listing.amenities && listing.amenities.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-foreground mb-3">Amenities</h3>
                <div className="flex flex-wrap gap-2">
                  {listing.amenities.map((amenity) => (
                    <span key={amenity} className="bg-accent text-accent-foreground px-3 py-1.5 rounded-full text-sm">
                      {amenityLabels[amenity] || amenity}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Reviews */}
          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Reviews</h3>

            {isAuthenticated && user?.role === 'student' && (
              <form onSubmit={submitReview} className="mb-6 p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm font-medium text-foreground">Your Rating:</span>
                  <StarRating rating={reviewRating} interactive onChange={setReviewRating} />
                </div>
                <textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} required
                  placeholder="Write your review..."
                  className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none h-24"
                />
                <button type="submit" disabled={submitting}
                  className="mt-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary-hover disabled:opacity-50">
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            )}

            {listing.reviews && listing.reviews.length > 0 ? (
              <div className="space-y-4">
                {listing.reviews.map((review: Review) => {
                  const reviewer = typeof review.user === 'object' ? review.user : null;
                  return (
                    <div key={review._id} className="border-b border-border pb-4 last:border-0">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-medium">
                          {reviewer?.name?.charAt(0) || '?'}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{reviewer?.name || 'Anonymous'}</p>
                          <p className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</p>
                        </div>
                        <StarRating rating={review.rating} size="sm" />
                      </div>
                      <p className="text-sm text-muted-foreground ml-11">{review.comment}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No reviews yet</p>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Advertiser Info */}
          {advertiser && (
            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Listed By</h3>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-lg font-medium">
                  {advertiser.name?.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-foreground">{advertiser.name}</p>
                  {advertiser.bio && <p className="text-xs text-muted-foreground">{advertiser.bio}</p>}
                </div>
              </div>
              <div className="space-y-2 text-sm text-muted-foreground">
                {advertiser.email && (
                  <p className="flex items-center gap-2"><HiMail className="h-4 w-4" /> {advertiser.email}</p>
                )}
                {advertiser.phone && (
                  <p className="flex items-center gap-2"><HiPhone className="h-4 w-4" /> {advertiser.phone}</p>
                )}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="bg-card rounded-xl border border-border p-6 space-y-3">
            {isAuthenticated && user?.role === 'student' && (
              <button onClick={toggleFavorite}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-colors ${
                  listing.isFavorited ? 'bg-danger/10 text-danger border border-danger/20' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}>
                <HiHeart className="h-5 w-5" /> {listing.isFavorited ? 'Remove from Favorites' : 'Add to Favorites'}
              </button>
            )}

            {isAuthenticated && advertiser && user?._id !== advertiser._id && (
              <div>
                <textarea value={messageText} onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Send a message to the advertiser..."
                  className="w-full px-3 py-2 rounded-lg bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none h-24 mb-2"
                />
                <button onClick={sendMessage} disabled={sendingMessage || !messageText.trim()}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary-hover disabled:opacity-50 transition-colors">
                  <HiChat className="h-5 w-5" /> {sendingMessage ? 'Sending...' : 'Send Message'}
                </button>
              </div>
            )}

            {!isAuthenticated && (
              <p className="text-center text-sm text-muted-foreground">
                <a href="/login" className="text-primary hover:underline">Login</a> to contact the advertiser or save this listing
              </p>
            )}
          </div>

          {/* Info */}
          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="text-lg font-semibold text-foreground mb-3">Property Info</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Type</dt><dd className="font-medium text-foreground">{propertyTypeLabels[listing.propertyType]}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Capacity</dt><dd className="font-medium text-foreground">{listing.capacity} {listing.capacity === 1 ? 'person' : 'people'}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Available</dt><dd className="font-medium text-foreground">{listing.isAvailable ? 'Yes' : 'No'}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Listed</dt><dd className="font-medium text-foreground">{formatDate(listing.createdAt)}</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
