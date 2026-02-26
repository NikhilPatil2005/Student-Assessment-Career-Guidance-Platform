import mongoose, { Document, Schema } from 'mongoose';

export type QuestionCategory = 'Personality' | 'Aptitude' | 'Interest' | 'Logic';
export type QuestionSubCategory = 'Numerical' | 'Verbal' | 'Spatial' | 'Analytical' | 'Creative' | 'Social' | 'Technical';

export interface IQuestion extends Document {
  text: string;
  options: string[];
  correctOption: number;
  category: QuestionCategory;
  subCategory: QuestionSubCategory;
  grade: number;
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema = new Schema<IQuestion>({
  text: {
    type: String,
    required: true,
    trim: true
  },
  options: {
    type: [String],
    required: true,
    validate: {
      validator: function(v: string[]) {
        return v.length >= 2 && v.length <= 6;
      },
      message: 'Questions must have between 2 and 6 options'
    }
  },
  correctOption: {
    type: Number,
    required: true,
    min: 0,
    max: 5
  },
  category: {
    type: String,
    enum: ['Personality', 'Aptitude', 'Interest', 'Logic'],
    required: true
  },
  subCategory: {
    type: String,
    enum: ['Numerical', 'Verbal', 'Spatial', 'Analytical', 'Creative', 'Social', 'Technical'],
    required: true
  },
  grade: {
    type: Number,
    required: true,
    min: 8,
    max: 12
  }
}, {
  timestamps: true
});

// Index for efficient queries
QuestionSchema.index({ category: 1, grade: 1 });
QuestionSchema.index({ subCategory: 1, grade: 1 });

export default mongoose.model<IQuestion>('Question', QuestionSchema);
