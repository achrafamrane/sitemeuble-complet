#!/usr/bin/env ts-node

/**
 * Meta Conversions API (CAPI) Purchase Event Simulation Script
 *
 * Demonstrates:
 * 1. Server-side calculation of order total and contents
 * 2. SHA-256 PII hashing (email, normalized phone with Algeria prefix 213)
 * 3. Event deduplication pairing via event_id matching the browser pixel
 * 4. Masking of access token and sensitive data
 */

import * as crypto from 'crypto';

function sha256(val?: string | null): string {
  if (!val) return '';
  return crypto.createHash('sha256').update(val.trim().toLowerCase()).digest('hex');
}

function normalizePhone(phone?: string | null): string {
  if (!phone) return '';
  let clean = phone.replace(/\D/g, '');
  if (clean.startsWith('0') && clean.length === 10) {
    clean = '213' + clean.substring(1);
  } else if (clean.startsWith('00')) {
    clean = clean.substring(2);
  } else if (!clean.startsWith('213') && clean.length === 9) {
    clean = '213' + clean;
  }
  return clean;
}

function maskToken(token: string): string {
  if (!token || token.length <= 8) return '****';
  return `${token.substring(0, 4)}...${token.substring(token.length - 4)}`;
}

function maskHash(hash: string): string {
  if (!hash || hash.length <= 12) return '****';
  return `${hash.substring(0, 8)}...[masked_sha256]`;
}

function runSimulation() {
  console.log('='.repeat(70));
  console.log('🛋️  AMRANE MEUBLE - META CAPI PURCHASE SIMULATION');
  console.log('='.repeat(70));

  // 1. Mock Order Data
  const mockOrder = {
    id: 1042,
    orderNumber: 'AM7F3A2B1C',
    deliveryNom: 'Benali',
    deliveryPrenom: 'Karim',
    deliveryEmail: 'karim.benali@example.com',
    deliveryTelephone: '0550123456',
    deliveryWilaya: '16 - Alger',
    deliveryAdresse: '12 Rue Didouche Mourad, Alger',
    shippingCost: 800,
    items: [
      {
        id: 1,
        productId: 45,
        product: { name: 'Canapé Dangle Milano Velours' },
        quantity: 1,
        unitPrice: 125000,
      },
      {
        id: 2,
        productId: 88,
        product: { name: 'Table Basse Marbre & Doré' },
        quantity: 1,
        unitPrice: 32000,
      },
    ],
  };

  // 2. Mock Ad Context captured from URL on first load
  const mockAdContext = {
    pixelId: '987654321098765',
    fbclid: 'IwAR3QxLz9K1mNp5RtVw7Ys2Uo4Aj8Ed9Fb0Cg1Hj3Kk5Lm7N',
    fbc: 'fb.1.1730624000000.IwAR3QxLz9K1mNp5RtVw7Ys2Uo4Aj8Ed9Fb0Cg1Hj3Kk5Lm7N',
    fbp: 'fb.1.1730623950123.987654321',
    clientIp: '197.200.45.12',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko)',
    eventSourceUrl: 'https://amranemeuble.com/commander',
  };

  // 3. Mock DB Decrypted Access Token (in production decrypted in-memory from AES-256-GCM)
  const mockDecryptedToken = 'EAAGNO4XZB8ZCcBAKy0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ9999';
  const mockTestEventCode = 'TEST99887';

  // 4. Calculate total server-side
  const itemsTotal = mockOrder.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );
  const grandTotal = itemsTotal + mockOrder.shippingCost;

  // 5. Build Meta CAPI Payload
  const rawEmail = mockOrder.deliveryEmail;
  const normalizedPhone = normalizePhone(mockOrder.deliveryTelephone);
  const emailHash = sha256(rawEmail);
  const phoneHash = sha256(normalizedPhone);

  const capiPayload = {
    data: [
      {
        event_name: 'Purchase',
        event_time: Math.floor(Date.now() / 1000),
        event_id: mockOrder.orderNumber, // MATCHES BROWSER EVENT ID FOR DEDUPLICATION
        event_source_url: mockAdContext.eventSourceUrl,
        action_source: 'website',
        user_data: {
          em: [maskHash(emailHash)],
          ph: [maskHash(phoneHash)],
          client_ip_address: mockAdContext.clientIp,
          client_user_agent: mockAdContext.userAgent,
          fbp: mockAdContext.fbp,
          fbc: mockAdContext.fbc,
        },
        custom_data: {
          currency: 'DZD',
          value: grandTotal, // 157800 DZD computed on backend
          order_id: mockOrder.orderNumber,
          content_type: 'product',
          content_ids: mockOrder.items.map((i) => String(i.productId)),
          contents: mockOrder.items.map((i) => ({
            id: String(i.productId),
            title: i.product.name,
            quantity: i.quantity,
            item_price: i.unitPrice,
          })),
          num_items: mockOrder.items.reduce((sum, i) => sum + i.quantity, 0),
        },
      },
    ],
    test_event_code: mockTestEventCode,
  };

  console.log('\n[1] Attribution & Context :');
  console.log(`  • Pixel ID (from ad URL / DB) : ${mockAdContext.pixelId}`);
  console.log(`  • Order Number (Deduplication event_id) : ${mockOrder.orderNumber}`);
  console.log(`  • Normalized Phone (Algeria 213)        : ${normalizedPhone} (Original: ${mockOrder.deliveryTelephone})`);
  console.log(`  • Total Computed Server-Side           : ${grandTotal.toLocaleString('fr-FR')} DZD`);

  console.log('\n[2] Meta Graph API Request :');
  console.log(`  • Endpoint : POST https://graph.facebook.com/v21.0/${mockAdContext.pixelId}/events`);
  console.log(`  • Header   : Authorization: Bearer ${maskToken(mockDecryptedToken)}`);

  console.log('\n[3] Clean CAPI Request Body (PII & Token Masked) :');
  console.log(JSON.stringify(capiPayload, null, 2));

  console.log('\n[4] Deduplication Verification :');
  console.log(`  • Browser Pixel Fired : fbq('track', 'Purchase', {...}, { eventID: '${mockOrder.orderNumber}' })`);
  console.log(`  • Server CAPI Sent    : event_id: '${mockOrder.orderNumber}'`);
  console.log('  • Result in Meta      : Meta Events Manager merges both events into 1 deduplicated conversion.');
  console.log('='.repeat(70));
}

runSimulation();
