const { GoogleGenerativeAI } = require('@google/generative-ai');

class AIService {
  constructor() {
    this.enabled = !!(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.length > 20);
    if (this.enabled) {
      this.initAI();
    }
  }

  async initAI() {
    try {
      this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      // Try 1.5-flash first, then fallback to Pro
      this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      console.log('🤖 AI Service: Model set to gemini-1.5-flash');
    } catch (err) {
      console.warn('⚠️ AI Service: 1.5-flash failed, trying gemini-pro', err.message);
      try {
        this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
        console.log('🤖 AI Service: Model set to gemini-pro');
      } catch (err2) {
        console.error('❌ AI Service: All models failed:', err2.message);
        this.enabled = false;
      }
    }
  }

  /**
   * Summarize a meeting transcript and extract decisions + tasks
   */
  async summarizeMeeting(transcript, participants = []) {
    if (this.enabled) {
      try {
        const prompt = `You are an AI assistant for a software project management tool.

Analyze the following meeting transcript and extract structured information.

Participants: ${participants.join(', ') || 'Unknown'}

Transcript:
---
${transcript}
---

Respond ONLY with valid JSON matching this exact structure:
{
  "summary": "2-3 sentence summary of the meeting",
  "decisions": ["decision 1", "decision 2"],
  "extractedTasks": [
    {
      "title": "task title",
      "assignee": "person name or null",
      "dueDate": "relative date like '3 days' or null",
      "priority": "low|medium|high|critical",
      "category": "backend|frontend|design|infrastructure|research|testing|devops"
    }
  ]
}`;

        const result = await this.model.generateContent(prompt);
        const text = result.response.text().trim();
        // Strip markdown code fences if present
        const jsonStr = text.replace(/^```json\n?/, '').replace(/\n?```$/, '');
        return JSON.parse(jsonStr);
      } catch (err) {
        console.error('AI summarization failed, using fallback:', err.message);
        return this._fallbackSummarize(transcript);
      }
    }
    return this._fallbackSummarize(transcript);
  }

  /**
   * Conversational Chatbot method
   */
  async chat(message, projectContext) {
    if (this.enabled) {
      try {
        const prompt = `You are a helpful Project Management Assistant chatbot. 
You are embedded in the "Hindsight AI Project Manager" tool.

Project Context:
${JSON.stringify(projectContext, null, 2)}

User Message: "${message}"

Your task is to:
1. Talk naturally and helpfully to the user.
2. Provide suggestions based on the project context (Task statuses, delays, etc).
3. If the user asks where to buy or acquire resources for their project (like servers, UI templates, domains, tech tools, or SaaS), explicitly suggest established marketplaces and platforms. For example: Recommend AWS or Vercel for hosting, ThemeForest or MUI for templates, Namecheap for domains, etc.

Respond directly to the user's message using Markdown formatting. Maintain a professional, encouraging, and helpful PM persona. Keep responses concise but highly informative.`;

        const result = await this._generate(prompt);
        return result.response.text().trim();
      } catch (err) {
        console.error('Chat error:', err.message);
        return `⚠️ AI Error: ${err.message}. Please verify your Gemini API key has access to 'gemini-1.5-flash' or 'gemini-pro'.`;
      }
    }
    return "AI features are currently disabled. Please provide a GEMINI_API_KEY in the backend environment variables.";
  }

  /**
   * Generate narrative insight from pattern data
   */
  async generateNarrativeInsight(patternData) {
    if (this.enabled) {
      try {
        const prompt = `You are an AI project management advisor. 
        
Based on this project data pattern, write a concise, actionable insight (2-3 sentences max):
${JSON.stringify(patternData, null, 2)}

Focus on: what the pattern means, why it matters, and what to do about it.
Write in second-person ("Your team...", "Consider...").
Do NOT include any JSON or markdown formatting.`;

        const result = await this._generate(prompt);
        return result.response.text().trim();
      } catch (err) {
        return patternData.message || 'Pattern detected.';
      }
    }
    return patternData.message || 'Pattern detected.';
  }

  /**
   * Rule-based fallback when no API key is available
   */
  _fallbackSummarize(transcript) {
    const lines = transcript.split('\n').filter(l => l.trim().length > 0);
    const wordCount = transcript.split(' ').length;

    // Extract action items (lines with "will", "should", "need to", "assigned")
    const actionLines = lines.filter(l =>
      /\b(will|should|need to|assigned|todo|action|task|implement|build|fix|create)\b/i.test(l)
    );

    const decisions = lines.filter(l =>
      /\b(decided|agreed|confirmed|will use|going with|approved)\b/i.test(l)
    ).slice(0, 5).map(l => l.trim());

    const extractedTasks = actionLines.slice(0, 5).map(l => ({
      title: l.trim().replace(/^[-*•]\s*/, '').substring(0, 80),
      assignee: null,
      dueDate: null,
      priority: 'medium',
      category: this._inferCategory(l)
    }));

    return {
      summary: `Meeting transcript with ${lines.length} entries and approximately ${wordCount} words. ${actionLines.length} action items identified. Review and assign tasks to team members.`,
      decisions: decisions.length > 0 ? decisions : ['No clear decisions detected — review transcript manually'],
      extractedTasks
    };
  }

  _inferCategory(text) {
    const t = text.toLowerCase();
    if (/\b(api|server|database|backend|node|express|mongo)\b/.test(t)) return 'backend';
    if (/\b(ui|frontend|react|css|design|component)\b/.test(t)) return 'frontend';
    if (/\b(deploy|docker|aws|server|infra|devops|ci\/cd)\b/.test(t)) return 'devops';
    if (/\b(test|qa|spec|coverage)\b/.test(t)) return 'testing';
    if (/\b(research|explore|spike|investigate)\b/.test(t)) return 'research';
    return 'backend';
  }
}

module.exports = new AIService();
