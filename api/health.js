export default function handler(req, res) {
  res.json({ roll_no: process.env.ROLL_NO || 'SET_ROLL_NO', problem: 2,
    commit: (process.env.VERCEL_GIT_COMMIT_SHA || 'local').slice(0, 7) });
}
