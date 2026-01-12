// Global variables for speech recognition and synthesis
let recognition;
let isListening = false;
let currentMode = 'interview'; // 'interview' or 'english'

// Initialize speech recognition
function initSpeechRecognition() {
    // Check if browser supports speech recognition
    if ('webkitSpeechRecognition' in window) {
        recognition = new webkitSpeechRecognition();
    } else if ('SpeechRecognition' in window) {
        recognition = new SpeechRecognition();
    } else {
        alert('Your browser does not support speech recognition. Please use Chrome or Edge.');
        return;
    }

    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = function(event) {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
                transcript += event.results[i][0].transcript;
            } else {
                transcript += event.results[i][0].transcript;
            }
        }
        
        // Update transcript display based on current mode
        if (currentMode === 'interview') {
            document.getElementById('user-transcript').innerText = transcript;
        } else {
            document.getElementById('english-transcript').innerText = transcript;
        }
    };

    recognition.onerror = function(event) {
        console.error('Speech recognition error', event.error);
        stopListening();
    };

    recognition.onend = function() {
        isListening = false;
        updateButtonStates();
    };
}

// Initialize speech synthesis
function initSpeechSynthesis() {
    // Speech synthesis is supported by most modern browsers
    if (!('speechSynthesis' in window)) {
        alert('Your browser does not support speech synthesis.');
    }
}

// Start listening function
function startListening() {
    if (!recognition) {
        initSpeechRecognition();
    }
    
    if (!isListening) {
        recognition.start();
        isListening = true;
        updateButtonStates();
        
        // Add animation to transcript box
        const transcriptBox = currentMode === 'interview' 
            ? document.getElementById('user-transcript') 
            : document.getElementById('english-transcript');
        transcriptBox.classList.add('speaking');
        transcriptBox.classList.add('listening');
    }
}

// Stop listening function
function stopListening() {
    if (recognition && isListening) {
        recognition.stop();
        isListening = false;
        updateButtonStates();
        
        // Remove animation from transcript box
        const transcriptBox = currentMode === 'interview' 
            ? document.getElementById('user-transcript') 
            : document.getElementById('english-transcript');
        transcriptBox.classList.remove('speaking');
        transcriptBox.classList.remove('listening');
    }
}

// Function to speak text
function speakText(text) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.8; // Slower for better clarity
        utterance.pitch = 1.1; // Slightly higher pitch for better audibility
        utterance.volume = 0.9;
        utterance.lang = 'en-US';
        
        speechSynthesis.speak(utterance);
    }
}

// Function to speak text with advanced clarity (slower and clearer)
function speakTextWithClarity(text) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.6; // Much slower for maximum clarity
        utterance.pitch = 1.2; // Higher pitch for better clarity
        utterance.volume = 1.0;
        utterance.lang = 'en-US';
        
        // Pause between sentences for better understanding
        utterance.onboundary = function(event) {
            if (event.name === 'sentence' || event.name === 'word') {
                // Add slight pause between sentences/words
                if (event.name === 'sentence') {
                    setTimeout(() => {}, 300); // 300ms pause after sentence
                }
            }
        };
        
        speechSynthesis.speak(utterance);
    }
}

// Function to manually correct user's speech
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
    
    // Additional corrections for verb forms
    correctedResponse = correctedResponse.replace(/\b(\w+)ed\s(\w+)ed\b/g, (match, verb1, verb2) => {
        // This is a simple example - in practice, you'd have more complex rules
        return match; // Placeholder for more complex corrections
    });
    
    return correctedResponse;
}

// Function to provide advanced feedback with manual corrections
function provideAdvancedFeedback(userResponse) {
    // Get manual correction
    const correctedResponse = manualCorrection(userResponse);
    
    // Check if corrections were made
    let feedback = '';
    if (userResponse !== correctedResponse) {
        feedback = `Advanced Feedback: 
✅ Original: ${userResponse}
📝 Corrected: ${correctedResponse}
💡 Learning: Pay attention to proper sentence structure and verb forms.`;
    } else {
        feedback = `Advanced Feedback: 
✅ Great job! Your sentence structure is correct.
💡 Learning: Keep practicing to improve fluency and vocabulary.`;
    }
    
    // Additional advanced analysis
    const wordCount = userResponse.split(' ').length;
    const hasComplexStructure = userResponse.includes('because') || 
                               userResponse.includes('although') || 
                               userResponse.includes('however') ||
                               userResponse.includes('therefore');
    
    if (wordCount > 8 && hasComplexStructure) {
        feedback += '\n🌟 Advanced Level: You are using complex sentence structures!';
    } else if (wordCount > 5) {
        feedback += '\n📈 Intermediate Level: Good sentence length and structure.';
    } else {
        feedback += '\n🌱 Beginner Level: Focus on building longer sentences.';
    }
    
    return feedback;
}

// Update button states based on listening status
function updateButtonStates() {
    const startBtn = document.getElementById('start-btn');
    const stopBtn = document.getElementById('stop-btn');
    const englishStartBtn = document.getElementById('english-start-btn');
    const englishStopBtn = document.getElementById('english-stop-btn');
    
    if (isListening) {
        startBtn.disabled = true;
        englishStartBtn.disabled = true;
        stopBtn.disabled = false;
        englishStopBtn.disabled = false;
        startBtn.style.opacity = '0.6';
        englishStartBtn.style.opacity = '0.6';
        stopBtn.style.opacity = '1';
        englishStopBtn.style.opacity = '1';
    } else {
        startBtn.disabled = false;
        englishStartBtn.disabled = false;
        stopBtn.disabled = true;
        englishStopBtn.disabled = true;
        startBtn.style.opacity = '1';
        englishStartBtn.style.opacity = '1';
        stopBtn.style.opacity = '0.6';
        englishStopBtn.style.opacity = '0.6';
    }
}

// Switch between sections
function switchToSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(sectionId).classList.add('active');
    
    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    document.querySelector(`[href="#${sectionId}"]`).classList.add('active');
    
    // Set current mode based on section
    if (sectionId === 'interview') {
        currentMode = 'interview';
    } else if (sectionId === 'english') {
        currentMode = 'english';
    }
    
    // Smooth scroll to section
    document.getElementById(sectionId).scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// Navigation functionality
document.addEventListener('DOMContentLoaded', function() {
    // Initialize speech recognition and synthesis
    initSpeechRecognition();
    initSpeechSynthesis();
    
    // Set initial button states
    updateButtonStates();
    
    // Add event listeners to navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href && href.startsWith('#') && href !== '#') {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const sectionId = this.getAttribute('href').substring(1);
                switchToSection(sectionId);
            });
        }
    });
    
    // Add event listeners to hamburger menu
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    hamburger.addEventListener('click', function() {
        navLinks.classList.toggle('active');
    });
    
    // Add event listeners to control buttons
    document.getElementById('start-btn').addEventListener('click', startListening);
    document.getElementById('stop-btn').addEventListener('click', stopListening);
    document.getElementById('english-start-btn').addEventListener('click', startListening);
    document.getElementById('english-stop-btn').addEventListener('click', stopListening);
    
    // Add event listeners to next buttons - wrapping async functions
    document.getElementById('next-btn').addEventListener('click', function() {
        getNextInterviewQuestion();
    });
    document.getElementById('english-next-btn').addEventListener('click', function() {
        getNextEnglishPrompt();
    });
    
    // Initialize feedback UI
    updateFeedbackUI();
    

});

// Interview questions database organized by category
const interviewQuestions = {
    hr: [
        "Hello! I'm your AI interviewer. Let's start with a simple question: What is your name and tell me about yourself?",
        "Why did you choose Computer Science Engineering?",
        "Why do you want to join our company?",
        "What are your strengths and weaknesses?",
        "Where do you see yourself in 5 years?",
        "Are you willing to relocate or work in shifts?",
        "How do you handle pressure or deadlines?",
        "What motivates you?"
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

// Current question category
let currentCategory = 'hr';
let currentQuestionIndex = 0;

// Function to get next interview question from backend API
async function getNextInterviewQuestion() {
    stopListening();
    
    // Provide feedback for the previous answer
    const userTranscript = document.getElementById('user-transcript').innerText;
    if (userTranscript && userTranscript !== 'Your speech will appear here...') {
        const feedback = await generateFeedback(userTranscript, 'interview');
        document.getElementById('interview-feedback').innerHTML = `<p>${feedback}</p>`;
    }
    
    // Move to next question in current category
    try {
        const response = await fetch(`./api/questions/${currentCategory}`);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        
        const data = await response.json();
        const questions = data.questions;
        
        // Move to next question in current category
        currentQuestionIndex = (currentQuestionIndex + 1) % questions.length;
        
        // If we've gone through all questions in this category, move to next category
        if (currentQuestionIndex === 0) {
            const categories = Object.keys(interviewQuestions);
            const currentCategoryIndex = categories.indexOf(currentCategory);
            currentCategory = categories[(currentCategoryIndex + 1) % categories.length];
            
            // Fetch questions for the new category
            const newCategoryResponse = await fetch(`/api/questions/${currentCategory}`);
            if (!newCategoryResponse.ok) {
                throw new Error('Network response was not ok');
            }
            
            const newCategoryData = await newCategoryResponse.json();
            currentQuestionIndex = 0;
        }
        
        const question = questions[currentQuestionIndex];
        document.getElementById('ai-question').innerText = question;
        
        // Clear the transcript box
        document.getElementById('user-transcript').innerText = 'Listening... Please speak after the beep.';
        
        // Speak the question with clarity
        speakTextWithClarity(question);
    } catch (error) {
        console.error('Error fetching questions:', error);
        
        // Fallback to local questions if API fails
        const questions = interviewQuestions[currentCategory];
        currentQuestionIndex = (currentQuestionIndex + 1) % questions.length;
        
        // If we've gone through all questions in this category, move to next category
        if (currentQuestionIndex === 0) {
            const categories = Object.keys(interviewQuestions);
            const currentCategoryIndex = categories.indexOf(currentCategory);
            currentCategory = categories[(currentCategoryIndex + 1) % categories.length];
            currentQuestionIndex = 0;
        }
        
        const question = interviewQuestions[currentCategory][currentQuestionIndex];
        document.getElementById('ai-question').innerText = question;
        
        // Clear the transcript box
        document.getElementById('user-transcript').innerText = 'Listening... Please speak after the beep.';
        
        // Speak the question with clarity
        speakTextWithClarity(question);
    }
}

// Function to switch interview category using backend API
async function switchInterviewCategory(category) {
    if (interviewQuestions.hasOwnProperty(category)) {
        currentCategory = category;
        currentQuestionIndex = 0;
        
        try {
            const response = await fetch(`./api/questions/${currentCategory}`);
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            
            const data = await response.json();
            const question = data.questions[currentQuestionIndex];
            document.getElementById('ai-question').innerText = question;
            
            // Clear the transcript box
            document.getElementById('user-transcript').innerText = 'Listening... Please speak after the beep.';
            
            // Speak the question with clarity
            speakTextWithClarity(question);
        } catch (error) {
            console.error('Error fetching questions:', error);
            
            // Fallback to local questions if API fails
            const question = interviewQuestions[currentCategory][currentQuestionIndex];
            document.getElementById('ai-question').innerText = question;
            
            // Clear the transcript box
            document.getElementById('user-transcript').innerText = 'Listening... Please speak after the beep.';
            
            // Speak the question with clarity
            speakTextWithClarity(question);
        }
    }
}

// English practice prompts database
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
    "What are your goals for this year?"
];

// Additional dynamic conversation topics
const dynamicConversationTopics = [
    "Describe your morning routine.",
    "What's your favorite type of music and why?",
    "Tell me about your dream job.",
    "What's your favorite food and why?",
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
    "Describe your favorite type of weather.",
    "What's something that always makes you smile?",
    "Tell me about a tradition from your culture.",
    "Describe your favorite way to stay healthy.",
    "What's an accomplishment you're proud of?",
    "Talk about a time when you helped someone.",
    "Describe your favorite type of art or creative expression.",
    "What's something you're looking forward to?"
];

let currentPromptIndex = 0;

// Function to generate a random conversation topic
function generateRandomTopic() {
    const topics = [...englishPrompts, ...dynamicConversationTopics];
    const randomIndex = Math.floor(Math.random() * topics.length);
    return topics[randomIndex];
}



// English practice modes
const englishPracticeModes = {
    daily: 'daily',
    sentence: 'sentence',
    seminar: 'seminar',
    thinkSpeak: 'thinkSpeak'
};

// Current practice mode
let currentEnglishMode = englishPracticeModes.daily;

// Daily English questions
const dailyEnglishQuestions = [
    "Hello! How are you today?",
    "What is your name?",
    "Where are you from?",
    "What did you do today?",
    "What is your favorite food?",
    "How old are you?",
    "What do you do for work or study?",
    "What are your hobbies?",
    "What is your favorite color?",
    "Do you have any pets?"
];

// Sentence practice phrases
const sentencePracticePhrases = [
    "I am learning English.",
    "I want to speak confidently.",
    "Today I am practicing English speaking.",
    "I will improve my communication skills.",
    "I am confident in my English abilities.",
    "I enjoy practicing English every day.",
    "My English is getting better.",
    "I can speak English fluently."
];

// Seminar topics
const seminarTopics = [
    "Myself",
    "My college",
    "My favorite subject",
    "Technology",
    "Artificial Intelligence",
    "My family",
    "My hometown",
    "My future plans"
];

// Think & Speak prompts
const thinkSpeakPrompts = [
    "Tell me about your day.",
    "What do you like about your college?",
    "What is your dream job?",
    "Describe your favorite place.",
    "What are your goals for this year?",
    "Tell me about your family.",
    "What is your favorite hobby?",
    "Describe your ideal vacation."
];

// Perfect answers database for English practice
const perfectEnglishAnswers = {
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
};

// Function to get perfect English answer for a question from backend API
async function getPerfectEnglishAnswer(question) {
    try {
        // Use the same endpoint for English answers, treating it as a special category
        const response = await fetch('./api/perfect-answer', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                question, 
                category: 'englishPractice' 
            })
        });
        
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        
        const data = await response.json();
        return data.answer;
    } catch (error) {
        console.error('Error fetching perfect English answer:', error);
        // Fallback to local perfect answers if API fails
        // Look for a matching question in the perfect answers database
        for (const [key, answer] of Object.entries(perfectEnglishAnswers)) {
            if (question.toLowerCase().includes(key.toLowerCase()) || 
                key.toLowerCase().includes(question.toLowerCase().split(' ')[0])) {
                return answer;
            }
        }
        
        // If no exact match, try partial matches
        const questionLower = question.toLowerCase();
        for (const [key, answer] of Object.entries(perfectEnglishAnswers)) {
            if (questionLower.includes(key.toLowerCase()) || 
                key.toLowerCase().includes(questionLower.split(' ')[0])) {
                return answer;
            }
        }
        
        return null; // Return null if no perfect answer is found
    }
}

// Function to display perfect English answer for current question
async function showPerfectEnglishAnswer() {
    const currentPrompt = document.getElementById('ai-english-prompt').innerText;
    
    // Get the perfect answer for this question
    const perfectAnswer = await getPerfectEnglishAnswer(currentPrompt);
    
    if (perfectAnswer) {
        // Display the perfect answer
        document.getElementById('english-feedback').innerHTML = `
            <div class="perfect-answer-section">
                <h4>Perfect Answer:</h4>
                <p class="perfect-answer-text" contenteditable="true">${perfectAnswer}</p>
                <div class="perfect-answer-controls">
                    <button class="btn primary-btn" onclick="speakPerfectAnswer('${perfectAnswer.replace(/'/g, "\\'")}')">🔊 Listen to Answer</button>
                    <button class="btn secondary-btn" onclick="editPerfectAnswer()">✏️ Edit Answer</button>
                    <button class="btn accent-btn" onclick="saveEditedAnswer()">💾 Save Answer</button>
                </div>
            </div>
        `;
    } else {
        // Create a Google search link for the prompt
        const searchQuery = encodeURIComponent(currentPrompt);
        const googleSearchUrl = `https://www.google.com/search?q=${searchQuery}`;
        
        document.getElementById('english-feedback').innerHTML = `
            <div class="perfect-answer-section">
                <h4>Perfect Answer:</h4>
                <p>Perfect answer not available for this specific question.</p>
                <div class="google-search-suggestion">
                    <p>Would you like to search for this question online?</p>
                    <a href="${googleSearchUrl}" target="_blank" class="btn accent-btn">🔍 Search on Google</a>
                </div>
            </div>
        `;
    }
}

// Function to get next English practice prompt from backend API
async function getNextEnglishPrompt() {
    stopListening();
    
    // Provide feedback for the previous response
    const userTranscript = document.getElementById('english-transcript').innerText;
    if (userTranscript && userTranscript !== 'Your speech will appear here...') {
        const feedback = generateEnglishFeedback(userTranscript, currentEnglishMode);
        document.getElementById('english-feedback').innerHTML = `<p>${feedback}</p>`;
    }
    
    try {
        // Get next prompt from backend API
        const response = await fetch('./api/english-prompts');
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        
        const data = await response.json();
        const prompts = data.prompts;
        
        // Get a random prompt from the backend
        const randomIndex = Math.floor(Math.random() * prompts.length);
        const prompt = prompts[randomIndex];
        
        document.getElementById('ai-english-prompt').innerText = prompt;
        
        // Clear the transcript box
        document.getElementById('english-transcript').innerText = 'Listening... Please speak after the beep.';
        
        // Speak the prompt with clarity
        speakTextWithClarity(prompt);
    } catch (error) {
        console.error('Error fetching English prompts:', error);
        
        // Fallback to local prompts if API fails
        // Get next prompt based on current mode
        let prompt = "";
        switch(currentEnglishMode) {
            case englishPracticeModes.daily:
                const dailyIndex = Math.floor(Math.random() * dailyEnglishQuestions.length);
                prompt = dailyEnglishQuestions[dailyIndex];
                break;
                
            case englishPracticeModes.sentence:
                const sentenceIndex = Math.floor(Math.random() * sentencePracticePhrases.length);
                prompt = sentencePracticePhrases[sentenceIndex];
                break;
                
            case englishPracticeModes.seminar:
                const seminarIndex = Math.floor(Math.random() * seminarTopics.length);
                prompt = `Please speak 3-5 sentences about: ${seminarTopics[seminarIndex]}`;
                break;
                
            case englishPracticeModes.thinkSpeak:
                const thinkSpeakIndex = Math.floor(Math.random() * thinkSpeakPrompts.length);
                prompt = thinkSpeakPrompts[thinkSpeakIndex];
                break;
                
            default:
                const defaultIndex = Math.floor(Math.random() * englishPrompts.length);
                prompt = englishPrompts[defaultIndex];
        }
        
        document.getElementById('ai-english-prompt').innerText = prompt;
        
        // Clear the transcript box
        document.getElementById('english-transcript').innerText = 'Listening... Please speak after the beep.';
        
        // Speak the prompt with clarity
        speakTextWithClarity(prompt);
    }
}

// Function to switch English practice mode
function switchEnglishMode(mode) {
    if (Object.values(englishPracticeModes).includes(mode)) {
        currentEnglishMode = mode;
        
        // Update the UI to reflect the mode change
        const modeButtons = document.querySelectorAll('.english-mode-btn');
        modeButtons.forEach(btn => btn.classList.remove('active'));
        
        // Get next prompt for the new mode
        getNextEnglishPrompt();
    }
}

// Function to generate English feedback with corrections from backend API
async function generateEnglishFeedback(userResponse, mode) {
    // Update user statistics
    await updateUserStats(userResponse, 'english');
    
    try {
        // Send user response to backend for analysis
        const response = await fetch('./api/feedback', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ response: userResponse, mode })
        });
        
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        
        const data = await response.json();
        return data.feedback;
    } catch (error) {
        console.error('Error fetching English feedback:', error);
        
        // Fallback to local feedback generation if API fails
        // Check for common mistakes and provide corrections
        let feedback = 'Good job! ';
        
        // Check for common grammar mistakes
        let correction = '';
        let hasMistake = false;
        
        // Check for missing "am/is/are"
        if (userResponse.toLowerCase().includes('i fine') || userResponse.toLowerCase().includes('i good')) {
            correction = "Small correction: say 'I am fine' instead of 'I fine', or 'I am good' instead of 'I good'. ";
            hasMistake = true;
        }
        
        // Check for incorrect verb forms
        if (userResponse.toLowerCase().includes('i studying') && !userResponse.toLowerCase().includes('i am studying')) {
            correction += "Correction: say 'I am studying' instead of 'I studying'. ";
            hasMistake = true;
        }
        
        // If no specific mistakes found, provide general feedback
        if (!hasMistake) {
            feedback += 'Your sentence structure is good! Keep practicing to improve fluency.';
        } else {
            feedback += correction + 'Try again confidently.';
        }
        
        // Add advanced feedback
        feedback += '\n' + provideAdvancedFeedback(userResponse);
        
        // Add positive reinforcement
        feedback += '\nYou can click "Show Perfect Answer" to see an ideal response for this question.';
        
        return feedback;
    }
}

// Initialize user statistics
let userStats = {
    totalResponses: 0,
    grammarScore: 75,
    pronunciationScore: 80,
    confidenceScore: 70,
    fluencyScore: 65,
    responses: []
};

// Function to calculate grammar score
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

// Function to calculate pronunciation score (simulated)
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

// Function to calculate confidence score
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

// Function to calculate fluency score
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

// Function to update user statistics with backend API
async function updateUserStats(response, mode) {
    try {
        // Send user response to backend for statistics update
        const responseAPI = await fetch('./api/user-stats', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ response, mode })
        });
        
        if (!responseAPI.ok) {
            throw new Error('Network response was not ok');
        }
        
        const data = await responseAPI.json();
        
        // Update local statistics as well
        userStats.totalResponses++;
        
        // Calculate scores for this response
        const grammar = calculateGrammarScore(response);
        const pronunciation = calculatePronunciationScore(response);
        const confidence = calculateConfidenceScore(response);
        const fluency = calculateFluencyScore(response);
        
        // Update averages (weighted average with previous scores)
        userStats.grammarScore = Math.round((userStats.grammarScore * (userStats.totalResponses - 1) + grammar) / userStats.totalResponses);
        userStats.pronunciationScore = Math.round((userStats.pronunciationScore * (userStats.totalResponses - 1) + pronunciation) / userStats.totalResponses);
        userStats.confidenceScore = Math.round((userStats.confidenceScore * (userStats.totalResponses - 1) + confidence) / userStats.totalResponses);
        userStats.fluencyScore = Math.round((userStats.fluencyScore * (userStats.totalResponses - 1) + fluency) / userStats.totalResponses);
        
        // Store response for history
        userStats.responses.push({
            text: response,
            timestamp: new Date(),
            mode: mode,
            grammar: grammar,
            pronunciation: pronunciation,
            confidence: confidence,
            fluency: fluency
        });
        
        // Update feedback section UI
        updateFeedbackUI();
        
        return data;
    } catch (error) {
        console.error('Error updating user stats:', error);
        
        // Fallback to local statistics update if API fails
        userStats.totalResponses++;
        
        // Calculate scores for this response
        const grammar = calculateGrammarScore(response);
        const pronunciation = calculatePronunciationScore(response);
        const confidence = calculateConfidenceScore(response);
        const fluency = calculateFluencyScore(response);
        
        // Update averages (weighted average with previous scores)
        userStats.grammarScore = Math.round((userStats.grammarScore * (userStats.totalResponses - 1) + grammar) / userStats.totalResponses);
        userStats.pronunciationScore = Math.round((userStats.pronunciationScore * (userStats.totalResponses - 1) + pronunciation) / userStats.totalResponses);
        userStats.confidenceScore = Math.round((userStats.confidenceScore * (userStats.totalResponses - 1) + confidence) / userStats.totalResponses);
        userStats.fluencyScore = Math.round((userStats.fluencyScore * (userStats.totalResponses - 1) + fluency) / userStats.totalResponses);
        
        // Store response for history
        userStats.responses.push({
            text: response,
            timestamp: new Date(),
            mode: mode,
            grammar: grammar,
            pronunciation: pronunciation,
            confidence: confidence,
            fluency: fluency
        });
        
        // Update feedback section UI
        updateFeedbackUI();
    }
}

// Function to update feedback UI with backend data
async function updateFeedbackUI() {
    try {
        // Fetch user stats from backend API
        const response = await fetch('./api/user-stats');
        
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        
        const data = await response.json();
        
        // Update local userStats with backend data
        userStats.totalResponses = data.totalResponses;
        userStats.grammarScore = data.grammarScore;
        userStats.pronunciationScore = data.pronunciationScore;
        userStats.confidenceScore = data.confidenceScore;
        userStats.fluencyScore = data.fluencyScore;
        userStats.responses = data.responses;
        
        // Update score bars
        document.getElementById('grammar-score').style.width = userStats.grammarScore + '%';
        document.getElementById('pronunciation-score').style.width = userStats.pronunciationScore + '%';
        document.getElementById('confidence-score').style.width = userStats.confidenceScore + '%';
        document.getElementById('fluency-score').style.width = userStats.fluencyScore + '%';
        
        document.getElementById('grammar-score').innerText = userStats.grammarScore + '%';
        document.getElementById('pronunciation-score').innerText = userStats.pronunciationScore + '%';
        document.getElementById('confidence-score').innerText = userStats.confidenceScore + '%';
        document.getElementById('fluency-score').innerText = userStats.fluencyScore + '%';
        
        // Generate detailed feedback
        generateDetailedFeedback();
    } catch (error) {
        console.error('Error fetching user stats:', error);
        
        // Fallback to local stats if API fails
        // Update score bars
        document.getElementById('grammar-score').style.width = userStats.grammarScore + '%';
        document.getElementById('pronunciation-score').style.width = userStats.pronunciationScore + '%';
        document.getElementById('confidence-score').style.width = userStats.confidenceScore + '%';
        document.getElementById('fluency-score').style.width = userStats.fluencyScore + '%';
        
        document.getElementById('grammar-score').innerText = userStats.grammarScore + '%';
        document.getElementById('pronunciation-score').innerText = userStats.pronunciationScore + '%';
        document.getElementById('confidence-score').innerText = userStats.confidenceScore + '%';
        document.getElementById('fluency-score').innerText = userStats.fluencyScore + '%';
        
        // Generate detailed feedback
        generateDetailedFeedback();
    }
}

// Function to generate detailed feedback
function generateDetailedFeedback() {
    let feedback = [];
    
    // Grammar feedback
    if (userStats.grammarScore < 60) {
        feedback.push('Focus on improving your grammar. Try to use correct verb tenses and sentence structures.');
    } else if (userStats.grammarScore < 80) {
        feedback.push('Your grammar is good, but you can improve by practicing more complex sentence structures.');
    } else {
        feedback.push('Excellent grammar! Keep practicing to maintain your high level.');
    }
    
    // Pronunciation feedback
    if (userStats.pronunciationScore < 60) {
        feedback.push('Work on your pronunciation. Practice speaking slowly and clearly.');
    } else if (userStats.pronunciationScore < 80) {
        feedback.push('Your pronunciation is getting better. Continue practicing difficult sounds.');
    } else {
        feedback.push('Great pronunciation! Your speech is clear and understandable.');
    }
    
    // Confidence feedback
    if (userStats.confidenceScore < 60) {
        feedback.push('Try to speak with more confidence. Take your time and believe in your abilities.');
    } else if (userStats.confidenceScore < 80) {
        feedback.push('Your confidence is improving. Keep practicing to become more comfortable speaking.');
    } else {
        feedback.push('You speak with great confidence! Keep up the good work.');
    }
    
    // Fluency feedback
    if (userStats.fluencyScore < 60) {
        feedback.push('Work on your fluency. Try to speak more smoothly without pauses.');
    } else if (userStats.fluencyScore < 80) {
        feedback.push('Your fluency is good. Practice speaking in longer sentences to improve flow.');
    } else {
        feedback.push('Excellent fluency! You speak smoothly and naturally.');
    }
    
    // Update detailed feedback content
    const feedbackContent = document.getElementById('detailed-feedback-content');
    feedbackContent.innerHTML = feedback.map(f => `<p>${f}</p>`).join('');
    
    // Generate suggestions
    generateSuggestions();
}

// Function to generate suggestions
function generateSuggestions() {
    const suggestions = [];
    
    if (userStats.grammarScore < 70) {
        suggestions.push('Practice using correct verb tenses in your sentences');
        suggestions.push('Learn common sentence patterns and structures');
    }
    
    if (userStats.pronunciationScore < 70) {
        suggestions.push('Listen to native speakers and practice repeating phrases');
        suggestions.push('Focus on difficult sounds like "th", "r", and "l"');
    }
    
    if (userStats.confidenceScore < 70) {
        suggestions.push('Start with shorter, simpler sentences and build up');
        suggestions.push('Practice speaking in front of a mirror to build confidence');
    }
    
    if (userStats.fluencyScore < 70) {
        suggestions.push('Practice speaking without stopping to think too much');
        suggestions.push('Try to connect your ideas with transition words');
    }
    
    if (suggestions.length === 0) {
        suggestions.push('Continue practicing regularly to maintain your skills');
        suggestions.push('Try more challenging conversation topics');
    }
    
    // Update suggestions list
    const suggestionsList = document.getElementById('suggestions-list');
    suggestionsList.innerHTML = suggestions.map(s => `<li>${s}</li>`).join('');
}

// Perfect answers database for different categories
const perfectAnswers = {
    hr: {
        "Tell me about yourself": "I am a Computer Science Engineering student passionate about technology and innovation. I have experience in web development and software engineering with projects that demonstrate my problem-solving skills. I'm eager to apply my technical knowledge in a real-world setting and contribute to meaningful projects.",
        
        "Why did you choose Computer Science Engineering": "I chose CSE because of my fascination with technology and its potential to solve complex problems. Programming allows me to be creative while building practical solutions. The field is constantly evolving, which keeps me motivated to learn and adapt to new technologies.",
        
        "What are your strengths and weaknesses": "My strengths include strong problem-solving abilities, adaptability to new technologies, and effective communication skills. As for weaknesses, I sometimes spend too much time perfecting details, but I've learned to balance quality with efficiency by setting clear timelines.",
        
        "Why do you want to join our company": "Your company is known for innovation and fostering a learning environment where I can grow both technically and professionally. I appreciate your commitment to cutting-edge technology and the opportunity to work on impactful projects that align with my career goals.",
        
        "Where do you see yourself in 5 years": "In five years, I see myself as a senior software engineer or tech lead, mentoring junior developers and contributing to significant projects. I aim to have deep expertise in my chosen technology stack while also developing leadership skills.",
        
        "How do you handle pressure or deadlines": "I prioritize tasks based on urgency and importance, breaking large projects into manageable chunks. I maintain a calm approach by focusing on solutions rather than problems, and I'm not afraid to ask for help when needed."
    },
    
    cseFundamentals: {
        "What is an operating system": "An operating system is system software that manages computer hardware, software resources, and provides common services for computer programs. It acts as an intermediary between users and computer hardware, handling tasks like memory management, process scheduling, and file management.",
        
        "Difference between process and thread": "A process is an executing program with its own memory space, while a thread is a lightweight sub-process within a process that shares the process's resources. Processes are isolated from each other, but threads within the same process share memory space.",
        
        "What is deadlock": "Deadlock is a situation in operating systems where two or more processes are unable to proceed because each is waiting for the other to release a resource. It occurs when four conditions are met simultaneously: mutual exclusion, hold and wait, no preemption, and circular wait.",
        
        "What is DBMS": "A Database Management System (DBMS) is software that allows users to define, create, maintain, and control access to databases. It provides an interface between the database and end users or application programs, ensuring data is consistently organized and remains easily accessible.",
        
        "What is normalization": "Normalization is the process of organizing data in a database to reduce redundancy and improve data integrity. It involves dividing large tables into smaller related tables and defining relationships between them, typically following normal forms like 1NF, 2NF, and 3NF."
    },
    
    programming: {
        "What is OOPS": "Object-Oriented Programming System (OOPS) is a programming paradigm based on the concept of objects containing data and methods. It emphasizes four main principles: encapsulation, inheritance, polymorphism, and abstraction, making code more modular, reusable, and maintainable.",
        
        "What is encapsulation": "Encapsulation is an OOP concept that bundles data and methods that work on that data within a single unit (class). It restricts direct access to object components and protects data from accidental modification by external code through access modifiers like private, public, and protected.",
        
        "How would you reverse a string": "I would reverse a string using built-in methods or loops. For example, in JavaScript: `function reverseString(str) { return str.split('').reverse().join(''); }` or by using a loop to build a new string with characters in reverse order."
    }
};

// Function to show all available answers
function showAllAnswers() {
    let allAnswersHTML = '<div class="all-answers-section"><h3>All Available Answers</h3>';
    
    for (const [category, answers] of Object.entries(perfectAnswers)) {
        allAnswersHTML += `<div class="category-answers"><h4>${category.charAt(0).toUpperCase() + category.slice(1)} Questions:</h4>`;
        
        for (const [question, answer] of Object.entries(answers)) {
            allAnswersHTML += `
            <div class="answer-item">
                <p class="answer-question"><strong>Q:</strong> ${question}</p>
                <p class="answer-text"><strong>A:</strong> ${answer}</p>
            </div>`;
        }
        
        allAnswersHTML += '</div>';
    }
    
    allAnswersHTML += '</div>';
    
    // Display in the feedback section
    document.getElementById('interview-feedback').innerHTML = allAnswersHTML;
    
    // Also update English feedback if needed
    document.getElementById('english-feedback').innerHTML = allAnswersHTML;
}

// Add button to show all answers in the HTML (this will be added to the UI)
function addShowAllAnswersButton() {
    // Add the button to both sections if it doesn't already exist
    const interviewControls = document.querySelector('#interview .controls');
    if (interviewControls && !document.getElementById('show-all-btn')) {
        const showAllBtn = document.createElement('button');
        showAllBtn.id = 'show-all-btn';
        showAllBtn.className = 'btn secondary-btn';
        showAllBtn.textContent = 'Show All Answers';
        showAllBtn.onclick = showAllAnswers;
        interviewControls.appendChild(showAllBtn);
    }
    
    const englishControls = document.querySelector('#english .controls');
    if (englishControls && !document.getElementById('show-all-english-btn')) {
        const showAllEnglishBtn = document.createElement('button');
        showAllEnglishBtn.id = 'show-all-english-btn';
        showAllEnglishBtn.className = 'btn secondary-btn';
        showAllEnglishBtn.textContent = 'Show All Answers';
        showAllEnglishBtn.onclick = showAllAnswers;
        englishControls.appendChild(showAllEnglishBtn);
    }
}

// Call this function when the page loads
window.addEventListener('load', addShowAllAnswersButton);

// Function to get perfect answer for a question from backend API
async function getPerfectAnswer(question, category) {
    try {
        const response = await fetch('./api/perfect-answer', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ question, category })
        });
        
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        
        const data = await response.json();
        return data.answer;
    } catch (error) {
        console.error('Error fetching perfect answer:', error);
        // Fallback to local perfect answers if API fails
        for (const [key, answer] of Object.entries(perfectAnswers[category] || {})) {
            if (question.toLowerCase().includes(key.toLowerCase()) || 
                key.toLowerCase().includes(question.toLowerCase().split(' ')[0])) {
                return answer;
            }
        }
        return null;
    }
}

// Function to display perfect answer for current question
async function showPerfectAnswer() {
    const currentQuestion = document.getElementById('ai-question').innerText;
    
    // Determine the current category based on the question
    let category = currentCategory;
    
    // Get the perfect answer for this question
    const perfectAnswer = await getPerfectAnswer(currentQuestion, category);
    
    if (perfectAnswer) {
        // Display the perfect answer
        document.getElementById('interview-feedback').innerHTML = `
            <div class="perfect-answer-section">
                <h4>Perfect Answer:</h4>
                <p class="perfect-answer-text" contenteditable="true">${perfectAnswer}</p>
                <div class="perfect-answer-controls">
                    <button class="btn primary-btn" onclick="speakPerfectAnswer('${perfectAnswer.replace(/'/g, "\\'")}')">🔊 Listen to Answer</button>
                    <button class="btn secondary-btn" onclick="editPerfectAnswer()">✏️ Edit Answer</button>
                    <button class="btn accent-btn" onclick="saveEditedAnswer()">💾 Save Answer</button>
                </div>
            </div>
        `;
    } else {
        // Create a Google search link for the question
        const searchQuery = encodeURIComponent(currentQuestion);
        const googleSearchUrl = `https://www.google.com/search?q=${searchQuery}`;
        
        document.getElementById('interview-feedback').innerHTML = `
            <div class="perfect-answer-section">
                <h4>Perfect Answer:</h4>
                <p>No perfect answer available for this specific question.</p>
                <div class="google-search-suggestion">
                    <p>Would you like to search for this question online?</p>
                    <a href="${googleSearchUrl}" target="_blank" class="btn accent-btn">🔍 Search on Google</a>
                </div>
            </div>
        `;
    }
}

// Function to edit perfect answer
function editPerfectAnswer() {
    const answerElement = document.querySelector('.perfect-answer-text');
    if (answerElement) {
        // Make the text editable
        answerElement.contentEditable = true;
        answerElement.focus();
        
        // Select all text for easy editing
        const range = document.createRange();
        range.selectNodeContents(answerElement);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
    }
}

// Function to save edited answer
function saveEditedAnswer() {
    const answerElement = document.querySelector('.perfect-answer-text');
    if (answerElement) {
        // Make the text non-editable
        answerElement.contentEditable = false;
        
        // Get the updated text
        const updatedAnswer = answerElement.innerText;
        
        // Update the button to reflect the new content
        const controlsDiv = answerElement.nextElementSibling;
        if (controlsDiv) {
            controlsDiv.innerHTML = `
                <button class="btn primary-btn" onclick="speakPerfectAnswer('${updatedAnswer.replace(/'/g, "\\'")}')">🔊 Listen to Answer</button>
                <button class="btn secondary-btn" onclick="editPerfectAnswer()">✏️ Edit Answer</button>
                <button class="btn accent-btn" onclick="saveEditedAnswer()">💾 Save Answer</button>
            `;
        }
    }
}

// Function to speak the perfect answer
function speakPerfectAnswer(answer) {
    speakTextWithClarity(answer);
}

// Function to generate feedback based on user's speech from backend API
async function generateFeedback(userResponse, mode) {
    try {
        // Send user response to backend for analysis
        const response = await fetch('./api/feedback', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ response: userResponse, mode })
        });
        
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        
        const data = await response.json();
        
        // Update user statistics
        await updateUserStats(userResponse, mode);
        
        return data.feedback;
    } catch (error) {
        console.error('Error fetching feedback:', error);
        // Fallback to local feedback generation if API fails
        // Simple feedback generation based on length and keywords
        const words = userResponse.toLowerCase().split(' ');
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
            userResponse.toLowerCase().includes(indicator)
        );
        
        if (hasPositiveIndicators) {
            feedback += ' Good job mentioning relevant experience and achievements!';
        }
        
        // Additional feedback based on mode
        if (mode === 'interview') {
            feedback += ' Remember to structure your answers using the STAR method (Situation, Task, Action, Result) for interview questions.';
            
            // Add golden interview strategy feedback
            if (!userResponse.toLowerCase().includes("i don't know") && !userResponse.toLowerCase().includes("not sure")) {
                feedback += ' Good approach! Remember the golden interview strategy: speak clearly in English, explain with simple examples, and if you don\'t know something, say "I am not sure, but I am learning this concept."';
            }
            
            // Add perfect answer suggestion
            feedback += ' You can click "Show Perfect Answer" to see an ideal response for this question.';
        } else {
            feedback += ' Keep practicing to improve your fluency and confidence.';
        }
        
        // Add advanced feedback
        feedback += '\n' + provideAdvancedFeedback(userResponse);
        
        return feedback;
    }
}

// Handle window resize for responsive navigation
window.addEventListener('resize', function() {
    if (window.innerWidth > 768) {
        document.querySelector('.nav-links').classList.remove('active');
    }
});