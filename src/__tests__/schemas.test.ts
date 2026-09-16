import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  menuItemSchema,
  userProfileSchema,
  orderCancellationSchema,
  addonOptionSchema,
  addonGroupSchema,
} from '../lib/validations/schemas';
import { verifyTurnstileToken } from '../lib/turnstile';

describe('Validation Schemas & Defensive Limits', () => {
  describe('menuItemSchema', () => {
    it('accepts valid item data with emojis and trims whitespace', () => {
      const result = menuItemSchema.safeParse({
        name: '  🔥 Spicy Paneer Maggi 🍜  ',
        price: 45,
        category: 'Maggi / Pasta',
        description: '  Delicious hot noodles topped with fresh paneer cubes and herbs.  ',
        imageUrl: 'https://images.unsplash.com/test-dish',
        calories: 380,
        healthTag: 'indulgent',
        isAvailable: true,
        addonGroups: [],
      });

      assert.strictEqual(result.success, true);
      if (result.success) {
        assert.strictEqual(result.data.name, '🔥 Spicy Paneer Maggi 🍜');
        assert.strictEqual(result.data.description, 'Delicious hot noodles topped with fresh paneer cubes and herbs.');
      }
    });

    it('rejects item names longer than 80 characters', () => {
      const result = menuItemSchema.safeParse({
        name: 'A'.repeat(81),
        price: 20,
        category: 'Snacks',
        description: '',
        imageUrl: '',
        calories: 100,
        healthTag: 'light',
      });

      assert.strictEqual(result.success, false);
      if (!result.success) {
        assert.match(result.error.issues[0].message, /cannot exceed 80 characters/);
      }
    });

    it('rejects item names shorter than 2 characters', () => {
      const result = menuItemSchema.safeParse({
        name: ' ',
        price: 20,
        category: 'Snacks',
        description: '',
        imageUrl: '',
        calories: 100,
        healthTag: 'light',
      });

      assert.strictEqual(result.success, false);
    });
  });

  describe('userProfileSchema', () => {
    it('accepts valid display name and trims whitespace', () => {
      const result = userProfileSchema.safeParse({
        displayName: '   Rahul Sharma ⚡   ',
        seatCode: '   A-12   ',
      });

      assert.strictEqual(result.success, true);
      if (result.success) {
        assert.strictEqual(result.data.displayName, 'Rahul Sharma ⚡');
        assert.strictEqual(result.data.seatCode, 'A-12');
      }
    });

    it('rejects display names exceeding 60 characters', () => {
      const result = userProfileSchema.safeParse({
        displayName: 'N'.repeat(65),
      });

      assert.strictEqual(result.success, false);
      if (!result.success) {
        assert.match(result.error.issues[0].message, /cannot exceed 60 characters/);
      }
    });
  });

  describe('orderCancellationSchema', () => {
    it('accepts and trims cancellation reason up to 150 characters', () => {
      const result = orderCancellationSchema.safeParse({
        reason: '  Placed by mistake, wanted tea instead  ',
      });

      assert.strictEqual(result.success, true);
      if (result.success) {
        assert.strictEqual(result.data.reason, 'Placed by mistake, wanted tea instead');
      }
    });

    it('rejects reasons longer than 150 characters', () => {
      const result = orderCancellationSchema.safeParse({
        reason: 'R'.repeat(151),
      });

      assert.strictEqual(result.success, false);
    });
  });

  describe('addonOptionSchema and addonGroupSchema', () => {
    it('validates addon options and caps name length at 50 chars', () => {
      const valid = addonOptionSchema.safeParse({
        name: ' Extra Melted Mozzarella Cheese 🧀 ',
        priceDelta: 15,
        calorieDelta: 80,
      });

      assert.strictEqual(valid.success, true);
      if (valid.success) {
        assert.strictEqual(valid.data.name, 'Extra Melted Mozzarella Cheese 🧀');
      }

      const invalid = addonOptionSchema.safeParse({
        name: 'E'.repeat(55),
        priceDelta: 10,
        calorieDelta: 50,
      });
      assert.strictEqual(invalid.success, false);
    });

    it('validates addon groups', () => {
      const group = addonGroupSchema.safeParse({
        groupName: 'Toppings',
        required: false,
        multiSelect: true,
        options: [
          { name: 'Ketchup', priceDelta: 2, calorieDelta: 20 },
        ],
      });
      assert.strictEqual(group.success, true);
    });
  });

  describe('Turnstile Token Verification Fallback', () => {
    const originalEnv = process.env.TURNSTILE_SECRET_KEY;

    afterEach(() => {
      process.env.TURNSTILE_SECRET_KEY = originalEnv;
    });

    it('gracefully bypasses when TURNSTILE_SECRET_KEY is not configured', async () => {
      delete process.env.TURNSTILE_SECRET_KEY;
      const res = await verifyTurnstileToken(undefined, '127.0.0.1');
      assert.strictEqual(res.success, true);
      assert.strictEqual(res.bypassed, true);
    });

    it('gracefully bypasses when dev mock token is supplied', async () => {
      process.env.TURNSTILE_SECRET_KEY = 'mock-secret-key';
      const res = await verifyTurnstileToken('bypassed-dev-token', '127.0.0.1');
      assert.strictEqual(res.success, true);
      assert.strictEqual(res.bypassed, true);
    });

    it('returns validation error when token is missing and secret key is set', async () => {
      process.env.TURNSTILE_SECRET_KEY = 'mock-secret-key';
      const res = await verifyTurnstileToken('', '127.0.0.1');
      assert.strictEqual(res.success, false);
      assert.match(res.error || '', /Security challenge verification required/);
    });
  });
});
