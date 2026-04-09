const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose");
// console.log(passportLocalMongoose);
const userSchema = new Schema({
  email: {
    type: String,
    required: true,
  },
});

userSchema.plugin(passportLocalMongoose.default); // by default create username and password by salting and hashing in the Schema.
module.exports = mongoose.model("User", userSchema);
