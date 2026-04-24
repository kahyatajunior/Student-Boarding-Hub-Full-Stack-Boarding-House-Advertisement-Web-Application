const Listing = require('../models/Listing');
const Review = require('../models/Review');
const Favorite = require('../models/Favorite');
const cloudinary = require('../config/cloudinary');
const fs = require('fs');
const { PLANS } = require('../config/stripe');

exports.createListing = async (req, res, next) => {
  try {
    const { title, description, price, location, amenities, propertyType, capacity } = req.body;

    const userPlan = req.user.plan || 'basic';
    const planConfig = PLANS[userPlan];

    if (planConfig.maxListings > 0) {
      const listingCount = await Listing.countDocuments({ advertiser: req.user.id });
      if (listingCount >= planConfig.maxListings) {
        return res.status(403).json({
          success: false,
          message: `Your ${planConfig.name} plan allows only ${planConfig.maxListings} listings. Please upgrade to add more.`,
        });
      }
    }

    let images = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        try {
          const result = await cloudinary.uploader.upload(file.path, {
            folder: 'student-boarding-hub/listings',
            transformation: [{ width: 800, height: 600, crop: 'limit', quality: 'auto' }],
          });
          images.push({ url: result.secure_url, publicId: result.public_id });
        } catch (uploadError) {
          images.push({ url: `/uploads/${file.filename}`, publicId: null });
        } finally {
          if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
        }
      }
    }

    const parsedLocation = typeof location === 'string' ? JSON.parse(location) : location;
    const parsedAmenities = typeof amenities === 'string' ? JSON.parse(amenities) : amenities;

    const listing = await Listing.create({
      title,
      description,
      price,
      location: parsedLocation,
      images,
      amenities: parsedAmenities || [],
      propertyType,
      capacity,
      advertiser: req.user.id,
      plan: userPlan,
      isFeatured: planConfig.featured,
      status: 'pending',
    });

    res.status(201).json({
      success: true,
      message: 'Listing created successfully. It will be visible after admin approval.',
      data: { listing },
    });
  } catch (error) {
    next(error);
  }
};

exports.getListings = async (req, res, next) => {
  try {
    const {
      search,
      city,
      minPrice,
      maxPrice,
      amenities,
      propertyType,
      sort,
      page = 1,
      limit = 12,
    } = req.query;

    const query = { status: 'approved', isAvailable: true };

    if (search) {
      query.$text = { $search: search };
    }
    if (city) {
      query['location.city'] = { $regex: city, $options: 'i' };
    }
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (amenities) {
      const amenityList = amenities.split(',');
      query.amenities = { $all: amenityList };
    }
    if (propertyType) {
      query.propertyType = propertyType;
    }

    let sortOption = { isFeatured: -1, createdAt: -1 };
    if (sort === 'price_asc') sortOption = { isFeatured: -1, price: 1 };
    else if (sort === 'price_desc') sortOption = { isFeatured: -1, price: -1 };
    else if (sort === 'popular') sortOption = { isFeatured: -1, views: -1 };
    else if (sort === 'newest') sortOption = { isFeatured: -1, createdAt: -1 };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Listing.countDocuments(query);

    const listings = await Listing.find(query)
      .populate('advertiser', 'name email avatar')
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit));

    const listingsWithRatings = await Promise.all(
      listings.map(async (listing) => {
        const ratingData = await Review.calculateAverageRating(listing._id);
        const obj = listing.toObject();
        obj.averageRating = ratingData.averageRating;
        obj.numReviews = ratingData.numReviews;
        return obj;
      })
    );

    res.status(200).json({
      success: true,
      data: {
        listings: listingsWithRatings,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id).populate('advertiser', 'name email phone avatar bio');

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    listing.views += 1;
    await listing.save({ validateBeforeSave: false });

    const ratingData = await Review.calculateAverageRating(listing._id);
    const reviews = await Review.find({ listing: listing._id })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(10);

    let isFavorited = false;
    if (req.user) {
      const fav = await Favorite.findOne({ user: req.user.id, listing: listing._id });
      isFavorited = !!fav;
    }

    const listingObj = listing.toObject();
    listingObj.averageRating = ratingData.averageRating;
    listingObj.numReviews = ratingData.numReviews;
    listingObj.reviews = reviews;
    listingObj.isFavorited = isFavorited;

    res.status(200).json({ success: true, data: { listing: listingObj } });
  } catch (error) {
    next(error);
  }
};

exports.getFeaturedListings = async (req, res, next) => {
  try {
    const listings = await Listing.find({
      status: 'approved',
      isAvailable: true,
      isFeatured: true,
    })
      .populate('advertiser', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(8);

    res.status(200).json({ success: true, data: { listings } });
  } catch (error) {
    next(error);
  }
};

exports.updateListing = async (req, res, next) => {
  try {
    let listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    if (listing.advertiser.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this listing' });
    }

    const { title, description, price, location, amenities, propertyType, capacity, isAvailable } = req.body;
    const updates = {};

    if (title) updates.title = title;
    if (description) updates.description = description;
    if (price !== undefined) updates.price = price;
    if (location) updates.location = typeof location === 'string' ? JSON.parse(location) : location;
    if (amenities) updates.amenities = typeof amenities === 'string' ? JSON.parse(amenities) : amenities;
    if (propertyType) updates.propertyType = propertyType;
    if (capacity) updates.capacity = capacity;
    if (isAvailable !== undefined) updates.isAvailable = isAvailable;

    if (req.files && req.files.length > 0) {
      const newImages = [];
      for (const file of req.files) {
        try {
          const result = await cloudinary.uploader.upload(file.path, {
            folder: 'student-boarding-hub/listings',
            transformation: [{ width: 800, height: 600, crop: 'limit', quality: 'auto' }],
          });
          newImages.push({ url: result.secure_url, publicId: result.public_id });
        } catch (uploadError) {
          newImages.push({ url: `/uploads/${file.filename}`, publicId: null });
        } finally {
          if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
        }
      }
      updates.images = [...listing.images, ...newImages];
    }

    listing = await Listing.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Listing updated successfully',
      data: { listing },
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    if (listing.advertiser.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this listing' });
    }

    for (const image of listing.images) {
      if (image.publicId) {
        try {
          await cloudinary.uploader.destroy(image.publicId);
        } catch (err) {
          console.error('Error deleting image from cloudinary:', err.message);
        }
      }
    }

    await Review.deleteMany({ listing: listing._id });
    await Favorite.deleteMany({ listing: listing._id });
    await listing.deleteOne();

    res.status(200).json({ success: true, message: 'Listing deleted successfully' });
  } catch (error) {
    next(error);
  }
};

exports.getMyListings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { advertiser: req.user.id };
    if (status) query.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Listing.countDocuments(query);

    const listings = await Listing.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const listingsWithRatings = await Promise.all(
      listings.map(async (listing) => {
        const ratingData = await Review.calculateAverageRating(listing._id);
        const obj = listing.toObject();
        obj.averageRating = ratingData.averageRating;
        obj.numReviews = ratingData.numReviews;
        return obj;
      })
    );

    res.status(200).json({
      success: true,
      data: {
        listings: listingsWithRatings,
        pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.removeListingImage = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    if (listing.advertiser.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { imageIndex } = req.body;
    if (imageIndex === undefined || imageIndex < 0 || imageIndex >= listing.images.length) {
      return res.status(400).json({ success: false, message: 'Invalid image index' });
    }

    const image = listing.images[imageIndex];
    if (image.publicId) {
      try {
        await cloudinary.uploader.destroy(image.publicId);
      } catch (err) {
        console.error('Error deleting image:', err.message);
      }
    }

    listing.images.splice(imageIndex, 1);
    await listing.save();

    res.status(200).json({ success: true, message: 'Image removed', data: { listing } });
  } catch (error) {
    next(error);
  }
};
