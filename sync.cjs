const fs = require('fs');
const path = require('path');
const https = require('https');
const { execSync } = require('child_process');

const REPO = 'gundradvp/OneCareIndia';
const BRANCH = 'main';
// Optional: set GITHUB_TOKEN env var if the repository is private
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || '';

const filesToSync = [
  'sync.cjs',
  'package.json',
  '.env.example',
  '.gitignore',
  'ARCHITECTURE_AND_TECH_SPEC.md',
  'shared/types/index.ts',
  'supabase/ONECARE_SCHEMA_BUNDLE.sql',
  'supabase/migrations/001_core_rbac_users.sql',
  'supabase/migrations/002_patients_cases_consent.sql',
  'supabase/migrations/003_providers_bookings_finance.sql',
  'supabase/migrations/004_rls_policies.sql',
  'supabase/migrations/005_multi_role_portals.sql',
  'supabase/migrations/006_hospital_management_details.sql',
  'supabase/migrations/007_agent_partner_management.sql',
  'supabase/migrations/008_lab_pharmacy_partners.sql',
  'supabase/migrations/009_admin_user_role_management.sql',
  'supabase/seed.sql',
  'server/package.json',
  'server/tsconfig.json',
  'server/src/index.ts',
  'server/src/config/env.ts',
  'server/src/config/supabase.ts',
  'server/src/middleware/auth.ts',
  'server/src/routes/health.ts',
  'server/src/routes/directory.ts',
  'server/src/routes/enquiries.ts',
  'server/src/routes/cases.ts',
  'server/src/routes/documents.ts',
  'server/src/routes/profile.ts',
  'server/src/routes/bookings.ts',
  'server/src/routes/finance.ts',
  'client/package.json',
  'client/tsconfig.json',
  'client/vite.config.ts',
  'client/tailwind.config.js',
  'client/postcss.config.js',
  'client/index.html',
  'client/public/_redirects',
  'client/src/vite-env.d.ts',
  'client/src/index.css',
  'client/src/main.tsx',
  'client/src/App.tsx',
  'client/src/lib/supabase.ts',
  'client/src/lib/api.ts',
  'client/src/lib/AuthContext.tsx',
  'client/src/lib/i18n.tsx',
  'client/src/hooks/useActivePatientCase.ts',
  'client/src/data/hospitalsCatalog.ts',
  'client/src/data/doctorsCatalog.ts',
  'client/src/data/developedFeatures.ts',
  'client/src/data/blogsCatalog.ts',
  'client/src/components/MobileLayout.tsx',
  'client/src/components/BlogIllustration.tsx',
  'client/src/components/HospitalManagementPanel.tsx',
  'client/src/components/PartnerAgentManagementPanel.tsx',
  'client/src/components/ReportsAnalyticsPanel.tsx',
  'client/src/components/AuditLogPanel.tsx',
  'client/src/components/UserRoleManagementPanel.tsx',
  'client/src/pages/PatientHomePage.tsx',
  'client/src/pages/HospitalsDirectoryPage.tsx',
  'client/src/pages/HospitalDetailPage.tsx',
  'client/src/pages/DoctorsDirectoryPage.tsx',
  'client/src/pages/SupportPage.tsx',
  'client/src/pages/FeatureDocsPage.tsx',
  'client/src/pages/PrivacyAttendantsPage.tsx',
  'client/src/pages/PartnerPortalPage.tsx',
  'client/src/pages/AgentPortalPage.tsx',
  'client/src/pages/BlogsPage.tsx',
  'client/src/pages/BlogDetailPage.tsx',
  'client/src/pages/FeedbackPage.tsx',
  'client/src/pages/EnquiryPage.tsx',
  'client/src/pages/JourneyPage.tsx',
  'client/src/pages/ServicesPage.tsx',
  'client/src/pages/DocumentsPage.tsx',
  'client/src/pages/PaymentsPage.tsx',
  'client/src/pages/OpsDashboardPage.tsx',
  'client/src/pages/LoginPage.tsx',
];

function fetchWithHttps(url, headers = {}) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'User-Agent': 'OneCareIndia-Bolt-Sync', ...headers } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return fetchWithHttps(res.headers.location, headers).then(resolve).catch(reject);
        }
        if (res.statusCode !== 200) {
          return reject(new Error(`HTTP ${res.statusCode}`));
        }
        const chunks = [];
        res.on('data', (d) => chunks.push(d));
        res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
      })
      .on('error', reject);
  });
}

async function syncFile(file, index, total) {
  const ts = Date.now();
  const rawUrl = `https://raw.githubusercontent.com/${REPO}/${BRANCH}/${file}?t=${ts}`;
  const cdnUrl = `https://cdn.jsdelivr.net/gh/${REPO}@${BRANCH}/${file}`;
  const authHeaders = GITHUB_TOKEN ? { Authorization: `token ${GITHUB_TOKEN}` } : {};

  let content = null;
  try {
    content = await fetchWithHttps(rawUrl, authHeaders);
  } catch {
    try {
      content = await fetchWithHttps(cdnUrl);
    } catch {
      content = null;
    }
  }

  if (content === null) {
    console.error(`❌ [${index}/${total}] Failed to fetch: ${file}`);
    return false;
  }

  const dir = path.dirname(file);
  if (dir !== '.' && !fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(file, content, 'utf8');
  console.log(`✅ [${index}/${total}] Synced ${file}`);
  return true;
}

async function run() {
  console.log(`🚀 Starting OneCare India sync (${filesToSync.length} files) into Bolt...`);
  let successCount = 0;

  for (let i = 0; i < filesToSync.length; i++) {
    const ok = await syncFile(filesToSync[i], i + 1, filesToSync.length);
    if (ok) successCount++;
  }

  console.log(`\n🎉 Synced ${successCount}/${filesToSync.length} files!`);

  if (successCount === 0) {
    console.error(
      '\n⚠️ 0 files fetched. If the GitHub repo is private, run:\n   GITHUB_TOKEN=your_pat_token node sync.cjs'
    );
    process.exit(1);
  }

  // Remove Bolt starter placeholder files if present so Bolt serves our app
  for (const leftover of ['src', 'dist', 'index.html']) {
    if (fs.existsSync(leftover)) {
      fs.rmSync(leftover, { recursive: true, force: true });
    }
  }

  console.log('\n📦 Installing dependencies (root, client, server)...');
  try {
    execSync('npm run install:all', { stdio: 'inherit' });
    console.log('✅ Dependencies installed!');
  } catch {
    console.warn('⚠️ Run "npm run install:all" manually if needed.');
  }

  console.log('\n👉 Now run: npm run dev');
}

run();
