import mongoose from "mongoose";

const videoSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  file_id: { type: String, required: true },
});

export default mongoose.model("Video", videoSchema);