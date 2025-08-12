import mongoose from 'mongoose';

const campaignSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Campaign name is required'],
    trim: true,
    maxLength: [200, 'Campaign name cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Campaign description is required'],
    maxLength: [1000, 'Description cannot exceed 1000 characters']
  },
  type: {
    type: String,
    enum: ['email', 'sms', 'social_media', 'paid_ads', 'content', 'webinar', 'event'],
    required: [true, 'Campaign type is required']
  },
  status: {
    type: String,
    enum: ['draft', 'scheduled', 'active', 'paused', 'completed', 'cancelled'],
    default: 'draft'
  },
  budget: {
    type: Number,
    min: 0,
    default: 0
  },
  spent: {
    type: Number,
    min: 0,
    default: 0
  },
  targetAudience: {
    segments: [{
      type: String,
      enum: ['premium', 'regular', 'vip', 'new', 'all']
    }],
    demographics: {
      minAge: { type: Number, min: 0, max: 120 },
      maxAge: { type: Number, min: 0, max: 120 },
      gender: { type: String, enum: ['male', 'female', 'all'], default: 'all' },
      location: [String]
    },
    totalSize: { type: Number, default: 0 }
  },
  content: {
    subject: String,
    message: String,
    imageUrl: String,
    callToAction: {
      text: String,
      link: String
    }
  },
  schedule: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    timezone: {
      type: String,
      default: 'UTC'
    }
  },
  analytics: {
    sent: { type: Number, default: 0 },
    delivered: { type: Number, default: 0 },
    opened: { type: Number, default: 0 },
    clicked: { type: Number, default: 0 },
    converted: { type: Number, default: 0 },
    unsubscribed: { type: Number, default: 0 },
    revenue: { type: Number, default: 0 }
  },
  tags: [{
    type: String,
    trim: true
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

campaignSchema.index({ type: 1 });
campaignSchema.index({ status: 1 });
campaignSchema.index({ 'schedule.startDate': 1 });
campaignSchema.index({ 'schedule.endDate': 1 });
campaignSchema.index({ createdBy: 1 });
campaignSchema.index({ createdAt: -1 });

campaignSchema.virtual('deliveryRate').get(function() {
  return this.analytics.sent > 0 ? (this.analytics.delivered / this.analytics.sent * 100).toFixed(2) : 0;
});

campaignSchema.virtual('openRate').get(function() {
  return this.analytics.delivered > 0 ? (this.analytics.opened / this.analytics.delivered * 100).toFixed(2) : 0;
});

campaignSchema.virtual('clickRate').get(function() {
  return this.analytics.opened > 0 ? (this.analytics.clicked / this.analytics.opened * 100).toFixed(2) : 0;
});

campaignSchema.virtual('conversionRate').get(function() {
  return this.analytics.clicked > 0 ? (this.analytics.converted / this.analytics.clicked * 100).toFixed(2) : 0;
});

campaignSchema.virtual('roi').get(function() {
  return this.spent > 0 ? (((this.analytics.revenue - this.spent) / this.spent) * 100).toFixed(2) : 0;
});

campaignSchema.pre('save', function(next) {
  if (this.schedule.endDate <= this.schedule.startDate) {
    next(new Error('End date must be after start date'));
  } else {
    next();
  }
});

const Campaign = mongoose.model('Campaign', campaignSchema);

export default Campaign;