import mongoose from "./userDatabase";
import userDataSchema from "./userDataSchema";

const UserDataModel = mongoose.model("UserData", userDataSchema);

export default UserDataModel;
