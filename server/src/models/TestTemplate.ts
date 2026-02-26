import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ITestTemplate extends Document {
  title: string;
  description: string;
  totalTime: number;
  passingScore: number;
  questions: Types.ObjectId[];
  grade: number;
  category: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const TestTemplateSchema = new Schema<ITestTemplate>({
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
  totalTime: {
    type: Number,
    required: true,
    min: 5,
    max: 180,
    default: 30
  },
  passingScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    default: 40
  },
  questions: [{
    type: Schema.Types.ObjectId,
    ref: 'Question'
  }],
  grade: {
    type: Number,
    required: true,
    min: 8,
    max: 12
  },
  category: {
    type: String,
    required: true,
    enum: ['Personality', 'Aptitude', 'Interest', 'Logic'],
    default: 'Aptitude'
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
TestTemplateSchema.index({ grade: 1, category: 1 });

export default mongoose.model<ITestTemplate>('TestTemplate', TestTemplateSchema);
