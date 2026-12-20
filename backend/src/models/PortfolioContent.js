import mongoose from 'mongoose'

const portfolioContentSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      default: 'main',
      unique: true,
      index: true,
    },
    profile: { type: mongoose.Schema.Types.Mixed, required: true },
    skills: { type: [mongoose.Schema.Types.Mixed], default: [] },
    projects: { type: [mongoose.Schema.Types.Mixed], default: [] },
    certificates: { type: [mongoose.Schema.Types.Mixed], default: [] },
    resumeUrl: { type: String, default: '' },
    resumeFileName: { type: String, default: 'Nouriensha_Nasar_Resume.pdf' },
  },
  { timestamps: true }
)

export const PortfolioContent = mongoose.model('PortfolioContent', portfolioContentSchema)
