import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const BACKEND_ROOT = path.resolve(import.meta.dirname, '..');
const ALLOWED_FLOAT_FIELDS = new Set(['latitude', 'longitude']);

function collectSourceFiles(dir: string): string[] {
  const entries = readdirSync(dir);
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry);
    const stat = statSync(fullPath);

    if (stat.isDirectory()) {
      if (entry === 'generated' || entry === 'node_modules' || entry === 'dist') {
        continue;
      }
      files.push(...collectSourceFiles(fullPath));
    } else if (entry.endsWith('.ts') && !entry.endsWith('.spec.ts')) {
      files.push(fullPath);
    }
  }

  return files;
}

describe('Deterministic Architecture & Security Guardrails', () => {
  it('forbids Float type for monetary/non-coordinate columns in prisma/schema.prisma', () => {
    const schemaPath = path.join(BACKEND_ROOT, 'prisma', 'schema.prisma');
    const lines = readFileSync(schemaPath, 'utf8').split(/\r?\n/);
    const violations: string[] = [];

    lines.forEach((line, index) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('/*')) {
        return;
      }

      const match = /^([a-zA-Z_][a-zA-Z0-9_]*)\s+Float(\?|\[\])?\b/.exec(
        trimmed,
      );
      if (match && !ALLOWED_FLOAT_FIELDS.has(match[1])) {
        violations.push(`Line ${index + 1}: ${trimmed}`);
      }
    });

    expect(violations).toEqual([]);
  });

  it('forbids $queryRawUnsafe and $executeRawUnsafe in backend/src', () => {
    const srcDir = path.join(BACKEND_ROOT, 'src');
    const files = collectSourceFiles(srcDir);
    const violations: string[] = [];

    for (const file of files) {
      const content = readFileSync(file, 'utf8');
      if (/\$(query|execute)RawUnsafe\b/.test(content)) {
        violations.push(path.relative(BACKEND_ROOT, file));
      }
    }

    expect(violations).toEqual([]);
  });
});
