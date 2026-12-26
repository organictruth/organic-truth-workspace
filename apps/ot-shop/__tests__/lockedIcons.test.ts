import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const LOCKED_ICON_HASHES: Record<string, string> = {
  'assets/brand/logo-gold-fire-o-master.png':
    'ef62dab40069497711b4e56b75e4e894e29a06502d2668c642c2da25c0b8d071',
  'assets/brand/ios-appstore-1024.png':
    'f5990c322783bbc01105fa6649444558be32f4aecf289496fb96946909e1ecd7',
  'assets/brand/ios-icon-dark-1024.png':
    '264aebcf48aded1560dd4b3c7f619183d9267677afc8388189964aa532586f5c',
  'assets/brand/ios-icon-tinted-1024.png':
    '96e141b5f9089de127acebdc5cbcb405e7f569612385482e95124859a32f6b71',
  'assets/brand/android-adaptive-foreground.png':
    '2aa820aaf8207c985942dd3a174e3f81899770de76f2723087ccd7e6ef79a59b',
  'assets/brand/android-monochrome.png':
    'c0ecdff9501aff7447e8d45e0ff9218d295a06f2847e12c6db7d4731642d3694',
  'assets/brand/splash-logo.png':
    'bbe08573d58a4813dc892cda74db4817f44494f8f84ca303c086da8c14dfdb6f',
  'assets/brand/AppIcon.icon/icon.json':
    '050d74c1bdffd6320fc677b75b617fd49c9328a2c064340e1c8e00a4e7c84697',
  'assets/brand/AppIcon.icon/Assets/logo.png':
    '48645fe76417e70113ab0d24ca552781ec53e40958d2dddf83c983914fb6cf5a',
};

describe('locked icon set', () => {
  it('keeps the approved full-logo icon files unchanged', () => {
    for (const [relative, expected] of Object.entries(LOCKED_ICON_HASHES)) {
      const bytes = readFileSync(resolve(__dirname, '..', relative));
      const actual = createHash('sha256').update(bytes).digest('hex');
      expect(actual).toBe(expected);
    }
  });
});
