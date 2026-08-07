const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const axios = require('axios');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');
const nodemailer = require('nodemailer');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"]
  }
});

const PORT = process.env.PORT || 5001;
const DJANGO_API_URL = process.env.DJANGO_API_URL || 'http://localhost:8000';

// Setup Nodemailer Ethereal for testing
let transporter;
nodemailer.createTestAccount().then(account => {
  transporter = nodemailer.createTransport({
    host: account.smtp.host,
    port: account.smtp.port,
    secure: account.smtp.secure,
    auth: {
      user: account.user,
      pass: account.pass
    }
  });
  console.log("✉️  Nodemailer configured with Ethereal Email (Test Mode)");
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Socket.io Real-Time Chat Logic
io.on('connection', (socket) => {
  console.log(`[Socket.io] Client connected: ${socket.id}`);

  // Join a specific interview/chat room
  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    console.log(`[Socket.io] Client ${socket.id} joined room: ${roomId}`);
  });

  // Handle incoming chat messages
  socket.on('send-message', (data) => {
    console.log(`[Socket.io] Message in room ${data.roomId} from ${data.senderId}`);
    // Broadcast message to everyone in the room except sender
    socket.to(data.roomId).emit('receive-message', {
      senderId: data.senderId,
      text: data.text,
      timestamp: new Date().toISOString()
    });
  });

  socket.on('disconnect', () => {
    console.log(`[Socket.io] Client disconnected: ${socket.id}`);
  });
});

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    service: 'ReverseHire AI Express Gateway',
    timestamp: new Date().toISOString(),
    backendTarget: DJANGO_API_URL
  });
});

// Explicit Express.js Feature Showcase Endpoint
app.get('/api/express/system-status', (req, res) => {
  res.status(200).json({
    message: "This response is served directly from Express.js!",
    uptime: process.uptime(),
    framework: "Express.js",
    nodeVersion: process.version,
    gateway_active: true
  });
});

// Recruiter Dashboard Stats Endpoint via Express.js Aggregation
app.get('/api/express/recruiter-stats', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });

    // Fetch Jobs and Shortlists concurrently from Django to aggregate stats
    const [jobsRes, shortlistsRes] = await Promise.all([
      axios.get(`${DJANGO_API_URL}/api/v1/jobs/`, { headers: { Authorization: authHeader } }),
      axios.get(`${DJANGO_API_URL}/api/v1/shortlists/`, { headers: { Authorization: authHeader } })
    ]);

    const jobs = Array.isArray(jobsRes.data.results) ? jobsRes.data.results : (Array.isArray(jobsRes.data) ? jobsRes.data : []);
    const shortlists = Array.isArray(shortlistsRes.data.results) ? shortlistsRes.data.results : (Array.isArray(shortlistsRes.data) ? shortlistsRes.data : []);

    const activeJobs = jobs.filter(j => j.status === 'open').length;
    const totalApplicants = shortlists.length;
    const offersSent = shortlists.filter(s => ['offer', 'hired'].includes(s.stage)).length;

    res.status(200).json({
      source: 'Express.js Aggregator',
      kpis: {
        total_jobs: jobs.length,
        active_jobs: activeJobs,
        total_applicants: totalApplicants,
        offers_sent: offersSent
      }
    });
  } catch (error) {
    console.error('Express Aggregation Error:', error.message);
    res.status(500).json({ error: 'Failed to aggregate stats via Express' });
  }
});

// Candidate Invite Endpoint with Nodemailer
app.post('/api/express/invite-candidate', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });

    const { candidate_id, message, candidate_email, company_name } = req.body;
    
    if (!candidate_id || !message || !candidate_email) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // 1. Forward the invitation creation to Django Backend
    const djangoRes = await axios.post(`${DJANGO_API_URL}/api/v1/invitations/`, 
      { candidate: candidate_id, message, status: 'sent' },
      { headers: { Authorization: authHeader } }
    );

    // Notify candidate via socket if they are online (broadcast globally for now)
    io.emit('new-invitation', djangoRes.data);

    // 2. Send email via Nodemailer
    if (transporter) {
      const mailOptions = {
        from: '"ReverseHire AI" <noreply@reversehire.ai>',
        to: candidate_email,
        subject: `New Interview Invitation from ${company_name || 'a Recruiter'}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #3b82f6;">You have a new Interview Invitation!</h2>
            <p><strong>Company:</strong> ${company_name || 'A company on ReverseHire'}</p>
            <p><strong>Message:</strong></p>
            <blockquote style="border-left: 4px solid #10b981; padding-left: 15px; color: #555;">
              ${message}
            </blockquote>
            <p>Please log in to your ReverseHire Dashboard to Accept or Decline the invitation.</p>
            <a href="http://localhost:5173/dashboard" style="display: inline-block; padding: 10px 20px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 5px;">View Invitation</a>
          </div>
        `
      };

      const info = await transporter.sendMail(mailOptions);
      console.log(`✉️  Invitation email sent to ${candidate_email}`);
      console.log(`🔗 Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    }

    res.status(201).json({ 
      success: true, 
      invitation: djangoRes.data,
      emailSent: !!transporter
    });
  } catch (error) {
    console.error('Express Invite Error:', error.response?.data || error.message);
    // If Django failed, forward the error
    if (error.response && error.response.data) {
      return res.status(error.response.status).json(error.response.data);
    }
    res.status(500).json({ error: 'Failed to send invite' });
  }
});

// API Gateway Proxy to Django Backend
app.all('/api/*', async (req, res) => {
  try {
    const targetUrl = `${DJANGO_API_URL}${req.originalUrl}`;
    console.log(`[Gateway Proxy] ${req.method} -> ${targetUrl}`);
    
    const response = await axios({
      method: req.method,
      url: targetUrl,
      data: req.body,
      params: req.query,
      headers: {
        ...req.headers,
        host: new URL(DJANGO_API_URL).host,
      },
      validateStatus: () => true // Forward all HTTP statuses from Django
    });

    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('[Gateway Proxy Error]:', error.message);
    res.status(502).json({
      error: 'Bad Gateway',
      message: 'Failed to communicate with Django Python AI Backend.',
      details: error.message
    });
  }
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message
  });
});

server.listen(PORT, () => {
  console.log(`🚀 ReverseHire Express API Gateway & Socket.io running on port ${PORT}`);
  console.log(`🔗 Proxying /api/* requests to Django backend at ${DJANGO_API_URL}`);
});
