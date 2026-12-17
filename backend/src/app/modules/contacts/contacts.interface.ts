import { Document, Types } from "mongoose";

export interface IContact extends Document {
  fullName: string;
  emailAddress: string;
  phone: string;
  services?: Types.ObjectId;
  products?: Types.ObjectId;
  message: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
