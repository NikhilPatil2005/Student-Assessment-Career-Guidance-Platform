import mongoose, { Document, Schema } from 'mongoose';

export interface ICareerDescription extends Document {
  title: string;
  description: string;
  category: string;
  requiredSkills: string[];
  educationPath: string;
  jobOutlook: string;
  salaryRange: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CareerDescriptionSchema = new Schema<ICareerDescription>({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['STEM', 'Arts', 'Business', 'Healthcare', 'Education', 'Sports', 'Technology', 'Law', 'Media', 'Other'],
    default: 'Other'
  },
  requiredSkills: [{
    type: String,
    trim: true
  }],
  educationPath: {
    type: String,
    required: true,
    trim: true
  },
  jobOutlook: {
    type: String,
    trim: true
  },
  salaryRange: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
CareerDescriptionSchema.index({ category: 1, isActive: 1 });
CareerDescriptionSchema.index({ title: 'text', description: 'text' });

export default mongoose.model<ICareerDescription>('CareerDescription', CareerDescriptionSchema);
