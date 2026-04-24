const Message = require('../models/Message');
const Listing = require('../models/Listing');

exports.sendMessage = async (req, res, next) => {
  try {
    const { receiverId, content, listingId } = req.body;

    if (receiverId === req.user.id) {
      return res.status(400).json({ success: false, message: 'Cannot send message to yourself' });
    }

    const messageData = {
      sender: req.user.id,
      receiver: receiverId,
      content,
    };

    if (listingId) {
      messageData.listing = listingId;
      await Listing.findByIdAndUpdate(listingId, { $inc: { inquiries: 1 } });
    }

    const message = await Message.create(messageData);
    await message.populate('sender', 'name avatar');
    await message.populate('receiver', 'name avatar');

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: { message },
    });
  } catch (error) {
    next(error);
  }
};

exports.getConversations = async (req, res, next) => {
  try {
    const messages = await Message.aggregate([
      {
        $match: {
          $or: [
            { sender: req.user._id },
            { receiver: req.user._id },
          ],
        },
      },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: {
            $cond: [
              { $eq: ['$sender', req.user._id] },
              '$receiver',
              '$sender',
            ],
          },
          lastMessage: { $first: '$$ROOT' },
          unreadCount: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ['$receiver', req.user._id] }, { $eq: ['$isRead', false] }] },
                1,
                0,
              ],
            },
          },
        },
      },
      { $sort: { 'lastMessage.createdAt': -1 } },
    ]);

    await Message.populate(messages, [
      { path: '_id', select: 'name email avatar', model: 'User' },
      { path: 'lastMessage.listing', select: 'title', model: 'Listing' },
    ]);

    const conversations = messages.map((m) => ({
      user: m._id,
      lastMessage: m.lastMessage,
      unreadCount: m.unreadCount,
    }));

    res.status(200).json({ success: true, data: { conversations } });
  } catch (error) {
    next(error);
  }
};

exports.getMessages = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const query = {
      $or: [
        { sender: req.user.id, receiver: userId },
        { sender: userId, receiver: req.user.id },
      ],
    };

    const total = await Message.countDocuments(query);
    const messages = await Message.find(query)
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar')
      .populate('listing', 'title')
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(Number(limit));

    await Message.updateMany(
      { sender: userId, receiver: req.user.id, isRead: false },
      { isRead: true }
    );

    res.status(200).json({
      success: true,
      data: {
        messages,
        pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getUnreadCount = async (req, res, next) => {
  try {
    const count = await Message.countDocuments({ receiver: req.user.id, isRead: false });
    res.status(200).json({ success: true, data: { unreadCount: count } });
  } catch (error) {
    next(error);
  }
};
