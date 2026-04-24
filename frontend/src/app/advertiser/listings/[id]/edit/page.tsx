'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { amenityLabels, propertyTypeLabels } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { HiArrowLeft, HiPhotograph, HiX } from 'react-icons/hi';

export default function EditListingPage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [newPreviews, setNewPreviews] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<{ url: string; publicId?: string }[]>([]);
  const [form, setForm] = useState({
    title: '', description: '', price: '', propertyType: 'single_room', capacity: '1',
    address: '', city: '', state: '', country: 'South Africa',
    amenities: [] as string[], isAvailable: true,
  });

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const res = await api.get(`/listings/${params.id}`);
        const l = res.data.data.listing;
        setForm({
          title: l.title, description: l.description, price: String(l.price),
          propertyType: l.propertyType, capacity: String(l.capacity),
          address: l.location.address, city: l.location.city,
          state: l.location.state || '', country: l.location.country || 'South Africa',
          amenities: l.amenities, isAvailable: l.isAvailable,
        });
        setExistingImages(l.images || []);
      } catch { toast.error('Failed to load listing'); router.push('/advertiser'); }
      finally { setLoading(false); }
    };
    fetchListing();
  }, [params.id, router]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setNewImages((prev) => [...prev, ...files]);
      files.forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => setNewPreviews((prev) => [...prev, reader.result as string]);
        reader.readAsDataURL(file);
      });
    }
  };

  const removeExistingImage = async (index: number) => {
    try {
      await api.put(`/listings/${params.id}/remove-image`, { imageIndex: index });
      setExistingImages((prev) => prev.filter((_, i) => i !== index));
      toast.success('Image removed');
    } catch { toast.error('Failed to remove image'); }
  };

  const toggleAmenity = (amenity: string) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('description', form.description);
      formData.append('price', form.price);
      formData.append('propertyType', form.propertyType);
      formData.append('capacity', form.capacity);
      formData.append('isAvailable', String(form.isAvailable));
      formData.append('location', JSON.stringify({
        address: form.address, city: form.city, state: form.state, country: form.country,
      }));
      formData.append('amenities', JSON.stringify(form.amenities));
      newImages.forEach((img) => formData.append('images', img));

      await api.put(`/listings/${params.id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Listing updated!');
      router.push('/advertiser');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Failed to update listing');
    } finally { setSaving(false); }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button onClick={() => router.back()} className="flex items-center gap-1 text-muted-foreground hover:text-foreground mb-6">
        <HiArrowLeft className="h-5 w-5" /> Back
      </button>
      <h1 className="text-3xl font-bold text-foreground mb-8">Edit Listing</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-card rounded-xl border border-border p-6 space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Basic Information</h2>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Title</label>
            <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required
              className="w-full px-3 py-2.5 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required
              className="w-full px-3 py-2.5 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none h-32" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Price ($/month)</label>
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required
                className="w-full px-3 py-2.5 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Property Type</label>
              <select value={form.propertyType} onChange={(e) => setForm({ ...form, propertyType: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
                {Object.entries(propertyTypeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Capacity</label>
              <input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="available" checked={form.isAvailable}
              onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })} className="rounded" />
            <label htmlFor="available" className="text-sm text-foreground">Available for booking</label>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-6 space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Location</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Address</label>
              <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required
                className="w-full px-3 py-2.5 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">City</label>
              <input type="text" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required
                className="w-full px-3 py-2.5 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">State/Province</label>
              <input type="text" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Country</label>
              <input type="text" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-6 space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Amenities</h2>
          <div className="flex flex-wrap gap-2">
            {Object.entries(amenityLabels).map(([key, label]) => (
              <button key={key} type="button" onClick={() => toggleAmenity(key)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  form.amenities.includes(key) ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
                }`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-6 space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Images</h2>
          <div className="flex flex-wrap gap-3">
            {existingImages.map((img, i) => (
              <div key={`existing-${i}`} className="relative w-24 h-24 rounded-lg overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt="Preview" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeExistingImage(i)}
                  className="absolute top-1 right-1 p-0.5 bg-danger text-white rounded-full">
                  <HiX className="h-3 w-3" />
                </button>
              </div>
            ))}
            {newPreviews.map((preview, i) => (
              <div key={`new-${i}`} className="relative w-24 h-24 rounded-lg overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                <button type="button" onClick={() => {
                  setNewImages((prev) => prev.filter((_, idx) => idx !== i));
                  setNewPreviews((prev) => prev.filter((_, idx) => idx !== i));
                }} className="absolute top-1 right-1 p-0.5 bg-danger text-white rounded-full">
                  <HiX className="h-3 w-3" />
                </button>
              </div>
            ))}
            <label className="w-24 h-24 rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:bg-secondary/50">
              <HiPhotograph className="h-6 w-6 text-muted-foreground" />
              <span className="text-xs text-muted-foreground mt-1">Add</span>
              <input type="file" accept="image/*" multiple onChange={handleImageChange} className="hidden" />
            </label>
          </div>
        </div>

        <button type="submit" disabled={saving}
          className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary-hover transition-colors disabled:opacity-50">
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
