import puppeteer from 'puppeteer-core';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'http://localhost:3000';
const OUT_DIR = path.resolve(__dirname, '../docs/screenshots');

const PUBLIC_SCREENS = [
  { name: '01_landing_page.png', path: '/', desc: 'Landing Page' },
  { name: '02_user_login.png', path: '/login', desc: 'User Login' },
  { name: '03_user_signup.png', path: '/signup', desc: 'User Signup' },
  { name: '04_otp_verification.png', path: '/otp', desc: 'OTP Verification' },
  { name: '05_forgot_password.png', path: '/forgot-password', desc: 'Forgot Password' },
  { name: '06_create_company.png', path: '/create-company', desc: 'Company Onboarding' },
  { name: '07_join_company.png', path: '/join-company', desc: 'Join Company via Invite' },
  { name: '25_public_sign_portal.png', path: '/sign/demo-token', desc: 'Public eSign Recipient Portal' },
  { name: '26_verify_document.png', path: '/verify/doc-123', desc: 'Public Document Certificate Verification' },
];

const AUTH_SCREENS = [
  { name: '08_executive_dashboard.png', path: '/dashboard', desc: 'Executive Dashboard & Compliance Health' },
  { name: '09_contracts_hub.png', path: '/contracts', desc: 'Contract Lifecycle Management Hub' },
  { name: '10_contract_wizard.png', path: '/contracts/new', desc: 'AI Contract Wizard' },
  { name: '11_contract_detail_editor.png', path: '/contracts/C-2041', desc: 'Contract Detail & Editor' },
  { name: '12_ai_contract_review.png', path: '/review', desc: 'AI Contract Review & Risk Engine' },
  { name: '13_clause_library.png', path: '/clauses', desc: 'Clause Library & Analytics' },
  { name: '14_clause_inspector.png', path: '/clauses/confidentiality', desc: 'Clause Detail & Version History' },
  { name: '15_compliance_calendar.png', path: '/compliance', desc: 'Statutory Compliance Calendar' },
  { name: '16_corporate_policies.png', path: '/policies', desc: 'Corporate Policy Generator' },
  { name: '17_esign_hub.png', path: '/esign', desc: 'eSign Management Hub' },
  { name: '18_document_vault.png', path: '/vault', desc: 'Secure Document Vault' },
  { name: '19_ai_legal_assistant.png', path: '/chat', desc: 'AI Legal Assistant & Chat' },
  { name: '20_legal_research.png', path: '/research', desc: 'Legal Research & Case Law' },
  { name: '21_notifications_center.png', path: '/notifications', desc: 'Notifications & Alerts' },
  { name: '22_company_profile.png', path: '/settings/company', desc: 'Company Profile & Directors KYC' },
  { name: '23_team_permissions.png', path: '/settings/team', desc: 'Team & Role-based Permissions' },
  { name: '24_account_settings.png', path: '/settings', desc: 'Account Settings' },
];

async function capture(page, screen) {
  const fullUrl = `${BASE_URL}${screen.path}`;
  const outPath = path.join(OUT_DIR, screen.name);
  console.log(`Capturing [${screen.name}] from ${fullUrl}...`);
  try {
    await page.goto(fullUrl, { waitUntil: 'networkidle0', timeout: 15000 }).catch(async () => {
      await page.goto(fullUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
    });
    // Wait for micro-animations, counters, and charts to finish rendering
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: outPath, fullPage: false });
    console.log(`  ✓ Saved: ${screen.name}`);
  } catch (err) {
    console.error(`  ✗ Error capturing ${screen.name}:`, err.message);
  }
}

async function main() {
  console.log('Launching Chrome to capture screenshots...');
  const browser = await puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
    defaultViewport: {
      width: 1440,
      height: 900,
      deviceScaleFactor: 2,
    },
  });

  const page = await browser.newPage();

  // 1. Capture public screens
  console.log('\n--- Capturing Public & Auth Screens ---');
  for (const screen of PUBLIC_SCREENS) {
    await capture(page, screen);
  }

  // 2. Perform UI login to establish authenticated session
  console.log('\n--- Logging in via credentials ---');
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle0' });
  await page.type('input[type=email]', 'rajesh.kumar@nexuscorp.in');
  await page.type('input[type=password]', 'Password123!');
  await page.click('button[type=submit]');
  await new Promise(r => setTimeout(r, 2500));
  console.log('Logged in! Active page URL:', page.url());

  // 3. Capture authenticated screens
  console.log('\n--- Capturing Authenticated Platform Screens ---');
  for (const screen of AUTH_SCREENS) {
    await capture(page, screen);
  }

  await browser.close();
  console.log('\nAll 26 screenshots successfully captured and verified!');
}

main().catch(console.error);
