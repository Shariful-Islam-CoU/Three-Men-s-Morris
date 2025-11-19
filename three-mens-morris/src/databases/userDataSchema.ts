import type { use } from "react";
import mongoose from "./userDatabase"


const userDataSchema= new mongoose.Schema({
  username: {
     type: String,
     required: true,
     unique: true
    },
  password: {
     type: String,
     required: true
   },
   active: {
     type: Boolean,
     default: false
   },
   playedHistory: [
     {
       opponentName: {
         type: String,
         required: true
       },
       userPoint: {
         type: Number,
         required: true
       },
       opponentPoint: {
         type: Number,
         required: true
       }
     }
   ]
});

export default userDataSchema;
