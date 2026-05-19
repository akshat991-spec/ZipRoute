import { customAlphabet } from 'nanoid';

// Base62 Alphabet
const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

// 7 characters gives us 62^7 = 3.5 trillion possible combinations, which is more than enough.
const generateId = customAlphabet(ALPHABET, 7);

export const generateShortCode = (): string => {
  return generateId();
};
