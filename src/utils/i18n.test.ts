import { describe, expect, it } from 'vitest';
import { getUiStrings, LANGUAGE_OPTIONS, resolveEffectiveLanguages } from './i18n';

describe('3-scope multilingual & recipe language engine', () => {
  it('resolves language scope independently for both, app-only, and recipe-only', () => {
    expect(resolveEffectiveLanguages('kn', 'both')).toEqual({
      appLang: 'kn',
      recipeLang: 'kn',
    });
    expect(resolveEffectiveLanguages('kanglish', 'app-only')).toEqual({
      appLang: 'kanglish',
      recipeLang: 'en',
    });
    expect(resolveEffectiveLanguages('hi', 'recipe-only')).toEqual({
      appLang: 'en',
      recipeLang: 'hi',
    });
    expect(resolveEffectiveLanguages('en', 'both')).toEqual({
      appLang: 'en',
      recipeLang: 'en',
    });
  });

  it('provides localized UI & brand translations for Earths Kitchen (Bhumiya Adugemane)', () => {
    expect(LANGUAGE_OPTIONS.length).toBeGreaterThanOrEqual(10);
    expect(getUiStrings('en').brandTitle).toBe("Earth's Kitchen");
    expect(getUiStrings('kn').brandTitle).toBe('ಭೂಮಿಯ ಅಡುಗೆಮನೆ');
    expect(getUiStrings('kanglish').brandTitle).toBe('Bhumiya Adugemane');
    expect(getUiStrings('hi').brandTitle).toBe('भूमिया अडुगेमने');
    expect(getUiStrings('kn').stepsHeading).not.toBe(getUiStrings('en').stepsHeading);
  });
});
