
import mongoose from "mongoose";


main().catch(err => console.log(err));

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/three-mens-morris').then(()=>console.log("db is connected"));

}

export default  mongoose;