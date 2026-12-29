import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { Answer } from "./types";

// Everything lives in one Cloudflare D1 database, recordings included.
// D1 allows 2 MB per row. A 28 second answer is a few hundred KB.

type Row = Record<string, unknown>;
type Statement = {
  bind(...values: unknown[]): Statement;
  first<T = Row>(): Promise<T | null>;
  all<T = Row>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
};
type Database = { prepare(sql: string): Statement; batch(list: Statement[]): Promise<unknown> };

async function sql(text: string, ...values: unknown[]) {
  return (await database()).prepare(text).bind(...values);
}
async function database() {
  const { env } = await getCloudflareContext({ async: true });
  const db = (env as { DB?: Database }).DB;
  if (!db) throw new Error("The D1 database is not connected. Check d1_databases in wrangler.jsonc.");
  return db;
}

export const store = {
  async getCache<T>(key: string): Promise<T | null> {
    const row = await (await sql("select value from cache where key = ?", key)).first<{ value: string }>();
    return row ? (JSON.parse(row.value) as T) : null;
  },

  async setCache(key: string, value: unknown) {
    await (await sql("insert or replace into cache (key, value) values (?, ?)", key, JSON.stringify(value))).run();
  },

  /** Saves an answer, replacing an earlier try. A new main answer also clears its old follow-up. */
  async saveAnswer(a: Answer, audio: ArrayBuffer) {
    const db = await database();
    await db.batch([
      db
        .prepare("delete from answers where response_id = ?1 and question_id = ?2 and (?3 = 'main' or kind = 'followup')")
        .bind(a.responseId, a.questionId, a.kind),
      db
        .prepare("insert into answers (id, response_id, question_id, kind, data, audio) values (?, ?, ?, ?, ?, ?)")
        .bind(a.id, a.responseId, a.questionId, a.kind, JSON.stringify(a), audio),
    ]);
  },

  async setFollowup(id: string, followup: string) {
    await (await sql("update answers set data = json_set(data, '$.followup', ?) where id = ?", followup, id)).run();
  },

  async countAnswers() {
    const row = await (await sql("select count(*) as n from answers")).first<{ n: number }>();
    return row?.n ?? 0;
  },

  /** The follow-up question this person was asked, if there was one. */
  async getFollowup(responseId: string, questionId: string) {
    const row = await (
      await sql(
        "select json_extract(data, '$.followup') as followup from answers where response_id = ? and question_id = ? and kind = 'main'",
        responseId, questionId,
      )
    ).first<{ followup: string | null }>();
    return row?.followup ?? null;
  },

  async listAnswers(): Promise<Answer[]> {
    const { results } = await (await sql("select data from answers order by created_at, rowid")).all<{ data: string }>();
    return results.map((r) => JSON.parse(r.data));
  },

  async getAudio(id: string): Promise<{ audio: Uint8Array<ArrayBuffer>; mime: string } | null> {
    const row = await (
      await sql("select audio, json_extract(data, '$.mime') as mime from answers where id = ?", id)
    ).first<{ audio: ArrayLike<number>; mime: string }>();
    return row ? { audio: new Uint8Array(row.audio), mime: row.mime } : null;
  },

  async deleteResponse(responseId: string) {
    await (await sql("delete from answers where response_id = ?", responseId)).run();
  },
};
