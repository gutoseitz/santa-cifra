import { songs } from "../data/songs";
import SongList from "./SongList";

type Props = { moments: { label: string; slugs: string[] }[] };

const MassRepertoire = ({ moments }: Props) => {
  return (
    <div className="flex flex-col gap-8">
      {moments.map((moment) => (
        <section key={moment.label}>
          <h3 className="text-gold mb-2 text-lg font-semibold">
            {moment.label}
          </h3>
          <SongList
            songs={songs.filter((song) => moment.slugs.includes(song.slug))}
          />
        </section>
      ))}
    </div>
  );
};

export default MassRepertoire;
