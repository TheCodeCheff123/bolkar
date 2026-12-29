import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { Pool } from "pg";
import type { Answer } from "./types";

type Store = {
  getCache<T>(key: string): Promise<T | null>;
  setCache(key: string, value: unknown): Promise<void>;
  saveAnswer(a: Answer, audio: Buffer): Promise<void>;
  setFollowup(id: string, followup: string): Promise<void>;
  listAnswers(): Promise<Answer[]>;
  getAudio(id: string): Promise<{ audio: Buffer; mime: string } | null>;
  deleteResponse(responseId: string): Promise<void>;
};

/** True for rows that a new answer replaces. A new main answer also clears its old follow-up. */
const replaces = (a: Answer, old: Answer) =>
  old.responseId === a.responseId && old.questionId === a.questionId && (a.kind === "main" || old.kind === "followup");

// ---------- Files on your own computer ----------

function fileStore(): Store {
  const dir = path.join(process.cwd(), ".data");
  const db = path.join(dir, "answers.json");
  const audioPath = (id: string) => path.join(dir, "audio", id);
  const cachePath = (key: string) => path.join(dir, "cache", createHash("sha256").update(key).digest("hex") + ".json");
  const read = async (): Promise<Answer[]> => {
    try {
      return JSON.parse(await readFile(db, "utf8"));
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw e;
    }
  };
  // One write at a time, so two answers arriving together are both kept.
  let queue: Promise<unknown> = Promise.resolve();
  const change = (fn: (rows: Answer[]) => Answer[]) => {
    const run = queue.then(async () => {
      await mkdir(path.join(dir, "audio"), { recursive: true });
      const before = await read();
      const after = fn(before);
      await writeFile(db, JSON.stringify(after, null, 2));
      const kept = new Set(after.map((r) => r.id));
      await Promise.all(before.filter((r) => !kept.has(r.id)).map((r) => rm(audioPath(r.id), { force: true })));
    });
    queue = run.catch(() => {});
    return run;
  };
  return {
    async getCache(key) {
      try {
        return JSON.parse(await readFile(cachePath(key), "utf8"));
      } catch {
        return null;
      }
    },
    async setCache(key, value) {
      await mkdir(path.join(dir, "cache"), { recursive: true });
      await writeFile(cachePath(key), JSON.stringify(value));
    },
    async saveAnswer(a, audio) {
      await mkdir(path.join(dir, "audio"), { recursive: true });
      await writeFile(audioPath(a.id), audio);
      await change((rows) => [...rows.filter((r) => !replaces(a, r)), a]);
    },
    setFollowup: (id, followup) => change((rows) => rows.map((r) => (r.id === id ? { ...r, followup } : r))),
    listAnswers: read,
    async getAudio(id) {
      const row = (await read()).find((r) => r.id === id);
      return row ? { audio: await readFile(audioPath(id)), mime: row.mime } : null;
    },
    deleteResponse: (responseId) => change((rows) => rows.filter((r) => r.responseId !== responseId)),
  };
}

// ---------- Postgres when deployed ----------

function pgStore(url: string): Store {
  const pool = new Pool({ connectionString: url, max: 3 });
  pool.on("error", (e) => console.error("Database connection dropped:", e.message));
  // Make the tables on first use. If that fails, the next request tries again.
  let made: Promise<unknown> | null = null;
  const ready = () =>
    (made ??= pool.query(`
    create table if not exists bolkar_cache (key text primary key, value jsonb not null);
    create table if not exists bolkar_answers (
      id text primary key,
      response_id text not null,
      question_id text not null,
      kind text not null,
      data jsonb not null,
      audio bytea not null,
      created_at timestamptz not null default now(),
      unique (response_id, question_id, kind)
    );
  `).catch((e) => {
      made = null;
      throw e;
    }));
  const q = async (text: string, values: unknown[] = []) => {
    await ready();
    return pool.query(text, values);
  };
  return {
    async getCache(key) {
      return (await q("select value from bolkar_cache where key = $1", [key])).rows[0]?.value ?? null;
    },
    async setCache(key, value) {
      await q("insert into bolkar_cache values ($1, $2) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(value)]);
    },
    async saveAnswer(a, audio) {
      await ready();
      const c = await pool.connect();
      try {
        await c.query("begin");
        await c.query(
          "delete from bolkar_answers where response_id = $1 and question_id = $2 and ($3 = 'main' or kind = 'followup')",
          [a.responseId, a.questionId, a.kind],
        );
        await c.query("insert into bolkar_answers (id, response_id, question_id, kind, data, audio) values ($1,$2,$3,$4,$5,$6)", [
          a.id, a.responseId, a.questionId, a.kind, JSON.stringify(a), audio,
        ]);
        await c.query("commit");
      } catch (e) {
        await c.query("rollback");
        throw e;
      } finally {
        c.release();
      }
    },
    async setFollowup(id, followup) {
      await q("update bolkar_answers set data = jsonb_set(data, '{followup}', to_jsonb($2::text)) where id = $1", [id, followup]);
    },
    async listAnswers() {
      return (await q("select data from bolkar_answers order by created_at")).rows.map((r) => r.data);
    },
    async getAudio(id) {
      const row = (await q("select audio, data->>'mime' as mime from bolkar_answers where id = $1", [id])).rows[0];
      return row ? { audio: row.audio, mime: row.mime } : null;
    },
    async deleteResponse(responseId) {
      await q("delete from bolkar_answers where response_id = $1", [responseId]);
    },
  };
}

const g = globalThis as unknown as { bolkarStore?: Store };
export const store: Store = (g.bolkarStore ??= process.env.DATABASE_URL ? pgStore(process.env.DATABASE_URL) : fileStore());
