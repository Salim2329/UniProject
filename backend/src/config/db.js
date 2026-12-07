import mongoose from "mongoose";

export const connectDatabase = async (uri) => {
  await mongoose.connect(uri);
  await mongoose.connection.syncIndexes();
};

export const disconnectDatabase = () => mongoose.disconnect();
