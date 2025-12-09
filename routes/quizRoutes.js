// /server/routes/quizRoutes.js (UPDATED with GET route)

const express = require('express');
const Quiz = require('../models/Quiz'); // Import the Quiz model

const router = express.Router();

// ✅ POST: Create quiz
router.post('/', async (req, res) => {
    try {
        const { title, questions } = req.body;

        if (!title || !questions || questions.length === 0) {
            return res.status(400).json({ message: 'Title and at least one question are required.' });
        }
        
        // Basic Question Validation (assuming 4 options required, as in previous steps)
        for (const q of questions) {
            if (!q.questionText || !q.options || q.options.length !== 4) {
                 return res.status(400).json({ message: "Invalid question format: requires text and 4 options." });
            }
        }

        const newQuiz = new Quiz({ title, questions });
        await newQuiz.save();

        return res.status(201).json({ 
            message: 'Quiz successfully published!',
            quizId: newQuiz._id, 
            quizTitle: newQuiz.title
        });
    } catch (error) {
        console.error('Error saving quiz:', error);
        return res.status(500).json({ message: 'Internal Server Error during quiz creation.' });
    }
});

// ⬇️ NEW: GET /api/quizzes - Endpoint to fetch all quizzes ⬇️
router.get('/', async (req, res) => {
    try {
        // Fetch all quizzes, selecting only the necessary fields
        const quizzes = await Quiz.find({}, 'title questions createdAt')
            .sort({ createdAt: -1 }); // Sort by newest first

        // Transform data to include the question count and mock analytics
        const transformedQuizzes = quizzes.map(quiz => ({
            id: quiz._id,
            title: quiz.title,
            questionsCount: quiz.questions.length,
            createdAt: quiz.createdAt.toISOString().split('T')[0], // Simple date format
            // Mock placeholder values for analytics
            timesTaken: Math.floor(Math.random() * 200) + 10,
            avgScore: parseFloat((Math.random() * 30 + 65).toFixed(1)), 
        }));

        return res.status(200).json(transformedQuizzes);
    } catch (error) {
        console.error('Error fetching quizzes:', error);
        return res.status(500).json({ message: 'Failed to fetch quizzes.' });
    }
});

module.exports = router;