import { Router } from 'express';
import Part from '../models/Part.js';
import { HttpError } from '../services/bom.js';
import { DEFAULT_MODEL, MAX_TEXT_LENGTH, parsePartsList } from '../services/partsParser.js';

// POST /api/parse-parts
// Header: x-anthropic-api-key  (the caller's own key; used for this request only)
// Body:   { text }
// Returns { items: [{ partId, name, quantity, sourceText }], unmatched: [{ text, reason }], model }
export function createParserRouter({ fetchImpl = (...args) => fetch(...args), getModel = () => process.env.ANTHROPIC_MODEL || DEFAULT_MODEL } = {}) {
  const router = Router();

  router.post('/', async (req, res, next) => {
    try {
      const apiKey = req.get('x-anthropic-api-key')?.trim();
      if (!apiKey) throw new HttpError(401, 'Enter your Anthropic API key to use the parser.');
      if (apiKey.length > 400 || /\s/.test(apiKey)) throw new HttpError(401, 'That does not look like a valid API key.');

      const text = req.body?.text;
      if (typeof text !== 'string' || !text.trim()) throw new HttpError(400, 'Paste a parts list to parse.');
      if (text.length > MAX_TEXT_LENGTH) throw new HttpError(400, `That list is too long (the limit is ${MAX_TEXT_LENGTH} characters).`);

      const parts = await Part.find().lean();
      if (parts.length === 0) throw new HttpError(400, 'The parts catalog is empty. Add some parts first.');
      const catalog = parts.map(({ _id, name, category, description }) => ({ _id, name, category, description }));

      res.json(await parsePartsList({ apiKey, text, catalog, model: getModel(), fetchImpl }));
    } catch (err) {
      next(err);
    }
  });

  return router;
}

export default createParserRouter();
