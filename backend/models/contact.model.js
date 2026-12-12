import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema({
  firstname:   { type: String, required: true },
  lastname:    { type: String, required: true },
  email:       { type: String, required: true },
  contactNumber: { type: String }
});

export default mongoose.model('Contact', contactSchema, 'contacts');