// Backend API Server for AI Voice Interview Bot
const express = require('express');
const cors = require('cors');
const path = require('path');

// Firebase Admin SDK initialization
const admin = require('firebase-admin');

// Initialize Firebase Admin SDK
try {
    // For production, you would use a service account key file
    // For development, we'll initialize without credentials if not available
    let serviceAccount;
    
    // Try to load service account key if it exists
    try {
        serviceAccount = require('./serviceAccountKey.json');
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });
    } catch (error) {
        console.log('Service account key not found, initializing with default credentials...');
        // Initialize without explicit credentials for development purposes
        admin.initializeApp();
    }
} catch (error) {
    console.error('Firebase Admin initialization error:', error);
}

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:5000', 'http://127.0.0.1:3000', 'http://127.0.0.1:5000'],
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from frontend
app.use('/api', express.static(path.join(__dirname, '../frontend')));

// Mock data for interview questions
const interviewQuestions = {
    hr: [
        "Hello! I'm your AI interviewer. Let's start with a simple question: What is your name and tell me about yourself?",
        "Why did you choose Computer Science Engineering?",
        "Why do you want to join our company?",
        "What are your strengths and weaknesses?",
        "Where do you see yourself in 5 years?",
        "Are you willing to relocate or work in shifts?",
        "How do you handle pressure or deadlines?",
        "What motivates you?",
        "How do you handle stress and pressure?",
        "What are your salary expectations?"
    ],
    cseFundamentals: [
        "What is an operating system?",
        "What is the difference between process and thread?",
        "What is deadlock?",
        "What is DBMS?",
        "What is the difference between SQL and NoSQL?",
        "What is normalization?",
        "What is a primary key and foreign key?",
        "What is TCP/IP?",
        "What is the difference between TCP and UDP?",
        "What is HTTP and HTTPS?",
        "What is SDLC?",
        "What is Agile methodology?"
    ],
    programming: [
        "What is a variable?",
        "What is the difference between compiler and interpreter?",
        "What is OOPS?",
        "What is encapsulation?",
        "What is inheritance?",
        "What is polymorphism?",
        "What is abstraction?",
        "How would you reverse a string?",
        "How would you check if a string is a palindrome?",
        "How would you find factorial of a number?",
        "How would you generate a Fibonacci series?",
        "How would you find the largest number in an array?"
    ],
    dsa: [
        "What is an array?",
        "What is a linked list?",
        "What is the difference between stack and queue?",
        "What is binary search?",
        "What is time complexity?",
        "Can you explain O(n) and O(log n)?"
    ],
    webTech: [
        "What is HTML?",
        "What is the difference between HTML and HTML5?",
        "What is CSS?",
        "What is JavaScript?",
        "What is the difference between frontend and backend?",
        "What is REST API?"
    ],
    projectBased: [
        "Can you explain your project?",
        "Why did you choose this project?",
        "What problem does your project solve?",
        "Which technologies did you use?",
        "What was your role in the project?",
        "How would you improve this project?"
    ],
    behavioral: [
        "Can you tell me about a challenge you faced?",
        "How do you work in a team?",
        "Have you ever failed? What did you learn?",
        "How do you handle conflicts?",
        "Can you describe a situation where you showed leadership?"
    ]
};

// Mock data for English practice prompts
const englishPrompts = [
    "Hello! Let's start with a simple conversation. How was your day today?",
    "Tell me about your hobbies and interests.",
    "Describe your hometown or city.",
    "What did you do last weekend?",
    "Talk about your favorite book or movie.",
    "Describe your dream vacation destination.",
    "What are your plans for the weekend?",
    "Tell me about a person who influenced you.",
    "Describe a typical day in your life.",
    "What are your goals for this year?",
    "Describe your morning routine.",
    "What's your favorite type of music and why?",
    "Tell me about your dream job.",
    "Describe your best friend.",
    "What's your favorite season and why?",
    "Talk about a movie that made you laugh.",
    "Describe your ideal weekend.",
    "What's your favorite childhood memory?",
    "Talk about a skill you'd like to learn.",
    "Describe your favorite place to relax.",
    "What's something you're proud of?",
    "Talk about a challenge you've overcome.",
    "Describe your favorite holiday tradition.",
    "What's your favorite way to spend free time?",
    "Tell me about a place you'd love to visit.",
    "What's something you've learned recently?",
    "Describe a book that changed your perspective.",
    "What's your favorite type of weather?",
    "Tell me about someone you admire.",
    "Describe your favorite time of day.",
    "What's a goal you've achieved recently?",
    "Talk about a new hobby you've tried.",
    "What's something that always makes you smile?",
    "Tell me about a tradition from your culture.",
    "Describe your favorite way to stay healthy.",
    "What's an accomplishment you're proud of?",
    "Talk about a time when you helped someone.",
    "Describe your favorite type of art or creative expression.",
    "What's something you're looking forward to?"
];

// Mock data for perfect answers
const perfectAnswers = {
    hr: {
        "Tell me about yourself": "I am a Computer Science Engineering student passionate about technology and innovation. I have experience in web development and software engineering with projects that demonstrate my problem-solving skills. I'm eager to apply my technical knowledge in a real-world setting and contribute to meaningful projects.",
        "Why did you choose Computer Science Engineering": "I chose CSE because of my fascination with technology and its potential to solve complex problems. Programming allows me to be creative while building practical solutions. The field is constantly evolving, which keeps me motivated to learn and adapt to new technologies.",
        "What are your strengths and weaknesses": "My strengths include strong problem-solving abilities, adaptability to new technologies, and effective communication skills. As for weaknesses, I sometimes spend too much time perfecting details, but I've learned to balance quality with efficiency by setting clear timelines.",
        "Why do you want to join our company": "Your company is known for innovation and fostering a learning environment where I can grow both technically and professionally. I appreciate your commitment to cutting-edge technology and the opportunity to work on impactful projects that align with my career goals.",
        "Where do you see yourself in 5 years": "In five years, I see myself as a senior software engineer or tech lead, mentoring junior developers and contributing to significant projects. I aim to have deep expertise in my chosen technology stack while also developing leadership skills.",
        "How do you handle pressure or deadlines": "I prioritize tasks based on urgency and importance, breaking large projects into manageable chunks. I maintain a calm approach by focusing on solutions rather than problems, and I'm not afraid to ask for help when needed.",
        "Are you willing to relocate or work in shifts": "Yes, I am willing to relocate or work in shifts as needed. I understand that flexibility is important in a professional environment and I am prepared to adapt to the company's requirements to contribute effectively.",
        "What motivates you": "I am motivated by the opportunity to solve complex problems and create innovative solutions. Learning new technologies and seeing the impact of my work on users and the organization drives me to continuously improve and excel in my role.",
        "How do you handle stress and pressure": "I manage stress by prioritizing tasks, breaking them into smaller manageable pieces, and maintaining a positive mindset. I also practice time management and ensure to take short breaks to maintain focus and productivity.",
        "What are your salary expectations": "My primary focus is on learning and growing in this role. I trust that the company offers a fair compensation package based on industry standards and my skills. I am open to discussing this during the final stages of the selection process."
    },
    cseFundamentals: {
        "What is an operating system": "An operating system is system software that manages computer hardware, software resources, and provides common services for computer programs. It acts as an intermediary between users and computer hardware, handling tasks like memory management, process scheduling, and file management.",
        "Difference between process and thread": "A process is an executing program with its own memory space, while a thread is a lightweight sub-process within a process that shares the process's resources. Processes are isolated from each other, but threads within the same process share memory space.",
        "What is deadlock": "Deadlock is a situation in operating systems where two or more processes are unable to proceed because each is waiting for the other to release a resource. It occurs when four conditions are met simultaneously: mutual exclusion, hold and wait, no preemption, and circular wait.",
        "What is DBMS": "A Database Management System (DBMS) is software that allows users to define, create, maintain, and control access to databases. It provides an interface between the database and end users or application programs, ensuring data is consistently organized and remains easily accessible.",
        "What is normalization": "Normalization is the process of organizing data in a database to reduce redundancy and improve data integrity. It involves dividing large tables into smaller related tables and defining relationships between them, typically following normal forms like 1NF, 2NF, and 3NF.",
        "Difference between SQL and NoSQL": "SQL databases are relational databases with structured query language, using tables with rows and columns. They follow ACID properties and are good for complex queries. NoSQL databases are non-relational, storing data in various formats like documents, key-value pairs, or graphs, offering more flexibility and scalability.",
        "What is a primary key and foreign key": "A primary key is a unique identifier for a record in a table, ensuring no duplicate values and not allowing NULL values. A foreign key is a field in one table that refers to the primary key in another table, establishing relationships between tables and maintaining referential integrity.",
        "What is TCP/IP": "TCP/IP stands for Transmission Control Protocol/Internet Protocol. It's a suite of communication protocols used to interconnect network devices on the internet. TCP ensures reliable data delivery, while IP handles addressing and routing of packets.",
        "Difference between TCP and UDP": "TCP is connection-oriented, ensuring reliable data delivery with error checking and retransmission of lost packets. UDP is connectionless, faster but doesn't guarantee delivery, making it suitable for real-time applications like video streaming.",
        "What is HTTP and HTTPS": "HTTP (HyperText Transfer Protocol) is the foundation of data communication on the web. HTTPS (HTTP Secure) is the secure version using SSL/TLS encryption to ensure data integrity and privacy between client and server.",
        "What is SDLC": "Software Development Life Cycle (SDLC) is a process that defines the stages involved in developing software, including planning, analysis, design, implementation, testing, deployment, and maintenance.",
        "What is Agile methodology": "Agile methodology is an iterative approach to software development that focuses on collaboration, flexibility, and customer satisfaction. It emphasizes delivering working software in short cycles called sprints, allowing for continuous feedback and adaptation."
    },
    englishPractice: {
        "How are you today?": "I am doing well today, thank you for asking. I feel positive and ready to practice my English skills. How are you?",
        "What is your name?": "My name is [Your Name]. It's a pleasure to meet you. In English, we introduce ourselves by saying 'My name is...' followed by our name.",
        "Where are you from?": "I am from [Your Location]. It's a beautiful place with [mention something about your location]. I enjoy sharing about my hometown with others.",
        "What did you do today?": "Today I woke up early and had breakfast. Then I practiced English for 30 minutes. In the afternoon, I studied for my classes. Now I am here practicing English speaking with you.",
        "What is your favorite food?": "My favorite food is [Your Favorite Food] because it tastes delicious and makes me feel happy. Food is an important part of our culture and brings people together.",
        "Tell me about your day": "Today was productive. I woke up at 7 AM, had a healthy breakfast, and started my work/studies. In the afternoon, I took a walk to refresh myself. Now I am practicing English which I really enjoy.",
        "What do you like about your college?": "I like the learning environment at my college. The professors are supportive and the campus is beautiful. I also enjoy the diverse group of students and the opportunities to participate in various activities.",
        "What is your dream job?": "My dream job is to become [Your Dream Job] because I am passionate about [relevant field]. This career path aligns with my interests and skills, and would allow me to contribute positively to society.",
        "Myself": "My name is [Your Name]. I am [age] years old and I come from [location]. I am currently studying/working in [field]. I enjoy [hobbies] and I am passionate about [interests]. My goal is to [personal goal].",
        "My college": "My college is [College Name] located in [location]. It has excellent academic programs and a supportive community. I am studying [major] and I appreciate the quality education and opportunities provided here. The professors are knowledgeable and the campus environment is conducive to learning.",
        "My favorite subject": "My favorite subject is [Subject Name] because it challenges me intellectually and connects to my interests. I enjoy learning about [specific aspects of the subject] and how it applies to real-world situations. This subject helps develop critical thinking skills that are valuable in my career path.",
        "Describe your morning routine": "Every morning, I wake up at 6:30 AM, brush my teeth, take a shower, and have a healthy breakfast. Then I check my schedule for the day and prepare for my classes or work. This routine helps me start the day with energy and focus.",
        "What's your favorite type of music and why?": "My favorite type of music is [Genre] because it relaxes me and helps me focus. Music has the power to change my mood and motivates me during difficult times. I especially enjoy listening to it while studying or working.",
        "What's something you're proud of?": "I am proud of [achievement/quality] because it required dedication and hard work. Accomplishing this taught me [lesson] and boosted my confidence. It remains a significant milestone in my personal growth."
    }
};

// Routes
app.get('/', (req, res) => {
    res.json({ message: 'AI Voice Interview Bot API Server' });
});

// Get interview questions by category
app.get('/api/questions/:category', (req, res) => {
    const category = req.params.category;
    if (interviewQuestions[category]) {
        res.json({
            category: category,
            questions: interviewQuestions[category],
            count: interviewQuestions[category].length
        });
    } else {
        res.status(404).json({ error: 'Category not found' });
    }
});

// Get all interview questions
app.get('/api/questions', (req, res) => {
    res.json({
        categories: Object.keys(interviewQuestions),
        questions: interviewQuestions
    });
});

// Get English practice prompts
app.get('/api/english-prompts', (req, res) => {
    res.json({
        prompts: englishPrompts,
        count: englishPrompts.length
    });
});

// Get perfect answer for a question
app.post('/api/perfect-answer', (req, res) => {
    const { question, category } = req.body;
    
    if (!question || !category) {
        return res.status(400).json({ error: 'Question and category are required' });
    }
    
    let answer = null;
    
    if (perfectAnswers[category]) {
        // Look for a matching question in the perfect answers database
        for (const [key, value] of Object.entries(perfectAnswers[category])) {
            if (question.toLowerCase().includes(key.toLowerCase()) || 
                key.toLowerCase().includes(question.toLowerCase().split(' ')[0])) {
                answer = value;
                break;
            }
        }
    }
    
    if (answer) {
        res.json({
            question: question,
            category: category,
            answer: answer
        });
    } else {
        res.json({
            question: question,
            category: category,
            answer: null,
            message: 'No perfect answer available for this specific question'
        });
    }
});

// Get feedback for user response
app.post('/api/feedback', (req, res) => {
    const { response, mode } = req.body;
    
    if (!response || !mode) {
        return res.status(400).json({ error: 'Response and mode are required' });
    }
    
    // Simple feedback generation based on length and keywords
    const words = response.toLowerCase().split(' ');
    const wordCount = words.length;
    
    let feedback = '';
    
    if (wordCount < 5) {
        feedback = 'Your response was quite short. Try to provide more details in your answer.';
    } else if (wordCount < 15) {
        feedback = 'Your response is okay, but try to elaborate more with specific examples.';
    } else {
        feedback = 'Great! Your response is detailed and informative.';
    }
    
    // Check for common positive indicators in responses
    const positiveIndicators = ['experience', 'learned', 'improved', 'worked', 'team', 'project', 'achieved', 'developed'];
    const hasPositiveIndicators = positiveIndicators.some(indicator => 
        response.toLowerCase().includes(indicator)
    );
    
    if (hasPositiveIndicators) {
        feedback += ' Good job mentioning relevant experience and achievements!';
    }
    
    // Additional feedback based on mode
    if (mode === 'interview') {
        feedback += ' Remember to structure your answers using the STAR method (Situation, Task, Action, Result) for interview questions.';
    } else {
        feedback += ' Keep practicing to improve your fluency and confidence.';
    }
    
    // Add advanced feedback
    const correctedResponse = manualCorrection(response);
    if (response !== correctedResponse) {
        feedback += `\nAdvanced Feedback: 
✅ Original: ${response}
📝 Corrected: ${correctedResponse}
💡 Learning: Pay attention to proper sentence structure and verb forms.`;
    } else {
        feedback += `\nAdvanced Feedback: 
✅ Great job! Your sentence structure is correct.
💡 Learning: Keep practicing to improve fluency and vocabulary.`;
    }
    
    // Additional analysis
    const hasComplexStructure = response.includes('because') || 
                               response.includes('although') || 
                               response.includes('however') ||
                               response.includes('therefore');
    
    if (wordCount > 8 && hasComplexStructure) {
        feedback += '\n🌟 Advanced Level: You are using complex sentence structures!';
    } else if (wordCount > 5) {
        feedback += '\n📈 Intermediate Level: Good sentence length and structure.';
    } else {
        feedback += '\n🌱 Beginner Level: Focus on building longer sentences.';
    }
    
    res.json({
        response: response,
        mode: mode,
        feedback: feedback,
        wordCount: wordCount
    });
});

// Manual correction function
function manualCorrection(userResponse) {
    // Split response into words
    const words = userResponse.toLowerCase().split(' ');
    let correctedResponse = userResponse;
    
    // Common corrections
    const corrections = {
        'i fine': 'I am fine',
        'i good': 'I am good',
        'i studying': 'I am studying',
        'i going': 'I am going',
        'i doing': 'I am doing',
        'i working': 'I am working',
        'i learning': 'I am learning',
        'me name': 'my name',
        'me from': 'I am from',
        'me like': 'I like',
        'me want': 'I want',
        'me go': 'I go',
        'me have': 'I have',
        'me doing': 'I am doing',
        'there are': 'there is', // For singular items
        'they is': 'they are'
    };
    
    // Apply corrections
    for (const [incorrect, correct] of Object.entries(corrections)) {
        if (correctedResponse.toLowerCase().includes(incorrect)) {
            correctedResponse = correctedResponse.replace(new RegExp(incorrect, 'gi'), correct);
        }
    }
    
    return correctedResponse;
}

// Calculate grammar score
function calculateGrammarScore(response) {
    // Simple grammar checking algorithm
    const words = response.toLowerCase().split(/\s+/);
    const wordCount = words.length;
    
    // Count basic grammar elements
    let hasVerb = false;
    let hasNoun = false;
    let hasArticle = false;
    let hasPreposition = false;
    
    // Common English articles
    const articles = ['a', 'an', 'the'];
    
    // Common English prepositions
    const prepositions = ['in', 'on', 'at', 'by', 'for', 'with', 'about', 'to', 'of', 'from'];
    
    // Common verb endings
    const verbEndings = ['ing', 'ed', 's'];
    
    words.forEach(word => {
        // Remove punctuation
        word = word.replace(/[.,!?;:]/g, '');
        
        if (articles.includes(word)) hasArticle = true;
        if (prepositions.includes(word)) hasPreposition = true;
        
        // Simple heuristic for verbs (words ending in common verb forms)
        if (verbEndings.some(ending => word.endsWith(ending)) || 
            ['am', 'is', 'are', 'was', 'were', 'do', 'does', 'did', 'have', 'has', 'had'].includes(word)) {
            hasVerb = true;
        }
        
        // Simple heuristic for nouns (words that don't match other categories)
        if (!articles.includes(word) && !prepositions.includes(word) && 
            !verbEndings.some(ending => word.endsWith(ending)) &&
            !['am', 'is', 'are', 'was', 'were', 'do', 'does', 'did', 'have', 'has', 'had', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them'].includes(word)) {
            hasNoun = true;
        }
    });
    
    // Calculate grammar score based on presence of elements
    let score = 50; // Base score
    if (hasArticle) score += 10;
    if (hasPreposition) score += 10;
    if (hasVerb) score += 15;
    if (hasNoun) score += 15;
    
    // Bonus for longer, more complex sentences
    if (wordCount > 10) score += 10;
    if (wordCount > 20) score += 10;
    
    // Cap the score at 100
    return Math.min(score, 100);
}

// Calculate pronunciation score (simulated)
function calculatePronunciationScore(response) {
    // In a real application, this would use actual pronunciation analysis
    // For now, we'll simulate based on response complexity and length
    const words = response.split(/\s+/);
    const wordCount = words.length;
    
    // Simulated pronunciation score based on complexity
    let score = 60; // Base score
    
    // Add points for longer responses
    if (wordCount > 5) score += 10;
    if (wordCount > 10) score += 10;
    if (wordCount > 15) score += 10;
    
    // Add points for diverse vocabulary (simulated)
    const uniqueWords = new Set(words.map(word => word.toLowerCase().replace(/[.,!?;:]/g, '')));
    if (uniqueWords.size > 8) score += 10;
    if (uniqueWords.size > 15) score += 10;
    
    return Math.min(score, 100);
}

// Calculate confidence score
function calculateConfidenceScore(response) {
    // Confidence is estimated based on response length, complexity, and positive language
    const words = response.split(/\s+/);
    const wordCount = words.length;
    
    let score = 50; // Base score
    
    // Add points for longer responses
    if (wordCount > 5) score += 15;
    if (wordCount > 10) score += 15;
    if (wordCount > 15) score += 10;
    
    // Check for confident language patterns
    const confidentWords = ['definitely', 'absolutely', 'certainly', 'confidently', 'believe', 'think', 'know', 'understand'];
    const hasConfidentWords = confidentWords.some(word => 
        response.toLowerCase().includes(word)
    );
    
    if (hasConfidentWords) score += 10;
    
    // Check for uncertain language patterns
    const uncertainWords = ['maybe', 'perhaps', 'probably', 'i think', 'i guess', 'not sure', 'kind of'];
    const hasUncertainWords = uncertainWords.some(word => 
        response.toLowerCase().includes(word.toLowerCase())
    );
    
    if (hasUncertainWords) score -= 10;
    
    return Math.max(score, 0);
}

// Calculate fluency score
function calculateFluencyScore(response) {
    // Fluency is estimated based on response structure and flow
    const sentences = response.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const wordCount = response.split(/\s+/).length;
    
    let score = 50; // Base score
    
    // Add points for complete sentences
    if (sentences.length >= 2) score += 20;
    if (sentences.length >= 3) score += 15;
    
    // Add points for longer responses
    if (wordCount > 10) score += 15;
    
    // Check for filler words that reduce fluency
    const fillerWords = ['um', 'uh', 'like', 'you know', 'so', 'well'];
    const fillerCount = fillerWords.reduce((count, word) => {
        return count + (response.toLowerCase().split(word).length - 1);
    }, 0);
    
    score -= (fillerCount * 5); // Deduct points for filler words
    
    return Math.max(score, 0);
}

// Get user statistics
app.get('/api/user-stats', (req, res) => {
    // Mock user stats - in a real app, this would come from a database
    res.json({
        totalResponses: 15,
        grammarScore: 75,
        pronunciationScore: 80,
        confidenceScore: 70,
        fluencyScore: 65,
        responses: [
            { text: "Sample response 1", timestamp: new Date(), mode: "interview", grammar: 70, pronunciation: 80, confidence: 75, fluency: 65 },
            { text: "Sample response 2", timestamp: new Date(), mode: "english", grammar: 80, pronunciation: 75, confidence: 70, fluency: 75 }
        ]
    });
});

// Update user statistics
app.post('/api/user-stats', (req, res) => {
    const { response, mode } = req.body;
    
    // In a real app, this would update user stats in a database
    res.json({
        message: 'Statistics updated successfully',
        response: response,
        mode: mode
    });
});

// Firebase Authentication and Database References
const db = admin.firestore();

// Helper function to get or create user profile
async function getUserProfile(userId) {
    try {
        const userRef = db.collection('users').doc(userId);
        const doc = await userRef.get();
        
        if (!doc.exists) {
            // Create new user profile with default values
            const newUser = {
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                totalResponses: 0,
                grammarScore: 75,
                pronunciationScore: 80,
                confidenceScore: 70,
                fluencyScore: 65,
                lastActive: admin.firestore.FieldValue.serverTimestamp()
            };
            await userRef.set(newUser);
            return newUser;
        }
        
        return doc.data();
    } catch (error) {
        console.error('Error getting user profile:', error);
        throw error;
    }
}

// Middleware to verify Firebase ID token
async function verifyToken(req, res, next) {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        // For development, allow requests without token
        req.user = { uid: 'dev-user' };
        return next();
    }
    
    const idToken = authHeader.split('Bearer ')[1];
    
    try {
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        req.user = decodedToken;
        next();
    } catch (error) {
        console.error('Token verification error:', error);
        // For development, allow requests without valid token
        req.user = { uid: 'dev-user' };
        next();
    }
}

// Use the token verification middleware for authenticated routes
app.use('/api/user-stats', verifyToken);
app.use('/api/perfect-answer', verifyToken);
app.use('/api/feedback', verifyToken);

// Routes
app.get('/', (req, res) => {
    res.json({ message: 'AI Voice Interview Bot API Server' });
});

// Get interview questions by category
app.get('/api/questions/:category', (req, res) => {
    const category = req.params.category;
    if (interviewQuestions[category]) {
        res.json({
            category: category,
            questions: interviewQuestions[category],
            count: interviewQuestions[category].length
        });
    } else {
        res.status(404).json({ error: 'Category not found' });
    }
});

// Get all interview questions
app.get('/api/questions', (req, res) => {
    res.json({
        categories: Object.keys(interviewQuestions),
        questions: interviewQuestions
    });
});

// Get English practice prompts
app.get('/api/english-prompts', (req, res) => {
    res.json({
        prompts: englishPrompts,
        count: englishPrompts.length
    });
});

// Get perfect answer for a question
app.post('/api/perfect-answer', async (req, res) => {
    const { question, category } = req.body;
    
    if (!question || !category) {
        return res.status(400).json({ error: 'Question and category are required' });
    }
    
    let answer = null;
    
    if (perfectAnswers[category]) {
        // Look for a matching question in the perfect answers database
        for (const [key, value] of Object.entries(perfectAnswers[category])) {
            if (question.toLowerCase().includes(key.toLowerCase()) || 
                key.toLowerCase().includes(question.toLowerCase().split(' ')[0])) {
                answer = value;
                break;
            }
        }
    }
    
    if (answer) {
        res.json({
            question: question,
            category: category,
            answer: answer
        });
    } else {
        res.json({
            question: question,
            category: category,
            answer: null,
            message: 'No perfect answer available for this specific question'
        });
    }
});

// Get feedback for user response
app.post('/api/feedback', async (req, res) => {
    const { response, mode } = req.body;
    
    if (!response || !mode) {
        return res.status(400).json({ error: 'Response and mode are required' });
    }
    
    // Simple feedback generation based on length and keywords
    const words = response.toLowerCase().split(' ');
    const wordCount = words.length;
    
    let feedback = '';
    
    if (wordCount < 5) {
        feedback = 'Your response was quite short. Try to provide more details in your answer.';
    } else if (wordCount < 15) {
        feedback = 'Your response is okay, but try to elaborate more with specific examples.';
    } else {
        feedback = 'Great! Your response is detailed and informative.';
    }
    
    // Check for common positive indicators in responses
    const positiveIndicators = ['experience', 'learned', 'improved', 'worked', 'team', 'project', 'achieved', 'developed'];
    const hasPositiveIndicators = positiveIndicators.some(indicator => 
        response.toLowerCase().includes(indicator)
    );
    
    if (hasPositiveIndicators) {
        feedback += ' Good job mentioning relevant experience and achievements!';
    }
    
    // Additional feedback based on mode
    if (mode === 'interview') {
        feedback += ' Remember to structure your answers using the STAR method (Situation, Task, Action, Result) for interview questions.';
    } else {
        feedback += ' Keep practicing to improve your fluency and confidence.';
    }
    
    // Add advanced feedback
    const correctedResponse = manualCorrection(response);
    if (response !== correctedResponse) {
        feedback += `
Advanced Feedback: 
✅ Original: ${response}
📝 Corrected: ${correctedResponse}
💡 Learning: Pay attention to proper sentence structure and verb forms.`;
    } else {
        feedback += `\nAdvanced Feedback: \n✅ Great job! Your sentence structure is correct.\n💡 Learning: Keep practicing to improve fluency and vocabulary.`;
    }
    
    // Additional analysis
    const hasComplexStructure = response.includes('because') || 
                               response.includes('although') || 
                               response.includes('however') ||
                               response.includes('therefore');
    
    if (wordCount > 8 && hasComplexStructure) {
        feedback += '\n🌟 Advanced Level: You are using complex sentence structures!';
    } else if (wordCount > 5) {
        feedback += '\n📈 Intermediate Level: Good sentence length and structure.';
    } else {
        feedback += '\n🌱 Beginner Level: Focus on building longer sentences.';
    }
    
    res.json({
        response: response,
        mode: mode,
        feedback: feedback,
        wordCount: wordCount
    });
});

// Get user statistics
app.get('/api/user-stats', async (req, res) => {
    try {
        const userId = req.user.uid;
        const userProfile = await getUserProfile(userId);
        
        // Get recent responses from Firestore
        const responsesSnapshot = await db.collection('users').doc(userId).collection('responses').orderBy('timestamp', 'desc').limit(10).get();
        const responses = [];
        responsesSnapshot.forEach(doc => {
            responses.push(doc.data());
        });
        
        res.json({
            totalResponses: userProfile.totalResponses,
            grammarScore: userProfile.grammarScore,
            pronunciationScore: userProfile.pronunciationScore,
            confidenceScore: userProfile.confidenceScore,
            fluencyScore: userProfile.fluencyScore,
            responses: responses
        });
    } catch (error) {
        console.error('Error getting user stats:', error);
        res.status(500).json({ error: 'Failed to get user statistics' });
    }
});

// Update user statistics
app.post('/api/user-stats', async (req, res) => {
    try {
        const userId = req.user.uid;
        const { response, mode } = req.body;
        
        // Calculate scores for this response
        const grammar = calculateGrammarScore(response);
        const pronunciation = calculatePronunciationScore(response);
        const confidence = calculateConfidenceScore(response);
        const fluency = calculateFluencyScore(response);
        
        // Get current user profile to calculate new averages
        const userRef = db.collection('users').doc(userId);
        const userDoc = await userRef.get();
        const userData = userDoc.data();
        
        // Calculate new averages
        const newTotalResponses = (userData?.totalResponses || 0) + 1;
        const newGrammarScore = Math.round(((userData?.grammarScore || 75) * (newTotalResponses - 1) + grammar) / newTotalResponses);
        const newPronunciationScore = Math.round(((userData?.pronunciationScore || 80) * (newTotalResponses - 1) + pronunciation) / newTotalResponses);
        const newConfidenceScore = Math.round(((userData?.confidenceScore || 70) * (newTotalResponses - 1) + confidence) / newTotalResponses);
        const newFluencyScore = Math.round(((userData?.fluencyScore || 65) * (newTotalResponses - 1) + fluency) / newTotalResponses);
        
        // Update user profile in Firestore
        await userRef.update({
            totalResponses: newTotalResponses,
            grammarScore: newGrammarScore,
            pronunciationScore: newPronunciationScore,
            confidenceScore: newConfidenceScore,
            fluencyScore: newFluencyScore,
            lastActive: admin.firestore.FieldValue.serverTimestamp()
        });
        
        // Store response details
        await userRef.collection('responses').add({
            text: response,
            mode: mode,
            grammar: grammar,
            pronunciation: pronunciation,
            confidence: confidence,
            fluency: fluency,
            timestamp: admin.firestore.FieldValue.serverTimestamp()
        });
        
        res.json({
            message: 'Statistics updated successfully',
            response: response,
            mode: mode
        });
    } catch (error) {
        console.error('Error updating user stats:', error);
        res.status(500).json({ error: 'Failed to update user statistics' });
    }
});

// Authentication routes
app.post('/auth/register', async (req, res) => {
    try {
        const { email, password, displayName } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }
        
        // Create user in Firebase Auth
        const userRecord = await admin.auth().createUser({
            email,
            password,
            displayName,
            disabled: false
        });
        
        // Create user profile in Firestore
        const userProfile = {
            uid: userRecord.uid,
            email: userRecord.email,
            displayName: userRecord.displayName,
            role: 'user', // Default role
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            totalResponses: 0,
            grammarScore: 75,
            pronunciationScore: 80,
            confidenceScore: 70,
            fluencyScore: 65,
            lastActive: admin.firestore.FieldValue.serverTimestamp()
        };
        
        await db.collection('users').doc(userRecord.uid).set(userProfile);
        
        res.json({
            message: 'User registered successfully',
            uid: userRecord.uid,
            email: userRecord.email
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }
        
        // In a real implementation, you would verify the credentials with Firebase Auth
        // For this demo, we'll just verify the user exists in the database
        const usersRef = db.collection('users');
        const userSnapshot = await usersRef.where('email', '==', email).limit(1).get();
        
        if (userSnapshot.empty) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        
        const userDoc = userSnapshot.docs[0];
        const userData = userDoc.data();
        
        // For demo purposes, we'll skip password verification
        // In a real app, you would hash and verify the password
        
        // Create custom token for the user
        const customToken = await admin.auth().createCustomToken(userDoc.id);
        
        res.json({
            message: 'Login successful',
            token: customToken,
            user: {
                uid: userDoc.id,
                email: userData.email,
                displayName: userData.displayName,
                role: userData.role || 'user'
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Admin routes - protected by admin role check
app.use('/admin', async (req, res, next) => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Authorization token required' });
    }
    
    const idToken = authHeader.split('Bearer ')[1];
    
    try {
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        req.user = decodedToken;
        
        // Check if user has admin role
        const userDoc = await db.collection('users').doc(decodedToken.uid).get();
        const userData = userDoc.data();
        
        if (userData?.role !== 'admin') {
            return res.status(403).json({ error: 'Admin access required' });
        }
        
        next();
    } catch (error) {
        console.error('Admin auth error:', error);
        res.status(401).json({ error: 'Invalid or expired token' });
    }
});

// Admin dashboard data
app.get('/admin/dashboard', async (req, res) => {
    try {
        // Get total users
        const usersSnapshot = await db.collection('users').get();
        const totalUsers = usersSnapshot.size;
        
        // Get total responses
        let totalResponses = 0;
        const usersDocs = usersSnapshot.docs;
        for (const userDoc of usersDocs) {
            const responsesSnapshot = await db.collection('users').doc(userDoc.id).collection('responses').get();
            totalResponses += responsesSnapshot.size;
        }
        
        // Get average scores
        let totalGrammar = 0, totalPronunciation = 0, totalConfidence = 0, totalFluency = 0;
        usersDocs.forEach(doc => {
            const data = doc.data();
            totalGrammar += data.grammarScore || 0;
            totalPronunciation += data.pronunciationScore || 0;
            totalConfidence += data.confidenceScore || 0;
            totalFluency += data.fluencyScore || 0;
        });
        
        const avgGrammar = totalUsers > 0 ? Math.round(totalGrammar / totalUsers) : 0;
        const avgPronunciation = totalUsers > 0 ? Math.round(totalPronunciation / totalUsers) : 0;
        const avgConfidence = totalUsers > 0 ? Math.round(totalConfidence / totalUsers) : 0;
        const avgFluency = totalUsers > 0 ? Math.round(totalFluency / totalUsers) : 0;
        
        res.json({
            totalUsers,
            totalResponses,
            averageScores: {
                grammar: avgGrammar,
                pronunciation: avgPronunciation,
                confidence: avgConfidence,
                fluency: avgFluency
            }
        });
    } catch (error) {
        console.error('Admin dashboard error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Admin user management
app.get('/admin/users', async (req, res) => {
    try {
        const usersSnapshot = await db.collection('users').get();
        const users = [];
        
        usersSnapshot.forEach(doc => {
            const data = doc.data();
            users.push({
                uid: doc.id,
                email: data.email,
                displayName: data.displayName,
                role: data.role,
                totalResponses: data.totalResponses,
                lastActive: data.lastActive,
                createdAt: data.createdAt
            });
        });
        
        res.json({ users });
    } catch (error) {
        console.error('Admin users error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Update user role
app.put('/admin/users/:uid/role', async (req, res) => {
    try {
        const { uid } = req.params;
        const { role } = req.body;
        
        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({ error: 'Invalid role. Use "user" or "admin"' });
        }
        
        // Update user role in Firestore
        await db.collection('users').doc(uid).update({
            role: role
        });
        
        // Update custom claims in Firebase Auth (optional)
        await admin.auth().setCustomUserClaims(uid, { role });
        
        res.json({ message: `User role updated to ${role}` });
    } catch (error) {
        console.error('Update user role error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Delete user
app.delete('/admin/users/:uid', async (req, res) => {
    try {
        const { uid } = req.params;
        
        // Delete user from Firestore
        await db.collection('users').doc(uid).delete();
        
        // Delete user from Firebase Auth (optional - be careful with this in production)
        // await admin.auth().deleteUser(uid);
        
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`API endpoints:`);
    console.log(`GET  /api/questions - Get all interview questions`);
    console.log(`GET  /api/questions/:category - Get questions by category`);
    console.log(`GET  /api/english-prompts - Get English practice prompts`);
    console.log(`POST /api/perfect-answer - Get perfect answer for a question`);
    console.log(`POST /api/feedback - Get feedback for user response`);
    console.log(`GET  /api/user-stats - Get user statistics`);
    console.log(`POST /api/user-stats - Update user statistics`);
    console.log(`POST /auth/register - Register new user`);
    console.log(`POST /auth/login - Login user`);
    console.log(`GET  /admin/dashboard - Admin dashboard data (requires admin role)`);
    console.log(`GET  /admin/users - Get all users (requires admin role)`);
    console.log(`PUT  /admin/users/:uid/role - Update user role (requires admin role)`);
    console.log(`\nFirebase Admin SDK initialized successfully`);
});