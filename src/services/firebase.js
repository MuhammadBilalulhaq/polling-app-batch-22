import { onValue, ref } from "firebase/database";
import { db } from "../firebase";

const firebaseService = {
  getPolls: (callback) => {
    return onValue(ref(db, "polls"), (snapshot) => {
      const data = snapshot.val() || {};
      callback(data)
    });
  },
  updatePoll: () => {},
  deletePoll: () => {},
  createPoll: () => {

  }
};

export default firebaseService;
