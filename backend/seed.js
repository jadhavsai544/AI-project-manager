require('dotenv').config();
const mongoose = require('mongoose');

const Task = require('./src/models/Task');
const TeamMember = require('./src/models/TeamMember');
const Meeting = require('./src/models/Meeting');
const HindsightEvent = require('./src/models/HindsightEvent');
const hindsightEngine = require('./src/services/hindsightEngine');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/hindsight-ai';

// Realistic Student demo members
const members = [
  {
    name: 'Arjun Sharma',
    email: 'arjun@uni.edu',
    role: 'Backend Specialization',
    skills: ['Node.js', 'MongoDB', 'Python', 'Go'],
    avatar: 'AS'
  },
  {
    name: 'Priya Nair',
    email: 'priya@uni.edu',
    role: 'Frontend Specialization',
    skills: ['React', 'TypeScript', 'CSS', 'Figma'],
    avatar: 'PN'
  },
  {
    name: 'Rohan Mehta',
    email: 'rohan@uni.edu',
    role: 'Full Stack / Team Lead',
    skills: ['React', 'Node.js', 'PostgreSQL'],
    avatar: 'RM'
  },
  {
    name: 'Sneha Gupta',
    email: 'sneha@uni.edu',
    role: 'DevOps & Infrastructure',
    skills: ['Docker', 'CI/CD', 'Cloud'],
    avatar: 'SG'
  },
  {
    name: 'Karan Patel',
    email: 'karan@uni.edu',
    role: 'Junior Enthusiast',
    skills: ['JavaScript', 'HTML/CSS', 'Git'],
    avatar: 'KP'
  }
];

// History: 35 past tasks showing clear behavioral patterns
const taskTemplates = (memberIds) => {
  const [arjun, priya, rohan, sneha, karan] = memberIds;
  const now = new Date();
  const daysAgo = (d) => new Date(now - d * 24 * 60 * 60 * 1000);

  return [
    // ===== ARJUN: strong backend (90% success), weak frontend (30%) =====
    { title: 'Design and implement REST API for user auth', category: 'backend', size: 'large', assignedTo: arjun, status: 'done', estimatedHours: 16, actualHours: 17, dueDate: daysAgo(40), completedAt: daysAgo(39), priority: 'high' },
    { title: 'Build MongoDB aggregation for analytics', category: 'backend', size: 'medium', assignedTo: arjun, status: 'done', estimatedHours: 8, actualHours: 9, dueDate: daysAgo(35), completedAt: daysAgo(34), priority: 'medium' },
    { title: 'Implement JWT token refresh', category: 'backend', size: 'small', assignedTo: arjun, status: 'done', estimatedHours: 4, actualHours: 4, dueDate: daysAgo(30), completedAt: daysAgo(30), priority: 'high' },
    { title: 'Optimize database queries', category: 'backend', size: 'medium', assignedTo: arjun, status: 'done', estimatedHours: 8, actualHours: 7, dueDate: daysAgo(25), completedAt: daysAgo(26), priority: 'medium' },
    { title: 'Set up Redis caching layer', category: 'backend', size: 'medium', assignedTo: arjun, status: 'done', estimatedHours: 6, actualHours: 6, dueDate: daysAgo(20), completedAt: daysAgo(21), priority: 'medium' },
    { title: 'Build real-time notification backend', category: 'backend', size: 'large', assignedTo: arjun, status: 'done', estimatedHours: 20, actualHours: 22, dueDate: daysAgo(15), completedAt: daysAgo(14), priority: 'high' },
    { title: 'Write unit tests for Auth API', category: 'testing', size: 'small', assignedTo: arjun, status: 'done', estimatedHours: 4, actualHours: 3, dueDate: daysAgo(10), completedAt: daysAgo(11), priority: 'medium' },
    // Arjun fails frontend tasks
    { title: 'Redesign dashboard landing page UI', category: 'frontend', size: 'large', assignedTo: arjun, status: 'delayed', estimatedHours: 12, actualHours: null, dueDate: daysAgo(8), priority: 'high', riskScore: 72, riskReasons: ['Arjun has low frontend task success rate (30%)'] },

    // ===== PRIYA: strong frontend (95%), weak infrastructure =====
    { title: 'Build interactive data visualization', category: 'frontend', size: 'large', assignedTo: priya, status: 'done', estimatedHours: 16, actualHours: 15, dueDate: daysAgo(38), completedAt: daysAgo(39), priority: 'high' },
    { title: 'Create reusable UI components', category: 'frontend', size: 'large', assignedTo: priya, status: 'done', estimatedHours: 20, actualHours: 18, dueDate: daysAgo(33), completedAt: daysAgo(35), priority: 'medium' },
    { title: 'Implement drag-and-drop kanban', category: 'frontend', size: 'medium', assignedTo: priya, status: 'done', estimatedHours: 12, actualHours: 11, dueDate: daysAgo(28), completedAt: daysAgo(29), priority: 'high' },
    { title: 'Add dark mode support', category: 'frontend', size: 'medium', assignedTo: priya, status: 'done', estimatedHours: 8, actualHours: 7, dueDate: daysAgo(22), completedAt: daysAgo(23), priority: 'low' },
    { title: 'Optimize bundle size', category: 'frontend', size: 'small', assignedTo: priya, status: 'done', estimatedHours: 6, actualHours: 5, dueDate: daysAgo(18), completedAt: daysAgo(19), priority: 'medium' },
    { title: 'Design mobile responsive layout', category: 'design', size: 'medium', assignedTo: priya, status: 'done', estimatedHours: 8, actualHours: 7, dueDate: daysAgo(12), completedAt: daysAgo(13), priority: 'medium' },
    { title: 'Create project logo and branding', category: 'design', size: 'small', assignedTo: priya, status: 'done', estimatedHours: 4, actualHours: 3, dueDate: daysAgo(5), completedAt: daysAgo(6), priority: 'low' },
    // Priya's current active tasks
    { title: 'Build AI insights panel with animations', category: 'frontend', size: 'medium', assignedTo: priya, status: 'in-progress', estimatedHours: 10, dueDate: daysAgo(-3), priority: 'high', riskScore: 8 },

    // ===== KARAN: struggling (40% success rate) =====
    { title: 'Integrate payment gateway', category: 'backend', size: 'large', assignedTo: karan, status: 'delayed', estimatedHours: 16, actualHours: null, dueDate: daysAgo(20), priority: 'critical', riskScore: 85 },
    { title: 'Write API documentation', category: 'research', size: 'medium', assignedTo: karan, status: 'delayed', estimatedHours: 8, actualHours: null, dueDate: daysAgo(15), priority: 'medium', riskScore: 60 },
    { title: 'Fix shopping cart bug', category: 'backend', size: 'small', assignedTo: karan, status: 'done', estimatedHours: 3, actualHours: 5, dueDate: daysAgo(25), completedAt: daysAgo(23), priority: 'high' },
    { title: 'Set up development docs', category: 'research', size: 'small', assignedTo: karan, status: 'done', estimatedHours: 4, actualHours: 6, dueDate: daysAgo(30), completedAt: daysAgo(28), priority: 'low' },

    // ===== ROHAN: solid generalist (75%) =====
    { title: 'User profile management', category: 'backend', size: 'medium', assignedTo: rohan, status: 'done', estimatedHours: 10, actualHours: 12, dueDate: daysAgo(32), completedAt: daysAgo(31), priority: 'medium' },
    { title: 'Build search and filtering', category: 'frontend', size: 'medium', assignedTo: rohan, status: 'done', estimatedHours: 8, actualHours: 9, dueDate: daysAgo(27), completedAt: daysAgo(26), priority: 'medium' },
    { title: 'Implement email notifications', category: 'backend', size: 'medium', assignedTo: rohan, status: 'done', estimatedHours: 10, actualHours: 11, dueDate: daysAgo(22), completedAt: daysAgo(21), priority: 'medium' },
    { title: 'Integrate file upload with S3', category: 'backend', size: 'medium', assignedTo: rohan, status: 'delayed', estimatedHours: 8, actualHours: null, dueDate: daysAgo(5), priority: 'medium', riskScore: 40 },
    { title: 'Build analytics reporting', category: 'backend', size: 'large', assignedTo: rohan, status: 'in-progress', estimatedHours: 20, dueDate: daysAgo(-7), priority: 'high', riskScore: 35 },

    // ===== SNEHA: DevOps expert (88% success) =====
    { title: 'Containerization for all services', category: 'devops', size: 'large', assignedTo: sneha, status: 'done', estimatedHours: 16, actualHours: 15, dueDate: daysAgo(40), completedAt: daysAgo(41), priority: 'high' },
    { title: 'Configure CI/CD pipeline', category: 'devops', size: 'medium', assignedTo: sneha, status: 'done', estimatedHours: 10, actualHours: 9, dueDate: daysAgo(30), completedAt: daysAgo(31), priority: 'high' },
    { title: 'Set up Kubernetes cluster', category: 'infrastructure', size: 'large', assignedTo: sneha, status: 'done', estimatedHours: 20, actualHours: 22, dueDate: daysAgo(22), completedAt: daysAgo(21), priority: 'critical' },
    { title: 'Implement automated backup', category: 'infrastructure', size: 'medium', assignedTo: sneha, status: 'done', estimatedHours: 8, actualHours: 8, dueDate: daysAgo(15), completedAt: daysAgo(16), priority: 'medium' },
    { title: 'Set up monitoring with Prometheus', category: 'devops', size: 'medium', assignedTo: sneha, status: 'in-progress', estimatedHours: 10, dueDate: daysAgo(-4), priority: 'medium', riskScore: 10 },


    // Current Todo tasks
    { title: 'Implement real-time collaboration features', category: 'backend', size: 'large', status: 'todo', estimatedHours: 24, dueDate: daysAgo(-14), priority: 'high', riskScore: 0 },
    { title: 'Build notification preferences page', category: 'frontend', size: 'small', status: 'todo', estimatedHours: 4, dueDate: daysAgo(-7), priority: 'low', riskScore: 0 },
    { title: 'Write integration test suite', category: 'testing', size: 'large', status: 'todo', estimatedHours: 16, dueDate: daysAgo(-10), priority: 'medium', riskScore: 0 },
  ];
};

const meetings = [
  {
    title: 'Sprint Planning – Week 1',
    participants: ['Arjun Sharma', 'Priya Nair', 'Rohan Mehta', 'Sneha Gupta', 'Karan Patel'],
    date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    transcript: `Arjun: Good morning everyone. Let's plan the sprint.
PM: We need to get the authentication system up this sprint. Arjun, can you take this?
Arjun: Yes, I'll handle the backend auth. JWT, refresh tokens, the full flow.
PM: Great. Priya, we need the dashboard redesign.
Priya: I'll take the data visualization components and the kanban board.
PM: Rohan, can you handle user profiles?
Rohan: Sure, I'll implement the user profile management system. Should take about 10 hours.
Karan: I want to try the payment gateway integration.
PM: Okay Karan. Also Sneha, we need Docker setup.
Sneha: Already on it. Docker, then CI/CD pipeline next week.
PM: Decided: We'll use MongoDB for all data storage. JWT for auth. Docker for development.`,
    summary: 'Sprint 1 planning meeting. Distributed initial task assignments across team.',
    decisions: [
      'MongoDB selected as primary database',
      'JWT authentication with refresh tokens to be implemented',
      'Docker containerization required for all services'
    ],
    extractedTasks: [
      { title: 'Implement JWT token authentication', assignee: 'Arjun Sharma', priority: 'high', category: 'backend' },
      { title: 'Redesign dashboard with data visualizations', assignee: 'Priya Nair', priority: 'high', category: 'frontend' },
      { title: 'User profile management system', assignee: 'Rohan Mehta', priority: 'medium', category: 'backend' },
      { title: 'Payment gateway integration', assignee: 'Karan Patel', priority: 'critical', category: 'backend' },
      { title: 'Docker containerization setup', assignee: 'Sneha Gupta', priority: 'high', category: 'devops' }
    ],
    status: 'tasks-created'
  },
  {
    title: 'Retrospective – Week 2 (The Problems Surface)',
    participants: ['Arjun Sharma', 'Priya Nair', 'Rohan Mehta', 'Karan Patel'],
    date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    transcript: `PM: Let's discuss what went wrong this sprint.
Karan: The payment gateway is taking much longer than expected. I'm stuck on the OAuth flow.
PM: It was estimated at 16 hours, Karan. You've been on it for 3 days.
Arjun: The auth backend is done. But they also gave me the UI redesign task which I'm really struggling with.
PM: Arjun, what's the status on the dashboard redesign?
Arjun: I'm not comfortable with React. It's not my strength. I should have flagged this earlier.
Priya: I could have done that. I finished all my frontend tasks two days early.
PM: So we have wrong task assignments causing delays. What can we learn from this?
Rohan: We should look at everyone's actual strengths before assigning. Not just availability.
PM: Agreed. Going forward, we need a system to match tasks to skills and track outcomes.
Decision: Reassign Arjun's frontend tasks to Priya. Move Karan's large backend task to Rohan who will pair with him on smaller subtasks.`,
    summary: 'Retrospective revealing task-skill mismatches. Arjun assigned frontend tasks (his weak area), Karan struggling with large backend task. Team decided to reassign based on demonstrated strengths.',
    decisions: [
      'Reassign frontend tasks from Arjun to Priya immediately',
      'Break Karan\'s large backend task into smaller subtasks with Rohan\'s guidance',
      'Implement skill-based task assignment going forward',
      'Track task outcomes to build a performance history'
    ],
    extractedTasks: [
      { title: 'Reassign dashboard redesign to Priya', assignee: 'Priya Nair', priority: 'critical', category: 'frontend' },
      { title: 'Break down payment gateway into subtasks', assignee: 'Rohan Mehta', priority: 'high', category: 'backend' }
    ],
    status: 'tasks-created'
  },
  {
    title: 'Strategy Review – Hindsight Data Arrives',
    participants: ['Arjun Sharma', 'Priya Nair', 'Rohan Mehta', 'Sneha Gupta'],
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    transcript: `PM: The Hindsight Engine has been running for 3 weeks. Let's look at what it learned.
AI Report: Arjun has 92% backend success rate but only 30% frontend success. Should not be assigned frontend tasks.
AI Report: Priya has 95% frontend success rate. She should own all UI tasks.
AI Report: Large tasks fail 60% of the time. Recommend splitting into smaller units.
AI Report: Deadlines are underestimated by 25% on average. Add buffer to all estimates.
PM: This is exactly what we were missing in week 1. We assigned based on gut feeling.
Arjun: If we had this data upfront, I would never have been assigned the dashboard redesign.
Priya: And Karan's large payment task should have been flagged as high-risk.
PM: Going forward, the system will recommend assignments automatically.
Decision: All future task assignments must go through the recommendation engine.
Decision: Large tasks must be split before assignment.
Decision: Add 25% time buffer to all estimates going forward.`,
    summary: 'Strategy review after 3 weeks of Hindsight tracking. System identified key patterns: Arjun-frontend mismatch, large task failure rate, and systematic deadline underestimation. Team committed to data-driven assignments.',
    decisions: [
      'All assignments must use the Hindsight recommendation engine',
      'Large tasks must be split into subtasks ≤8 hours before assignment',
      'Add 25% time buffer to all future estimates',
      'Weekly review of Hindsight insights mandatory'
    ],
    extractedTasks: [
      { title: 'Configure automatic risk flagging for large tasks', assignee: 'Rohan Mehta', priority: 'high', category: 'backend' },
      { title: 'Create estimation guidelines document', assignee: null, priority: 'medium', category: 'research' }
    ],
    status: 'summarized'
  }
];

async function seed() {
  try {
    console.log('🌱 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      Task.deleteMany({}),
      TeamMember.deleteMany({}),
      Meeting.deleteMany({}),
      HindsightEvent.deleteMany({})
    ]);

    // Seed team members
    console.log('👥 Seeding team members...');
    const savedMembers = await TeamMember.insertMany(members);
    const memberIds = savedMembers.map(m => m._id);
    console.log(`   ✅ ${savedMembers.length} members created`);

    // Seed tasks
    console.log('📋 Seeding tasks...');
    const taskData = taskTemplates(memberIds);
    const savedTasks = await Task.insertMany(taskData);
    console.log(`   ✅ ${savedTasks.length} tasks created`);

    // Seed meetings
    console.log('📝 Seeding meetings...');
    const savedMeetings = await Meeting.insertMany(meetings);
    console.log(`   ✅ ${savedMeetings.length} meetings created`);

    // Seed hindsight events from task history
    console.log('🧠 Seeding Hindsight events...');
    const events = [];
    for (const task of savedTasks) {
      if (task.assignedTo) {
        events.push({
          type: 'assignment',
          taskId: task._id,
          memberId: task.assignedTo,
          metadata: { category: task.category, size: task.size, riskScore: task.riskScore || 0 },
          timestamp: task.createdAt || new Date(Date.now() - Math.random() * 40 * 86400000)
        });
        if (task.status === 'done') {
          events.push({
            type: 'completion',
            taskId: task._id,
            memberId: task.assignedTo,
            metadata: {
              category: task.category,
              size: task.size,
              actualHours: task.actualHours,
              estimatedHours: task.estimatedHours,
              delayHours: (task.actualHours || 0) - (task.estimatedHours || 0)
            },
            timestamp: task.completedAt || new Date()
          });
        } else if (task.status === 'delayed') {
          events.push({
            type: 'delay',
            taskId: task._id,
            memberId: task.assignedTo,
            metadata: { category: task.category, size: task.size, riskScore: task.riskScore || 60 },
            timestamp: task.dueDate || new Date()
          });
        }
      }
    }
    await HindsightEvent.insertMany(events);
    console.log(`   ✅ ${events.length} hindsight events logged`);

    // Seed semantic memories into Hindsight API
    if (process.env.HINDSIGHT_API_KEY) {
      console.log('🧠 Seeding semantic memories into Vectorize Hindsight API...');
      const memberMap = {};
      for (const m of savedMembers) memberMap[m._id.toString()] = m;
      
      let memoriesSeedCount = 0;
      for (const t of savedTasks) {
        if (!t.assignedTo) continue;
        const m = memberMap[t.assignedTo.toString()];
        if (t.status === 'delayed') {
          await hindsightEngine.retainMemory(
            `Historical record: Task "${t.title}" (Category: ${t.category}, Size: ${t.size}) was assigned to ${m.name} but was DELAYED. This highlights a struggle or bad fit.`,
            'Seed Event', [t.category, 'delayed', m.name]
          );
          memoriesSeedCount++;
        } else if (t.status === 'done') {
          await hindsightEngine.retainMemory(
            `Historical record: Task "${t.title}" (Category: ${t.category}, Size: ${t.size}) was assigned to ${m.name} and COMPLETED successfully. This highlights a strength.`,
            'Seed Event', [t.category, 'success', m.name]
          );
          memoriesSeedCount++;
        }
      }
      console.log(`   ✅ ${memoriesSeedCount} semantic memories retained`);
    }

    // Compute all member metrics from seeded data
    console.log('📊 Computing member metrics...');
    await hindsightEngine.recomputeAllMetrics();
    console.log('   ✅ Metrics computed');

    // Display computed metrics
    const computedMembers = await TeamMember.find().sort({ 'metrics.reliabilityIndex': -1 });
    console.log('\n📈 Team Reliability Rankings:');
    for (const m of computedMembers) {
      console.log(`   ${m.name}: reliability=${Math.round(m.metrics.reliabilityIndex * 100)}% | success=${Math.round(m.metrics.successRate * 100)}% | assigned=${m.metrics.totalAssigned}`);
    }

    console.log('\n✅ Seed complete!');
    console.log(`   ${savedMembers.length} members | ${savedTasks.length} tasks | ${savedMeetings.length} meetings | ${events.length} events`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
}

seed();
