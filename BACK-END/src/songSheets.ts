import type { Query } from "./database.ts";

// Copia a cifra aprovada para a música. Daqui em diante ela não depende mais da conta.
export const publishToSong = async (query: Query, sheetId: number) => {
  await query(
    `INSERT INTO song_sheets (slug, text, rights, rights_note, contributor_id)
     SELECT slug, text, rights, rights_note, user_id FROM sheets WHERE id = $1
     ON CONFLICT (slug) DO UPDATE SET
       text = excluded.text,
       rights = excluded.rights,
       rights_note = excluded.rights_note,
       contributor_id = excluded.contributor_id,
       updated_at = now()`,
    [sheetId],
  );
  await query(
    `UPDATE sheets SET status = 'private'
     WHERE status = 'published' AND id <> $1
       AND slug = (SELECT slug FROM sheets WHERE id = $1)`,
    [sheetId],
  );
  await query("UPDATE sheets SET status = 'published' WHERE id = $1", [
    sheetId,
  ]);
};
