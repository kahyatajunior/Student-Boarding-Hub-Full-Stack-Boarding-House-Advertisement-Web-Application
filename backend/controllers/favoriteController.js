const Favorite = require('../models/Favorite');

exports.toggleFavorite = async (req, res, next) => {
  try {
    const { listingId } = req.params;

    const existing = await Favorite.findOne({ user: req.user.id, listing: listingId });

    if (existing) {
      await existing.deleteOne();
      return res.status(200).json({
        success: true,
        message: 'Listing removed from favorites',
        data: { isFavorited: false },
      });
    }

    await Favorite.create({ user: req.user.id, listing: listingId });

    res.status(201).json({
      success: true,
      message: 'Listing added to favorites',
      data: { isFavorited: true },
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyFavorites = async (req, res, next) => {
  try {
    const { page = 1, limit = 12 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const total = await Favorite.countDocuments({ user: req.user.id });
    const favorites = await Favorite.find({ user: req.user.id })
      .populate({
        path: 'listing',
        populate: { path: 'advertiser', select: 'name avatar' },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const listings = favorites.filter((f) => f.listing).map((f) => f.listing);

    res.status(200).json({
      success: true,
      data: {
        listings,
        pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
      },
    });
  } catch (error) {
    next(error);
  }
};
