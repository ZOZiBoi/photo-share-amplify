import { useEffect, useState } from "react";
import { useAuthenticator } from "@aws-amplify/ui-react";
import { fetchAuthSession } from "aws-amplify/auth";
import { generateClient } from "aws-amplify/data";
import { getUrl, uploadData } from "aws-amplify/storage";
import { get } from "aws-amplify/api";
import type { Schema } from "../amplify/data/resource";

const client = generateClient<Schema>();

type Item = { id: string; caption: string; url: string };

export default function App() {
  const { user, signOut } = useAuthenticator((ctx) => [ctx.user]);
  const [groups, setGroups] = useState<string[]>([]);
  const [photos, setPhotos] = useState<Item[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState("");
  const [apiResult, setApiResult] = useState("");

  async function loadPhotos() {
    const { data } = await client.models.Photo.list();
    const items = await Promise.all(
      data.map(async (p) => ({
        id: p.id,
        caption: p.caption ?? "",
        url: (await getUrl({ path: p.path })).url.toString(),
      })),
    );
    setPhotos(items);
  }

  useEffect(() => {
    fetchAuthSession().then((s) =>
      setGroups(
        (s.tokens?.idToken?.payload["cognito:groups"] as string[]) ?? [],
      ),
    );
    loadPhotos();
  }, []);

  async function upload() {
    if (!file) return;
    const path = `photos/${Date.now()}-${file.name}`;
    await uploadData({ path, data: file }).result;
    await client.models.Photo.create({ path, caption });
    setFile(null);
    setCaption("");
    loadPhotos();
  }

  async function callRest() {
    const session = await fetchAuthSession();
    const res = await get({
      apiName: "photoRestApi",
      path: "hello",
      options: {
        headers: { Authorization: session.tokens?.idToken?.toString() ?? "" },
      },
    }).response;
    setApiResult(JSON.stringify(await res.body.json(), null, 2));
  }

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: 20 }}>
      <h1>Photo Share</h1>
      <p>
        Signed in as <b>{user?.signInDetails?.loginId ?? user?.username}</b> |
        Groups: <b>{groups.join(", ") || "none"}</b>{" "}
        <button onClick={signOut}>Sign out</button>
      </p>

      <h2>Upload (S3 + AppSync)</h2>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
      />
      <input
        placeholder="Caption"
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
      />
      <button onClick={upload} disabled={!file}>
        Upload
      </button>

      <h2>REST API (API Gateway + Lambda)</h2>
      <button onClick={callRest}>Call /hello</button>
      {apiResult && <pre>{apiResult}</pre>}

      <h2>Gallery</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {photos.map((p) => (
          <figure key={p.id} style={{ margin: 0 }}>
            <img src={p.url} alt={p.caption} width={200} />
            <figcaption>{p.caption}</figcaption>
          </figure>
        ))}
      </div>
    </main>
  );
}
