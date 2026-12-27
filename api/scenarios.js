import { neon } from '@neondatabase/serverless';
import { randomUUID } from 'node:crypto';
import { validate } from '../lib/calc.js';

export default async function handler(req, res) {
  try {
    const sql = neon(process.env.DATABASE_URL);
    await sql`CREATE TABLE IF NOT EXISTS scenarios (id text PRIMARY KEY, workload jsonb NOT NULL, created_at timestamptz DEFAULT now())`;
    if (req.method === 'POST') {
      const error = validate(req.body);
      if (error) return res.status(400).json({ error });
      const id = randomUUID().slice(0, 8);
      await sql`INSERT INTO scenarios (id, workload) VALUES (${id}, ${JSON.stringify(req.body)})`;
      return res.status(201).json({ id });
    }
    const rows = await sql`SELECT workload FROM scenarios WHERE id = ${String(req.query.id)}`;
    if (!rows.length) return res.status(404).json({ error: `No scenario with id ${req.query.id}` });
    res.json(rows[0].workload);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Database is not reachable. Check DATABASE_URL.' });
  }
}
