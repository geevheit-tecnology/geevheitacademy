import { doc, onSnapshot } from "firebase/firestore";
import { isLearningTrack, type LearningTrack } from "../domain/learningTracks";
import { db } from "./firebase";

export function trackAssignmentRef(uid: string) {
  if (!db) throw Error("Serviço indisponível.");
  return doc(db, "trainingAssignments", uid);
}

export function watchTrackAssignment(
  uid: string,
  onTrack: (track: LearningTrack | null) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    trackAssignmentRef(uid),
    (snapshot) => {
      const track: unknown = snapshot.data()?.track;
      onTrack(isLearningTrack(track) ? track : null);
    },
    onError,
  );
}
