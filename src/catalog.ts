
export type CatalogTrack = {
  id: string;
  artist: string;
  title: string;
  cleanTitle: string;
  cleanUrl?: string;
  source?: string;
};

type Source = {
  tracks?: Record<string, any>;
  tracksStorages?: Array<{
    urlTemplate?: string;
    trackIds?: Array<number | string | { id: number | string }>;
    tracks?: Record<string, any>;
  }>;
};

export function parseFckCensorList(data: any): CatalogTrack[] {
  if (!Array.isArray(data?.sources)) {
    throw new Error("Неверный формат базы FckCensor");
  }

  const result = new Map<string, CatalogTrack>();

  for (const source of data.sources as Source[]) {
    const audioFiles = new Map<string, string>();

    for (const storage of source.tracksStorages ?? []) {
      const ids = storage.trackIds ??
        Object.keys(storage.tracks ?? {});

      for (const item of ids) {
        const id = String(
          typeof item === "object" ? item.id : item
        );

        const entry = storage.tracks?.[id];

        let path = storage.urlTemplate
          ? storage.urlTemplate.replaceAll("%%", id)
          : typeof entry === "string"
            ? entry
            : entry?.url
              ? String(entry.url)
              : "";

        if (path) {
          audioFiles.set(
            id,
            /^https?:\/\//i.test(path)
              ? path
              : `https://${path}`
          );
        }
      }
    }

    for (const [id, meta] of Object.entries(source.tracks ?? {})) {
      const audioId = String(meta.__fckCensor?.audioSourceId ?? id);
      const audioUrl = audioFiles.get(audioId);

      if (!audioUrl) continue;

      const artists = (meta.artists ?? [])
        .map((artist: any) => artist.name)
        .filter(Boolean)
        .join(", ");

      result.set(id, {
        id,
        artist: artists || "Неизвестный исполнитель",
        title: meta.title || `Трек ${id}`,
        cleanTitle: "Оригинальная аудиодорожка",
        cleanUrl: audioUrl,
        source: "FckCensorData"
      });
    }
  }

  if (!result.size) {
    throw new Error("В базе не найдены аудиозамены");
  }

  return [...result.values()].sort((a, b) =>
    a.artist.localeCompare(b.artist, "ru")
  );
}
