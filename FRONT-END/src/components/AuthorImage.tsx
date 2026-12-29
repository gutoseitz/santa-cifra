import { useState } from "react";
import type { Author } from "../data/songs";
import SongCover from "./SongCover";

type Props = { author: Author; className?: string };

const AuthorImage = ({ author, className = "" }: Props) => {
  const [failed, setFailed] = useState(false);

  if (author.photo && !failed) {
    return (
      <img
        src={author.photo.src}
        alt=""
        onError={() => setFailed(true)}
        className={`object-cover ${className}`}
        style={{ objectPosition: author.photo.position }}
      />
    );
  }

  return (
    <SongCover slug={author.slug} title={author.name} className={className} />
  );
};

export default AuthorImage;
