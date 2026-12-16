require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const { connectDb } = require('./src/db');
const { loadBoundaries } = require('./src/utils/routing');
const { errorHandler, notFound } = require('./src/middleware/errors');
const inngestHandler = require('./src/inngest/handler');
const authRoutes = require('./src/routes/auth');
const reportRoutes = require('./src/routes/reports');
const staffRoutes = require('./src/routes/staff');
const managementRoutes = require('./src/routes/management');

const app = express();
app.set('trust proxy', 1);
const { publicLimiter, authLimiter } = require('./src/middleware/rateLimit');
app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' }, contentSecurityPolicy: { directives: { defaultSrc: ["'self'"], styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', 'https://unpkg.com'], scriptSrc: ["'self'", 'https://unpkg.com'], fontSrc: ["'self'", 'https://fonts.gstatic.com'], imgSrc: ["'self'", 'data:', 'https://*.basemaps.cartocdn.com', 'https://*.tile.opentopomap.org', 'https://res.cloudinary.com'], connectSrc: ["'self'"], objectSrc: ["'none'"], upgradeInsecureRequests: [] } } }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000', methods: ['GET', 'POST', 'PATCH'], credentials: false }));
app.use(express.json({ limit: '200kb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.get('/api/health', (_, res) => res.json({ ok: true }));
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/reports', publicLimiter, reportRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/management', managementRoutes);
app.use('/api/inngest', inngestHandler);
// Explicitly serve only browser assets; never expose source files, .env, logs or backups.
app.get(['/', '/index.html'], (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get(['/login', '/login.html'], (_req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/overview', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'overview.html')));
app.get('/overview.js', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'overview.js')));
app.get('/overview.css', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'overview.css')));
app.get('/dashboard', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'overview.html')));
app.get('/staff', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'staff.html')));
app.get(['/contractor', '/contractor.html'], (_req, res) => res.sendFile(path.join(__dirname, 'public', 'contractor.html')));
app.get('/contractor.js', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'contractor.js')));
app.get(['/reports', '/enrol-staff', '/staff-management'], (_req, res) => res.sendFile(path.join(__dirname, 'public', 'staff.html')));
app.get('/dashboard-entry.js', (_req, res) => res.sendFile(path.join(__dirname, 'dashboard-entry.js')));
app.get('/map', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'map.html')));
app.get('/map.js', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'map.js')));
app.get('/map.css', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'map.css')));
app.get(['/track', '/track.html'], (_req, res) => res.sendFile(path.join(__dirname, 'public', 'track.html')));
app.get('/report.js', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'report.js')));
app.get('/i18n.js', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'i18n.js')));
app.get('/login.js', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'login.js')));
app.get('/track.js', (_req, res) => res.sendFile(path.join(__dirname, 'track.js')));
app.get('/app.js', (_req, res) => res.sendFile(path.join(__dirname, 'app.js')));
app.get('/styles.css', (_req, res) => res.sendFile(path.join(__dirname, 'styles.css')));
app.get('/cover.css', (_req, res) => res.sendFile(path.join(__dirname, 'cover.css')));
app.get('/assets/road-cover.jpg', (_req, res) => res.sendFile(path.join(__dirname, 'assets', 'road-cover.jpg')));
app.get('/sitemap.xml', (_req, res) => res.type('application/xml').sendFile(path.join(__dirname, 'sitemap.xml')));
app.get('/robots.txt', (_req, res) => res.type('text/plain').sendFile(path.join(__dirname, 'robots.txt')));
app.use(notFound); app.use(errorHandler);

async function startServer() {
	await connectDb();
	const port = Number(process.env.PORT || 3000);
	const server = app.listen(port, () => console.log(`Road Defect Reporting & Routing Platform running at http://localhost:${port}`));
	loadBoundaries().catch(error => console.error('Boundary data unavailable:', error.message));
	return server;
}

if (require.main === module) {
	startServer().catch(error => {
		console.error('Database startup failed:', error.message);
		process.exit(1);
	});
}

module.exports = app;
module.exports.startServer = startServer;
