import { useParams } from "react-router";
import RecordingView from "../components/RecordingView";
import SongView from "../components/SongView";
import { findRecording } from "../data/recordings";
import { authorName, findSong } from "../data/songs";
import NotFound from "./NotFound";

const SongPage = () => {
  const { slug } = useParams();
  const song = findSong(slug);
  if (song)
    return <SongView key={slug} song={{ ...song, artist: authorName(song) }} />;

  const recording = findRecording(slug);
  if (recording) return <RecordingView key={slug} recording={recording} />;

  return <NotFound />;
};

export default SongPage;
