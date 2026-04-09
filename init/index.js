let initData = require("./data.js");
const mongoose = require("mongoose");
const Listing = require("../models/listing.js");

let MONGO_URL = "mongodb://localhost:27017/Air-BNB";

main()
  .then(() => {
    console.log("Connnected to DB");
  })
  .catch((err) => {
    console.log("Connection lost");
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}

const init = async () => {
  await Listing.deleteMany({});
  initData.data = initData.data.map((obj) => ({
    ...obj,
    owner: "695ef538c31fabd8a39665b3",
  }));
  await Listing.insertMany(initData.data);
  console.log("Data reinitialized.");
};

init();
