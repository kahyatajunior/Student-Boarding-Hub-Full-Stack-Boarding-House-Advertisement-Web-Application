const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a title'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please provide a description'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Please provide a price'],
      min: [0, 'Price cannot be negative'],
    },
    location: {
      address: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String },
      country: { type: String, default: 'South Africa' },
      coordinates: {
        lat: { type: Number },
        lng: { type: Number },
      },
    },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String },
      },
    ],
    amenities: [
      {
        type: String,
        enum: [
          'wifi',
          'water',
          'electricity',
          'security',
          'parking',
          'laundry',
          'furnished',
          'kitchen',
          'bathroom',
          'study_room',
          'gym',
          'pool',
          'garden',
          'cctv',
          'backup_power',
          'cleaning',
        ],
      },
    ],
    propertyType: {
      type: String,
      enum: ['single_room', 'shared_room', 'apartment', 'house', 'commune'],
      default: 'single_room',
    },
    capacity: {
      type: Number,
      default: 1,
      min: 1,
    },
    advertiser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    rejectionReason: {
      type: String,
    },
    plan: {
      type: String,
      enum: ['basic', 'standard', 'premium'],
      default: 'basic',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    planExpiresAt: {
      type: Date,
      default: null,
    },
    views: {
      type: Number,
      default: 0,
    },
    inquiries: {
      type: Number,
      default: 0,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

listingSchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'listing',
});

listingSchema.virtual('averageRating').get(function () {
  return this._averageRating || 0;
});

listingSchema.index({ 'location.city': 1, price: 1 });
listingSchema.index({ status: 1, plan: 1 });
listingSchema.index({ advertiser: 1 });
listingSchema.index({ title: 'text', description: 'text', 'location.address': 'text' });

module.exports = mongoose.model('Listing', listingSchema);
