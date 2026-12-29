import { useParams, useSearchParams } from "react-router";
import AddToList from "../components/AddToList";
import ListNavigator from "../components/ListNavigator";
import RecordingView from "../components/RecordingView";
import SongView from "../components/SongView";
import { findRecording } from "../data/recordings";
import { authorName, findSong } from "../data/songs";
import { useAccount } from "../utils/account";
import { usePublishedSlugs } from "../utils/publishedSheets";
import { loadSheet } from "../utils/savedSheets";
import { useSetlists } from "../utils/setlists";
import { useCountView } from "../utils/songViews";
import NotFound from "./NotFound";

const SongPage = () => {
  const { slug = "" } = useParams();
  const [params] = useSearchParams();
  const publishedSlugs = usePublishedSlugs();
  const { session } = useAccount();
  const setlists = useSetlists();
  const list =
    session &&
    setlists.find(
      ({ id, slugs }) => id === params.get("list") && slugs.includes(slug),
    );
  const navigator = list && <ListNavigator list={list} slug={slug} />;

  const song = findSong(slug);
  // Uma cifra que só a pessoa tem não entra na conta das mais vistas.
  useCountView(slug, Boolean(song || findRecording(slug)));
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

  const exists =
    findRecording(slug) || loadSheet(slug) || publishedSlugs.has(slug) || list;
  if (exists)
    return (
      <>
        {navigator}
        <RecordingView key={slug} slug={slug} />
      </>
    );

  return <NotFound />;
};

export default SongPage;
