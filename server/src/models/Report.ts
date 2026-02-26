import mongoose, { Schema, Document } from 'mongoose';

export interface IReport extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  pdfUrl?: string;
  studentIds: mongoose.Types.ObjectId[];
  teacherIds: mongoose.Types.ObjectId[];
  parentIds: mongoose.Types.ObjectId[];
  studentId?: mongoose.Types.ObjectId;
  teacherId?: mongoose.Types.ObjectId;
  adminId: mongoose.Types.ObjectId;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SENT_TO_TEACHER' | 'SENT_TO_RECIPIENTS';
  generatedBy: 'ADMIN';
  sentToTeacherAt: Date;
  teacherActionAt?: Date;
  approvedBy?: mongoose.Types.ObjectId;
  sentToStudentAt?: Date;
  sentToParentAt?: Date;
  feedback?: string;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ReportSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  pdfUrl: { type: String },
  studentIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  teacherIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  parentIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  studentId: { type: Schema.Types.ObjectId, ref: 'User' },
  teacherId: { type: Schema.Types.ObjectId, ref: 'User' },
  adminId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  status: {
    type: String,
    enum: ['PENDING', 'APPROVED', 'REJECTED', 'SENT_TO_TEACHER', 'SENT_TO_RECIPIENTS'],
    default: 'PENDING',
  },
  generatedBy: {
    type: String,
    enum: ['ADMIN'],
    default: 'ADMIN',
  },
  sentToTeacherAt: { type: Date, default: Date.now },
  teacherActionAt: { type: Date },
  approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  sentToStudentAt: { type: Date },
  sentToParentAt: { type: Date },
  feedback: { type: String },
  rejectionReason: { type: String },
}, { timestamps: true });

export const Report = mongoose.model<IReport>('Report', ReportSchema);
