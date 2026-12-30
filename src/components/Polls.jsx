import { ref, update, increment } from "firebase/database";
import { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  getLocalStorageItem,
  LOCAL_STORAGE_KEYS,
  setLocalStorageItem,
} from "../utils/localStorage";
import PollsCard from "./PollsCard";
import firebaseService from "../services/firebase";

const Polls = () => {
  const [polls, setPolls] = useState([]);
  const alreadyVotedPolls = getLocalStorageItem(LOCAL_STORAGE_KEYS.POLLS_VOTED);

  const onChangeVote = async (e, pollKey) => {
    try {
      const keyRef = ref(db, `polls/${pollKey}/options/${e.target.value}`);
      await update(keyRef, { vote: increment(1) });
      updateLocalStorage(pollKey, e.target.value);
    } catch (err) {
      console.log(err);
    }
  };

  const updateLocalStorage = (pollKey, optionKey) => {
    const prevPolls = getLocalStorageItem(LOCAL_STORAGE_KEYS.POLLS_VOTED);
    const updatedPolls = { ...prevPolls, [pollKey]: optionKey };
    setLocalStorageItem("pollsVoted", updatedPolls);
  };

  const generateResult = (options) => {
    return options.reduce((acc, curr) => {
      acc[curr.id] = curr;
      return acc;
    }, {});
  };

  const parseAndSetPollsData = (data) => {
    const pollKeys = Object.keys(data);
    const tranformedData = pollKeys.map((pollKey) => {
      const optionKeys = Object.keys(data[pollKey].options);
      const options = optionKeys.map((option) => {
        return {
          value: data[pollKey].options[option].value,
          vote: data[pollKey].options[option].vote,
          id: option,
        };
      });

      return {
        title: data[pollKey].title,
        id: pollKey,
        options,
        results: generateResult(options),
      };
    });
    setPolls(tranformedData);
  };

  useEffect(() => {
    const unsubscribe = firebaseService.getPolls(parseAndSetPollsData);

    return () => {
      unsubscribe();
    };
  }, []);

  return (
    <div style={{ marginTop: "20px" }}>
      Polls
      {polls.map((poll) => (
        <PollsCard
          poll={poll}
          alreadyVotedPolls={alreadyVotedPolls}
          onChangeVote={onChangeVote}
          key={poll.id}
        />
      ))}
    </div>
  );
};

export default Polls;
