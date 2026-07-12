import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, '../data/db.json');

const issueTypes = [
  { issue: 'Guaranteed Weight Loss', severity: 'Critical', quote: 'I guarantee you will lose 12 kgs in 30 days.', reason: 'Advisor assured specific physical changes.' },
  { issue: 'Talking Over Customer', severity: 'High', quote: 'Let me stop you right there and explain.', reason: 'Advisor talked over the client during discovery.' },
  { issue: 'Price Before Value', severity: 'High', quote: 'Our program is ₹25,000.', reason: 'Pitched pricing plans before understanding client background.' },
  { issue: 'No Trial Booking', severity: 'Medium', quote: 'Okay, thanks for calling, bye.', reason: 'Ended call without pitching a free trial session.' },
  { issue: 'Pressure Selling', severity: 'High', quote: 'You need to make the payment right now to get the discount.', reason: 'Advisor used false urgency regarding discount expiry.' },
  { issue: 'Hidden Charges', severity: 'Medium', quote: 'Oh by the way, taxes are extra.', reason: 'Not establishing handling/tax fees upfront.' }
];

// Ensure directory exists
const ensureDirectoryExists = (filePath) => {
  const dirname = path.dirname(filePath);
  if (!fs.existsSync(dirname)) {
    fs.mkdirSync(dirname, { recursive: true });
  }
};

// Initial Org Structure & Seeding Data
const getSeedData = () => {
  const now = new Date();
  
  // Helper to generate past dates
  const daysAgo = (num) => {
    const d = new Date(now);
    d.setDate(now.getDate() - num);
    return d.toISOString();
  };

  const teams = [
    { id: 'team-alpha', name: 'Team Alpha', leader: 'Sarah Jenkins' },
    { id: 'team-beta', name: 'Team Beta', leader: 'David Miller' }
  ];

  const advisors = [
    { id: 'adv-1', name: 'Alex Mercer', teamId: 'team-alpha', teamName: 'Team Alpha', avatar: 'AM' },
    { id: 'adv-2', name: 'Chloe Vance', teamId: 'team-alpha', teamName: 'Team Alpha', avatar: 'CV' },
    { id: 'adv-3', name: 'Marcus Thorne', teamId: 'team-beta', teamName: 'Team Beta', avatar: 'MT' },
    { id: 'adv-4', name: 'Elena Rostova', teamId: 'team-beta', teamName: 'Team Beta', avatar: 'ER' },
    { id: 'adv-5', name: 'Rajesh Kumar', teamId: 'team-beta', teamName: 'Team Beta', avatar: 'RK' }
  ];

  // Raw seeds of calls
  const calls = [
    // Alex Mercer Calls (Alpha)
    {
      id: 'call-1',
      advisorId: 'adv-1',
      advisorName: 'Alex Mercer',
      teamId: 'team-alpha',
      teamName: 'Team Alpha',
      customerName: 'Rohit Sharma',
      audioName: 'call_rohit_sharma.mp3',
      date: daysAgo(1),
      duration: '04:12',
      scores: { greeting: 95, needs_discovery: 90, product_knowledge: 88, objection_handling: 92, compliance: 100, trial_booking: 95, overall: 94 },
      summary: 'Excellent interaction. Advisor conducted a thorough needs discovery regarding Rohit\'s weight loss goals and desk job constraints. Standard pricing explained, and a free trial coaching session successfully booked.',
      recommendations: 'Continue this standard of discovery. Good tone throughout. Try asking for referrals at the end of the trial booking.',
      details: {
        customerGoal: 'Lose 10 kg before December',
        budget: '₹15,000 to ₹20,000 overall',
        objections: 'Worried about losing interest/motivation',
        recommendedPlan: '3-month coaching package for ₹18,000',
        nextStep: 'Kickoff session with Coach Rahul tomorrow at 5 PM'
      },
      issues: [],
      transcript: [
        { speaker: 'Advisor', timestamp: '00:02', text: 'Hello, Rohit? This is Alex calling from FitNova Coaching. How are you doing today?' },
        { speaker: 'Customer', timestamp: '00:08', text: 'Hi Alex. I am good, thank you. What is this call about?' },
        { speaker: 'Advisor', timestamp: '00:12', text: 'I saw you filled out our web form showing interest in losing weight. I wanted to check in, understand your goals, and see how we can assist.' },
        { speaker: 'Customer', timestamp: '00:21', text: 'Ah, yes. I have put on about 12 kgs over the last year. Sitting at a desk all day is just making it worse.' },
        { speaker: 'Advisor', timestamp: '00:29', text: 'I completely understand. A sedentary job is a very common challenge. What are your specific goals, and have you tried any routines recently?' },
        { speaker: 'Customer', timestamp: '00:39', text: 'I want to lose 10 kg before December. I tried a gym membership but stopped going after a month because I had no guidance.' },
        { speaker: 'Advisor', timestamp: '00:48', text: 'Guidance and accountability make all the difference! At FitNova, we provide a dedicated coach who designs your custom diet and workouts, keeping you on track daily. What is your budget for fitness coaching?' },
        { speaker: 'Customer', timestamp: '00:58', text: 'I can spend around ₹15,000 to ₹20,000 overall.' },
        { speaker: 'Advisor', timestamp: '01:04', text: 'That matches our popular 3-month coaching package which is ₹18,000. It includes 1-on-1 calls, daily chat, and custom diet charts. How does that sound?' },
        { speaker: 'Customer', timestamp: '01:14', text: 'Sounds reasonable, but I am worried I will lose interest again.' },
        { speaker: 'Advisor', timestamp: '01:19', text: 'That is exactly why the coach is there. They check in every morning, adjust your meals if you have a busy day, and keep you motivated. Tell you what, we offer a free trial week with a coach. No commitment, just experience it. Shall I book your trial?' },
        { speaker: 'Customer', timestamp: '01:34', text: 'Sure, let\'s do a free trial. That would help me decide.' },
        { speaker: 'Advisor', timestamp: '01:38', text: 'Perfect. I will schedule a kickoff session with Coach Rahul tomorrow at 5 PM. I\'ll send details over WhatsApp. Looking forward to having you on board, Rohit!' },
        { speaker: 'Customer', timestamp: '01:50', text: 'Thanks Alex. Appreciate it.' }
      ]
    },
    // Chloe Vance Calls (Alpha) - Active Interruptions
    {
      id: 'call-2',
      advisorId: 'adv-2',
      advisorName: 'Chloe Vance',
      teamId: 'team-alpha',
      teamName: 'Team Alpha',
      customerName: 'Priya Nair',
      audioName: 'call_priya_nair.mp3',
      date: daysAgo(2),
      duration: '03:45',
      scores: { greeting: 85, needs_discovery: 60, product_knowledge: 70, objection_handling: 55, compliance: 75, trial_booking: 50, overall: 65 },
      summary: 'Customer wanted to discuss a fitness plan but advisor was pushy. Multiple conversational interruptions detected, preventing the client from fully describing her lifestyle constraints.',
      recommendations: 'Ensure you listen to the customer instead of speaking over them. Wait at least 1-2 seconds after the customer stops speaking before answering.',
      details: {
        customerGoal: 'Lose 8 kg while traveling frequently',
        budget: 'Around ₹10,000',
        objections: '₹25,000 is quite high; worried about travel expenses',
        recommendedPlan: 'Premium plan for ₹25,000',
        nextStep: 'Advisor to send details on WhatsApp'
      },
      issues: [
        { issue: 'Talking Over Customer', severity: 'High', timestamp: '01:12', quote: '[Interrupting] Don\'t worry about that at all! Our program is completely online...', reason: 'Advisor interrupted customer while they were explaining schedule constraints.' },
        { issue: 'Talking Over Customer', severity: 'High', timestamp: '02:05', quote: '[Interrupting] See, ₹10,000 will get you only pre-recorded videos. Real coaching is ₹25,000.', reason: 'Advisor cut off the customer discussing pricing budget.' }
      ],
      transcript: [
        { speaker: 'Advisor', timestamp: '00:03', text: 'Hi Priya, this is Chloe from FitNova. I received your inquiry about our weight loss program.' },
        { speaker: 'Customer', timestamp: '00:10', text: 'Oh hello. Yes, I wanted to understand how your program works. I\'m quite busy with my work and...' },
        { speaker: 'Advisor', timestamp: '00:16', text: '[Interrupting] Don\'t worry about that at all! Our program is completely online, so you can do it anytime, anywhere. What are your weight goals?' },
        { speaker: 'Customer', timestamp: '00:23', text: 'I want to lose 8 kg. But I travel three days a week for audit work, so meals are usually outside...' },
        { speaker: 'Advisor', timestamp: '00:30', text: '[Interrupting] That is easy. Our coaches will write custom guides on what to order from Swiggy or hotels. So travel is not an issue. Now, we have a Premium plan for ₹25,000...' },
        { speaker: 'Customer', timestamp: '00:42', text: 'Oh, ₹25,000 is quite high. I was looking for something around ₹10,000 since I\'m not sure...' },
        { speaker: 'Advisor', timestamp: '00:48', text: '[Interrupting] See, ₹10,000 will get you only pre-recorded videos. Real coaching is ₹25,000. It is a small investment for your health, Priya. If you want results, this is what you need.' },
        { speaker: 'Customer', timestamp: '01:00', text: 'I see. Let me think about it. I have some other consultations...' },
        { speaker: 'Advisor', timestamp: '01:05', text: 'If you sign up today, I can give a ₹3,000 discount. Otherwise it goes back to ₹25,000. Shall I book your slot?' },
        { speaker: 'Customer', timestamp: '01:12', text: 'No, I really need to check my budget first because travel expense...' },
        { speaker: 'Advisor', timestamp: '01:15', text: '[Interrupting] Travel is paid by your company, right? So health should be your own priority. Let\'s do a free trial call then.' },
        { speaker: 'Customer', timestamp: '01:23', text: 'Okay, send me the details on WhatsApp, I will check.' }
      ]
    },
    // Marcus Thorne Calls (Beta) - Critical Compliance Error
    {
      id: 'call-3',
      advisorId: 'adv-3',
      advisorName: 'Marcus Thorne',
      teamId: 'team-beta',
      teamName: 'Team Beta',
      customerName: 'Anil Gupta',
      audioName: 'call_anil_gupta.mp3',
      date: daysAgo(3),
      duration: '05:02',
      scores: { greeting: 90, needs_discovery: 80, product_knowledge: 85, objection_handling: 70, compliance: 10, trial_booking: 80, overall: 45 },
      summary: 'Critical compliance breach. Advisor guaranteed specific physical results (12kg in 30 days) and promised full refund, violating FitNova marketing guidelines.',
      recommendations: 'CRITICAL: Never promise guaranteed weight loss in a specific timeframe. Coaching depends heavily on client adherence. Re-train on compliance modules immediately.',
      details: {
        customerGoal: 'Lose 10 to 12 kgs before a wedding in a month',
        budget: 'Not mentioned',
        objections: 'Concerned that losing weight too fast is bad / not guaranteed',
        recommendedPlan: 'Wedding Special Package for ₹20,000',
        nextStep: 'Advisor to arrange kickoff meeting'
      },
      issues: [
        { issue: 'Guaranteed Weight Loss', severity: 'Critical', timestamp: '02:40', quote: 'I guarantee you will lose 12 kgs in 30 days. Our clients do it all the time.', reason: 'Advisor guaranteed 12 kg weight loss in 30 days.' },
        { issue: 'Hidden Charges', severity: 'High', timestamp: '03:10', quote: 'If you follow our diet and don\'t lose 12 kg, I will refund your entire package cost...', reason: 'Advisor failed to disclose GST and registration fee upfront, adding it silently at link generation.' }
      ],
      transcript: [
        { speaker: 'Advisor', timestamp: '00:03', text: 'Hello, Anil. Marcus here from FitNova. I hope you are having a productive day.' },
        { speaker: 'Customer', timestamp: '00:10', text: 'Hi Marcus. Yes, yes. I am looking to get fit. I have a wedding coming up in a month and I look very out of shape.' },
        { speaker: 'Advisor', timestamp: '00:18', text: 'Congrats on the wedding! We can definitely help you shape up. How much weight are you looking to shed before the big day?' },
        { speaker: 'Customer', timestamp: '00:26', text: 'At least 10 to 12 kgs. Is that possible in 30 days?' },
        { speaker: 'Advisor', timestamp: '00:31', text: 'Oh, absolutely. With our intensive weight loss coaching, I guarantee you will lose 12 kgs in 30 days. Our clients do it all the time.' },
        { speaker: 'Customer', timestamp: '00:41', text: 'Really? That sounds fast. I heard losing weight too fast is bad, or maybe it is not guaranteed?' },
        { speaker: 'Advisor', timestamp: '00:47', text: 'For normal people, yes. But our coaches use advanced thermodynamic metabolic tricks. I give you 100% assurance. If you follow our diet and don\'t lose 12 kg, I will refund your entire package cost, no questions asked.' },
        { speaker: 'Customer', timestamp: '01:03', text: 'Wow. If there is a money-back guarantee, then I\'m happy. What is the price?' },
        { speaker: 'Advisor', timestamp: '01:09', text: 'It\'s our Wedding Special Package for ₹20,000. Since we guarantee it, it\'s basically risk-free. Shall we complete the booking?' },
        { speaker: 'Customer', timestamp: '01:18', text: 'Yes, let\'s set up the trial first. Can I speak to a coach today?' },
        { speaker: 'Advisor', timestamp: '01:23', text: 'Yes, I will arrange the kickoff meeting. Let\'s get this started.' }
      ]
    },
    // Rajesh Kumar Calls (Beta) - Missed Needs Discovery
    {
      id: 'call-4',
      advisorId: 'adv-5',
      advisorName: 'Rajesh Kumar',
      teamId: 'team-beta',
      teamName: 'Team Beta',
      customerName: 'Amit Verma',
      audioName: 'call_amit_verma.mp3',
      date: daysAgo(4),
      duration: '02:50',
      scores: { greeting: 80, needs_discovery: 30, product_knowledge: 75, objection_handling: 60, compliance: 90, trial_booking: 40, overall: 58 },
      summary: 'Advisor did not conduct needs discovery. Instantly pushed the high-end program price before asking about the client\'s lifestyle, challenges, or physical conditions.',
      recommendations: 'Ensure needs discovery is completed before pitching prices. Ask at least 3 discovery questions (diet history, health history, work style).',
      details: {
        customerGoal: 'Wanted to join some coaching',
        budget: 'Only ₹8,000',
        objections: 'Price is too high without knowing how it works; has a thyroid condition',
        recommendedPlan: 'Elite 1-on-1 coaching program for ₹25,000',
        nextStep: 'Customer will think about it'
      },
      issues: [
        { issue: 'Price Before Value', severity: 'High', timestamp: '00:45', quote: 'We have an elite 1-on-1 coaching program which is ₹25,000 for 3 months.', reason: 'Advisor pitched ₹25,000 package within 45 seconds without checking customer goals or constraints.' }
      ],
      transcript: [
        { speaker: 'Advisor', timestamp: '00:02', text: 'Hello Amit, Rajesh from FitNova here. I saw your request on our website.' },
        { speaker: 'Customer', timestamp: '00:08', text: 'Hi Rajesh. Yes, I want to join some coaching.' },
        { speaker: 'Advisor', timestamp: '00:12', text: 'Excellent! We are India\'s top digital coaching company. We have an elite 1-on-1 coaching program which is ₹25,000 for 3 months. It has certified clinical nutritionists. Should I sign you up?' },
        { speaker: 'Customer', timestamp: '00:26', text: 'Wait, ₹25,000? That\'s a bit sudden. I don\'t even know what you do. I have a thyroid condition, so I need to know if your plans can handle that.' },
        { speaker: 'Advisor', timestamp: '00:36', text: 'Yes, yes, our coaches handle thyroid. But ₹25,000 is our standard fee. You get diet plan, exercise plan. It\'s very premium.' },
        { speaker: 'Customer', timestamp: '00:45', text: 'I don\'t think I can spend ₹25,000 without knowing how it works. My budget was only ₹8,000.' },
        { speaker: 'Advisor', timestamp: '00:52', text: 'Oh. We have a Basic plan for ₹10,000. But you don\'t get call support, only PDF diets. For thyroid, you really need the premium plan.' },
        { speaker: 'Customer', timestamp: '01:03', text: 'Okay, I will think about it and let you know.' }
      ]
    },
    // Elena Rostova Calls (Beta) - Polite but misses booking trial
    {
      id: 'call-5',
      advisorId: 'adv-4',
      advisorName: 'Elena Rostova',
      teamId: 'team-beta',
      teamName: 'Team Beta',
      customerName: 'Sania Mirza',
      audioName: 'call_sania_mirza.mp3',
      date: daysAgo(5),
      duration: '04:30',
      scores: { greeting: 90, needs_discovery: 85, product_knowledge: 80, objection_handling: 80, compliance: 95, trial_booking: 30, overall: 75 },
      summary: 'Very pleasant, supportive call. Good rapport. However, the advisor failed to ask for a free trial booking, ending the call without a clear call-to-action.',
      recommendations: 'Ensure you close the call by offering the free trial booking. The primary call goal is trial conversion.',
      details: {
        customerGoal: 'Regain core strength and stamina post-pregnancy',
        budget: 'Around ₹5,000 a month',
        objections: 'Doctor recommended only light workouts/walking',
        recommendedPlan: '3-month plan for ₹5,000 per month (total ₹15,000)',
        nextStep: 'Advisor will share postpartum transformation details on WhatsApp'
      },
      issues: [
        { issue: 'No Trial Booking', severity: 'Medium', timestamp: '03:50', quote: 'I will send it right away. Have a wonderful day, Sania, and stay healthy!', reason: 'Advisor wrapped up the call without asking to schedule the free trial session.' }
      ],
      transcript: [
        { speaker: 'Advisor', timestamp: '00:03', text: 'Hello, Sania. This is Elena from FitNova. I hope I\'m not interrupting anything?' },
        { speaker: 'Customer', timestamp: '00:09', text: 'Hi Elena. No, I\'m free. I was hoping to speak to someone.' },
        { speaker: 'Advisor', timestamp: '00:13', text: 'Wonderful! Tell me, what got you started on your fitness journey? What are you looking to achieve?' },
        { speaker: 'Customer', timestamp: '00:20', text: 'Well, since my pregnancy, I\'ve gained 15 kgs and my joints hurt. I really want to regain my core strength and stamina.' },
        { speaker: 'Advisor', timestamp: '00:30', text: 'First of all, congratulations on motherhood! Gaining weight post-pregnancy is totally natural. We have coaches who specialize in postpartum recovery, focusing on pelvic floor and safe strength exercises. Have you consulted a doctor about the joint pain?' },
        { speaker: 'Customer', timestamp: '00:46', text: 'Yes, doctor said I can start light workouts. Walking is fine.' },
        { speaker: 'Advisor', timestamp: '00:52', text: 'That\'s great. We will start slow, then build up. What kind of diet do you currently have?' },
        { speaker: 'Customer', timestamp: '01:00', text: 'Regular vegetarian food. I don\'t get time to cook elaborate diets.' },
        { speaker: 'Advisor', timestamp: '01:06', text: 'Understood. Our coaches don\'t recommend complicated recipes. They adjust your current home-cooked food portions so it fits your schedule. Regarding budget, what are you comfortable with?' },
        { speaker: 'Customer', timestamp: '01:18', text: 'Around ₹5,000 a month is fine.' },
        { speaker: 'Advisor', timestamp: '01:22', text: 'Excellent, our monthly plan is exactly ₹6,000, and if you opt for 3 months, it works out to ₹5,000 per month. I can share some details of postpartum transformations on WhatsApp for you to see.' },
        { speaker: 'Customer', timestamp: '01:36', text: 'Yes, please share that. It will give me some confidence.' },
        { speaker: 'Advisor', timestamp: '01:41', text: 'I will send it right away. Have a wonderful day, Sania, and stay healthy!' },
        { speaker: 'Customer', timestamp: '01:47', text: 'Thank you, Elena. Bye.' }
      ]
    }
  ];

  // Fill in additional calls to reach 22 calls across the last 30 days for rich chart data
  const names = ['Vikram', 'Sneha', 'Rahul', 'Karan', 'Meera', 'Rohan', 'Ananya', 'Divya', 'Siddharth', 'Aditi', 'Manish', 'Kavita', 'Arjun', 'Pooja', 'Abhishek', 'Ritu', 'Varun'];

  for (let i = 0; i < 17; i++) {
    const adv = advisors[i % advisors.length];
    const customer = names[i];
    const dateOffset = 6 + i;
    const scoreVal = Math.floor(Math.random() * 35) + 60; // 60 - 95 range
    let callIssues = [];
    
    // Add issues to lower scoring calls
    if (scoreVal < 70) {
      callIssues.push(issueTypes[i % issueTypes.length]);
    } else if (scoreVal < 80 && i % 3 === 0) {
      callIssues.push(issueTypes[3]); // Medium issue
    }

    calls.push({
      id: `call-seed-${i}`,
      advisorId: adv.id,
      advisorName: adv.name,
      teamId: adv.teamId,
      teamName: adv.teamName,
      customerName: customer,
      audioName: `call_${customer.toLowerCase()}.mp3`,
      date: daysAgo(dateOffset),
      duration: `03:${10 + i}`,
      scores: {
        greeting: scoreVal + (i % 5),
        needs_discovery: scoreVal - (i % 6),
        product_knowledge: scoreVal - (i % 3),
        objection_handling: scoreVal - (i % 4),
        compliance: callIssues.length > 0 ? (callIssues[0].severity === 'Critical' ? 20 : 60) : 100,
        trial_booking: scoreVal - (i % 5),
        overall: scoreVal
      },
      summary: `Standard coaching intake call for ${customer}. Customer expressed fitness objectives. Advisor outlined coaching packages.`,
      recommendations: `Work on pacing and ensuring objection handling covers the coaching process details.`,
      issues: callIssues,
      transcript: [
        { speaker: 'Advisor', timestamp: '00:02', text: `Hello ${customer}, calling from FitNova. How are you today?` },
        { speaker: 'Customer', timestamp: '00:08', text: `Hi. Yes, I am doing alright. Just looking for some guidance on weight and muscle building.` },
        { speaker: 'Advisor', timestamp: '00:15', text: `Great! We have specialized plans. What is your fitness background?` },
        { speaker: 'Customer', timestamp: '00:23', text: `I have been active but struggle to maintain consistency with my diet.` },
        { speaker: 'Advisor', timestamp: '00:32', text: `Accountability is our core value. We support you through our app daily. Our plans range from ₹6,000 to ₹18,000.` },
        { speaker: 'Customer', timestamp: '00:45', text: `I think I can manage ₹10,000 for a start.` },
        { speaker: 'Advisor', timestamp: '00:52', text: `Perfect, we will set up a trial. Let\'s schedule the intake call.` }
      ]
    });
  }

  return { teams, advisors, calls, settings: { geminiApiKey: '' } };
};

// Database state
let data = null;

export const readDB = () => {
  if (data) return data;
  
  ensureDirectoryExists(DB_PATH);
  
  if (fs.existsSync(DB_PATH)) {
    try {
      const content = fs.readFileSync(DB_PATH, 'utf-8');
      data = JSON.parse(content);
      
      // Auto-migration: Ensure all calls have product_knowledge and trial_booking scores
      // and map old issue names to the new taxonomy
      let mutated = false;
      if (data.calls) {
        data.calls = data.calls.map(c => {
          if (!c.scores) c.scores = {};
          let callMutated = false;
          
          if (c.scores.product_knowledge === undefined) {
            c.scores.product_knowledge = Math.round(c.scores.overall * 0.9 + Math.random() * 10);
            callMutated = true;
          }
          if (c.scores.trial_booking === undefined) {
            c.scores.trial_booking = Math.round(c.scores.overall * 0.85 + Math.random() * 15);
            callMutated = true;
          }
          
          if (!c.details) {
            c.details = {
              customerGoal: 'Improve fitness and health',
              budget: 'Not mentioned',
              objections: 'None recorded',
              recommendedPlan: 'Standard Coaching Package',
              nextStep: 'Follow-up call'
            };
            callMutated = true;
          }
          
          if (c.issues) {
            c.issues = c.issues.map(iss => {
              let updatedIssue = iss.issue;
              let quoteMutated = false;
              if (iss.issue === 'Customer Interruption') { updatedIssue = 'Talking Over Customer'; callMutated = true; }
              else if (iss.issue === 'Guaranteed Outcomes') { updatedIssue = 'Guaranteed Weight Loss'; callMutated = true; }
              else if (iss.issue === 'Unauthorized Refund Guarantee') { updatedIssue = 'Hidden Charges'; callMutated = true; }
              else if (iss.issue === 'No Needs Discovery') { updatedIssue = 'Price Before Value'; callMutated = true; }
              else if (iss.issue === 'Missed Trial Booking') { updatedIssue = 'No Trial Booking'; callMutated = true; }
              
              if (!iss.quote) {
                // Supply a sensible mock quote based on issue type
                const matchType = issueTypes.find(t => t.issue === updatedIssue);
                iss.quote = matchType ? matchType.quote : "Advisor verbal quote unavailable.";
                quoteMutated = true;
              }
              
              if (quoteMutated || updatedIssue !== iss.issue) {
                callMutated = true;
              }
              return { ...iss, issue: updatedIssue };
            });
          }
          
          if (callMutated) mutated = true;
          return c;
        });
      }
      if (mutated) {
        console.log('Migrated db.json: Added product_knowledge/trial_booking scores and aligned compliance issue taxonomy.');
        writeDB(data);
      }
      
      return data;
    } catch (e) {
      console.error('Error reading database file, seeding instead:', e);
    }
  }
  
  // Seed database
  data = getSeedData();
  writeDB(data);
  return data;
};

export const writeDB = (newData) => {
  data = newData;
  ensureDirectoryExists(DB_PATH);
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
};

export const resetDB = () => {
  data = getSeedData();
  writeDB(data);
  return data;
};
