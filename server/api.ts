import express, { type Request, type Response, type Router } from 'express';
import { handleProcessMiningAdvisory, ledger, MODEL } from './geminiService.ts';
export const apiRouter: Router = express.Router();
apiRouter.use(express.json({ limit: '32kb' }));
function session(req: Request, res: Response) {
  const candidate = req.headers.cookie?.split(';').map(s => s.trim()).find(s => s.startsWith('pd_session='))?.slice(11);
  const id = ledger.session(candidate);
  const secure = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.setHeader('Set-Cookie', `pd_session=${id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=3600${secure ? '; Secure' : ''}`);
  res.setHeader('Cache-Control', 'no-store');
  return id;
}
apiRouter.get('/status', (req: Request, res: Response) => {
  try { const id = session(req, res); res.json({ status: 'ok', liveAiEnabled: Boolean(process.env.GEMINI_API_KEY), model: MODEL, budgetStatus: ledger.status(id) }); }
  catch { res.status(429).json({ error: 'Sitzungskapazität erreicht.' }); }
});
apiRouter.post('/gemini/process-mining', async (req: Request, res: Response) => {
  try {
    const sid = session(req, res);
    const { optIn, aggregateSummaryText, language } = req.body ?? {};
    const summary = typeof aggregateSummaryText === 'string' ? aggregateSummaryText : '';
    const lang = language === 'ru' || language === 'en' ? language : 'de';
    res.json(await handleProcessMiningAdvisory(sid, optIn === true, summary, lang));
  } catch { res.status(429).json({ success: false, error: 'Sitzungskapazität erreicht. Bitte später erneut versuchen.' }); }
});
