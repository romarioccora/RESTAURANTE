const Groq = require('groq-sdk');

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
    timeout: 120000,
    maxRetries: 0
});

module.exports = groq;