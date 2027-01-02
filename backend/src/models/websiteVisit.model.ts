import mongoose from "mongoose";

const { Schema } = mongoose;

export interface IWebsiteVisitDaily {
  date: string;
  uniqueVisitors: number;
  pageViews: number;
}

export interface IWebsiteVisitorPing {
  sessionKey: string;
  expiresAt: Date;
}

const websiteVisitDailySchema = new Schema<IWebsiteVisitDaily>(
  {
    date: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    uniqueVisitors: {
      type: Number,
      default: 0,
      min: 0,
    },
    pageViews: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

const websiteVisitorPingSchema = new Schema<IWebsiteVisitorPing>(
  {
    sessionKey: {
      type: String,
      required: true,
      unique: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 },
    },
  },
  {
    timestamps: false,
  }
);

export const WebsiteVisitDaily =
  (mongoose.models.WebsiteVisitDaily as mongoose.Model<IWebsiteVisitDaily> | undefined) ||
  mongoose.model<IWebsiteVisitDaily>("WebsiteVisitDaily", websiteVisitDailySchema);

export const WebsiteVisitorPing =
  (mongoose.models.WebsiteVisitorPing as mongoose.Model<IWebsiteVisitorPing> | undefined) ||
  mongoose.model<IWebsiteVisitorPing>("WebsiteVisitorPing", websiteVisitorPingSchema);
