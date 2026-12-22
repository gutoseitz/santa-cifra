import { useState } from "react";
import { songs, type Author } from "../data/songs";
import StainedGlass from "./StainedGlass";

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

  const song = songs.find((item) => item.author === author.slug);
  return (
    <StainedGlass
      category={song?.category ?? "Orações"}
      className={className}
    />
  );
};

export default AuthorImage;
