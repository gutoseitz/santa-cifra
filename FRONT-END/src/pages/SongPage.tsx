import { useParams, useSearchParams } from "react-router";
import AddToList from "../components/AddToList";
import ListNavigator from "../components/ListNavigator";
import RecordingView from "../components/RecordingView";
import SongView from "../components/SongView";
import { findRecording, findSavedRecording } from "../data/recordings";
import { authorName, findSong } from "../data/songs";
import { usePublishedSlugs } from "../utils/publishedSheets";
import { loadSheet } from "../utils/savedSheets";
import { useSetlists } from "../utils/setlists";
import NotFound from "./NotFound";

const SongPage = () => {
  const { slug = "" } = useParams();
  const [params] = useSearchParams();
  const publishedSlugs = usePublishedSlugs();
  const list = useSetlists().find(
    ({ id, slugs }) => id === params.get("list") && slugs.includes(slug),
  );
  const navigator = list && <ListNavigator list={list} slug={slug} />;

  const song = findSong(slug);
  if (song)
    return (
      <>
        {navigator}
        <SongView key={slug} song={{ ...song, artist: authorName(song) }}>
          <div className="mt-5">
            <AddToList slug={slug} />
          </div>
        </SongView>
      </>
    );

  const recording =
    findRecording(slug) ??
    (loadSheet(slug) || publishedSlugs.has(slug) || list
      ? findSavedRecording(slug)
      : undefined);
  if (recording)
    return (
      <>
        {navigator}
        <RecordingView key={slug} recording={recording} />
      </>
    );

  return <NotFound />;
};

export default SongPage;
