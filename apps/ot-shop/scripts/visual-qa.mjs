#!/usr/bin/env node
/**
 * Optional visual QA. Sends snapshot PNGs to a Hugging Face vision model.
 * Opt in with VISUAL_QA=1. Never runs in CI by default.
 *
 * Usage:
 *   VISUAL_QA=1 HF_TOKEN=... node scripts/visual-qa.mjs docs/ot-shop/v0.6.12
 */

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

if (process.env.VISUAL_QA !== '1') {
  console.error('Visual QA is opt-in. Re-run with VISUAL_QA=1.');
  process.exit(1);
}

const token = process.env.HF_TOKEN?.trim();
if (!token) {
  console.error('HF_TOKEN is required and must not be committed.');
  process.exit(1);
}

const dir =
  process.argv[2] || join(process.cwd(), '..', '..', 'docs', 'ot-shop', 'v0.6.12');
const images = readdirSync(dir).filter((name) => name.toLowerCase().endsWith('.png'));
if (images.length === 0) {
  console.error(`No PNG snapshots found in ${dir}`);
  process.exit(1);
}

const model = process.env.HF_VISION_MODEL || 'Qwen/Qwen2.5-VL-7B-Instruct';
const findings = [];

for (const image of images) {
  const bytes = readFileSync(join(dir, image)).toString('base64');
  const response = await fetch('https://router.huggingface.co/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Review this shopping app screenshot. Report clipped text, overlapping elements, contrast problems, and broken layout. If none, say clean.',
            },
            {
              type: 'image_url',
              image_url: { url: `data:image/png;base64,${bytes}` },
            },
          ],
        },
      ],
    }),
  });
  const payload = await response.json();
  const text =
    payload?.choices?.[0]?.message?.content ||
    payload?.error ||
    `Request failed (${response.status})`;
  findings.push(`## ${image}\n\n${text}\n`);
}

const report = `# Visual QA\n\nModel: ${model}\n\n${findings.join('\n')}`;
const reportPath = join(dir, 'VISUAL_QA.md');
writeFileSync(reportPath, report);
console.log(`Wrote ${reportPath}`);
