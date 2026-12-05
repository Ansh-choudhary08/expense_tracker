import { Router } from 'express';
import mongoose from 'mongoose';
import { validateExpenseInput } from '../utils/validation.js';
import { requireAuth } from '../middleware/auth.js';
import { Expense } from '../models/Expense.js';

const router = Router();

router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const expenses = await Expense.find({ user: req.userId }).sort({ date: -1, createdAt: -1 });
    return res.json({ expenses: expenses.map((doc) => doc.toJSON()) });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const payload = {
      title: req.body?.title,
      amount: req.body?.amount,
      category: req.body?.category,
      date: req.body?.date,
      note: req.body?.note,
    };
    const { valid, errors } = validateExpenseInput(payload);
    if (!valid) {
      return res.status(400).json({ error: 'Validation failed.', errors });
    }

    const expense = await Expense.create({
      user: req.userId,
      title: payload.title.trim(),
      amount: Number(Number(payload.amount).toFixed(2)),
      category: payload.category,
      date: payload.date,
      note: typeof req.body?.note === 'string' ? req.body.note.trim() : '',
    });

    return res.status(201).json({ expense: expense.toJSON() });
  } catch (err) {
    return next(err);
  }
});

router.post('/bulk', async (req, res, next) => {
  try {
    const rows = Array.isArray(req.body?.expenses) ? req.body.expenses : null;
    if (!rows) {
      return res.status(400).json({ error: 'Request body must contain an expenses array.' });
    }
    if (rows.length > 500) {
      return res.status(400).json({ error: 'Cannot import more than 500 expenses at once.' });
    }

    const docsToInsert = [];
    let skippedCount = 0;

    for (const row of rows) {
      const { valid } = validateExpenseInput({
        title: row?.title,
        amount: row?.amount,
        category: row?.category,
        date: row?.date,
      });

      if (!valid) {
        skippedCount += 1;
        continue;
      }

      docsToInsert.push({
        user: req.userId,
        title: row.title.trim(),
        amount: Number(Number(row.amount).toFixed(2)),
        category: row.category,
        date: row.date,
        note: typeof row.note === 'string' ? row.note.trim() : '',
      });
    }

    const inserted = docsToInsert.length > 0 ? await Expense.insertMany(docsToInsert) : [];

    return res.status(201).json({
      importedCount: inserted.length,
      skippedCount,
      expenses: inserted.map((doc) => doc.toJSON()),
    });
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ error: 'Expense not found.' });
    }

    const existing = await Expense.findOne({ _id: id, user: req.userId });
    if (!existing) {
      return res.status(404).json({ error: 'Expense not found.' });
    }

    const merged = {
      title: req.body?.title !== undefined ? req.body.title : existing.title,
      amount: req.body?.amount !== undefined ? req.body.amount : existing.amount,
      category: req.body?.category !== undefined ? req.body.category : existing.category,
      date: req.body?.date !== undefined ? req.body.date : existing.date,
      note: req.body?.note !== undefined ? req.body.note : existing.note,
    };

    const { valid, errors } = validateExpenseInput(merged);
    if (!valid) {
      return res.status(400).json({ error: 'Validation failed.', errors });
    }

    existing.title = merged.title.trim();
    existing.amount = Number(Number(merged.amount).toFixed(2));
    existing.category = merged.category;
    existing.date = merged.date;
    if (req.body?.note !== undefined) {
      existing.note = typeof req.body.note === 'string' ? req.body.note.trim() : '';
    }

    await existing.save();
    return res.json({ expense: existing.toJSON() });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ error: 'Expense not found.' });
    }

    const deleted = await Expense.findOneAndDelete({ _id: id, user: req.userId });
    if (!deleted) {
      return res.status(404).json({ error: 'Expense not found.' });
    }

    return res.json({ ok: true, id });
  } catch (err) {
    return next(err);
  }
});

router.delete('/', async (req, res, next) => {
  try {
    const result = await Expense.deleteMany({ user: req.userId });
    return res.json({ ok: true, deletedCount: result.deletedCount });
  } catch (err) {
    return next(err);
  }
});

export default router;
