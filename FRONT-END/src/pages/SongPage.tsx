import { useParams } from "react-router";
import RecordingView from "../components/RecordingView";
import SongView from "../components/SongView";
import { findRecording, findSavedRecording } from "../data/recordings";
import { authorName, findSong } from "../data/songs";
import { usePublishedSlugs } from "../utils/publishedSheets";
import { loadSheet } from "../utils/savedSheets";
import NotFound from "./NotFound";

const SongPage = () => {
  const { slug } = useParams();
  const publishedSlugs = usePublishedSlugs();
  const song = findSong(slug);
  if (song)
    return <SongView key={slug} song={{ ...song, artist: authorName(song) }} />;

  const recording =
    findRecording(slug) ??
    (slug && (loadSheet(slug) || publishedSlugs.has(slug))
      ? findSavedRecording(slug)
      : undefined);
  if (recording) return <RecordingView key={slug} recording={recording} />;

  return <NotFound />;
};

export default SongPage;
