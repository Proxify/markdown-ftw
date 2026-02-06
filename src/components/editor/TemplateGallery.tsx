'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, BookTemplate, FileText, Briefcase, GraduationCap, Newspaper, Code } from 'lucide-react'

interface TemplateGalleryProps {
  isOpen: boolean
  onClose: () => void
  onSelect: (content: string, name: string) => void
}

const TEMPLATES: Array<{
  name: string
  description: string
  icon: React.ReactNode
  category: string
  content: string
}> = [
  {
    name: 'Meeting Notes',
    description: 'Structure your meeting minutes',
    icon: <FileText size={20} />,
    category: 'Business',
    content: `# Meeting Notes

## Meeting Details

- **Date:** ${new Date().toISOString().split('T')[0]}
- **Time:** 10:00 AM
- **Location:** Conference Room A / Zoom
- **Attendees:** @name1, @name2, @name3

## Agenda

1. Project status update
2. Q1 planning discussion
3. Resource allocation
4. Open items

## Discussion

### Project Status

- Current sprint is on track
- Feature X is 80% complete
- Bug fixes deployed yesterday

### Q1 Planning

| Priority | Item | Owner | Status |
|----------|------|-------|--------|
| High | Feature A | @name1 | In Progress |
| High | Feature B | @name2 | Planning |
| Medium | Refactor C | @name3 | Backlog |

## Action Items

- [ ] @name1 — Complete Feature A by Friday
- [ ] @name2 — Draft Feature B spec
- [ ] @name3 — Review PR #123

## Next Meeting

- **Date:** Next Tuesday
- **Focus:** Sprint review
`,
  },
  {
    name: 'Project README',
    description: 'Open source project documentation',
    icon: <Code size={20} />,
    category: 'Development',
    content: `# Project Name

> Brief description of what this project does.

[![License](https://img.shields.io/badge/license-MIT-blue.svg)]()
[![Build](https://img.shields.io/badge/build-passing-brightgreen.svg)]()

## Features

- ✨ Feature one
- 🚀 Feature two
- 🔒 Feature three
- 📦 Feature four

## Installation

\`\`\`bash
# Clone the repo
git clone https://github.com/user/project.git

# Install dependencies
cd project
npm install

# Start development server
npm run dev
\`\`\`

## Usage

\`\`\`javascript
import { something } from 'project';

const result = something({
  option: 'value',
});

console.log(result);
\`\`\`

## API Reference

### \`functionName(options)\`

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| \`option1\` | \`string\` | \`"default"\` | Description of option1 |
| \`option2\` | \`number\` | \`42\` | Description of option2 |
| \`option3\` | \`boolean\` | \`false\` | Description of option3 |

**Returns:** \`Promise<Result>\`

## Contributing

1. Fork the repository
2. Create your feature branch (\`git checkout -b feature/amazing\`)
3. Commit your changes (\`git commit -m 'Add amazing feature'\`)
4. Push to the branch (\`git push origin feature/amazing\`)
5. Open a Pull Request

## License

MIT © [Your Name](https://github.com/username)
`,
  },
  {
    name: 'Resume / CV',
    description: 'Professional resume template',
    icon: <Briefcase size={20} />,
    category: 'Personal',
    content: `# Jane Smith

**Senior Software Engineer** · San Francisco, CA

[jane@email.com](mailto:jane@email.com) · [linkedin.com/in/janesmith](https://linkedin.com) · [github.com/janesmith](https://github.com)

---

## Summary

Experienced software engineer with 8+ years building scalable web applications. Passionate about clean architecture, developer experience, and mentoring junior engineers.

## Experience

### **Senior Software Engineer** — TechCorp Inc.
*Jan 2022 – Present*

- Led migration of monolith to microservices, reducing deployment time by 80%
- Designed and implemented real-time notification system serving 2M+ users
- Mentored 5 junior engineers through structured growth program
- Reduced API latency by 60% through caching strategy overhaul

### **Software Engineer** — StartupXYZ
*Jun 2019 – Dec 2021*

- Built React frontend from scratch, achieving 95+ Lighthouse score
- Implemented CI/CD pipeline reducing release cycle from 2 weeks to 2 hours
- Developed internal tooling that saved 20 engineering hours per week

### **Junior Developer** — WebAgency
*Aug 2017 – May 2019*

- Delivered 15+ client projects using React, Node.js, and PostgreSQL
- Built reusable component library adopted across 8 projects

## Education

### **B.S. Computer Science** — University of California, Berkeley
*2013 – 2017*

- GPA: 3.8/4.0
- Relevant coursework: Algorithms, Distributed Systems, Machine Learning

## Skills

| Category | Technologies |
|----------|-------------|
| Languages | TypeScript, Python, Go, SQL |
| Frontend | React, Next.js, Tailwind CSS |
| Backend | Node.js, FastAPI, GraphQL |
| Infrastructure | AWS, Docker, Kubernetes, Terraform |
| Databases | PostgreSQL, Redis, MongoDB |

## Certifications

- AWS Solutions Architect – Professional
- Google Cloud Professional Data Engineer
`,
  },
  {
    name: 'Research Paper',
    description: 'Academic paper with citations',
    icon: <GraduationCap size={20} />,
    category: 'Academic',
    content: `# The Impact of Large Language Models on Software Development Practices

**Authors:** J. Smith, A. Johnson, M. Williams  
**Institution:** Department of Computer Science, University of Technology  
**Date:** February 2026

---

## Abstract

This paper examines the transformative effects of large language models (LLMs) on modern software development workflows. Through a mixed-methods study of 500 professional developers, we find that LLM adoption has increased code review throughput by 40% while raising new questions about code ownership and quality assurance.

**Keywords:** large language models, software engineering, developer productivity, AI-assisted coding

## 1. Introduction

The rapid advancement of artificial intelligence, particularly large language models, has fundamentally altered the landscape of software development. Since the introduction of code-specific LLMs in 2021, adoption rates among professional developers have exceeded 70% [1].

This study aims to answer three research questions:

1. **RQ1:** How has LLM adoption affected developer productivity metrics?
2. **RQ2:** What are the perceived benefits and risks among practitioners?
3. **RQ3:** How are organizations adapting their processes to accommodate AI tools?

## 2. Methodology

### 2.1 Participants

We recruited 500 professional software developers through:

| Channel | Respondents | Percentage |
|---------|-------------|------------|
| Professional networks | 200 | 40% |
| Open source communities | 150 | 30% |
| Corporate partnerships | 100 | 20% |
| Academic referrals | 50 | 10% |

### 2.2 Data Collection

Data was collected through:
- Structured surveys ($n = 500$)
- Semi-structured interviews ($n = 50$)
- Code repository analysis ($n = 1000$ repositories)

## 3. Results

### 3.1 Productivity Impact

Our analysis reveals statistically significant improvements:

$$
\\Delta P = \\frac{P_{after} - P_{before}}{P_{before}} \\times 100\\%
$$

Where $P$ represents the composite productivity score.

> "The biggest impact wasn't writing code faster — it was spending less time on boilerplate and more time on architecture decisions." — Participant #127

## 4. Discussion

The findings suggest a paradigm shift in how developers approach problem-solving...

## 5. Conclusion

LLMs represent a fundamental shift in software development methodology...

## References

1. GitHub. "Octoverse 2025: The state of AI in software development." (2025)
2. Smith, J. et al. "Measuring developer productivity in the age of AI." *ICSE 2025*.
3. Johnson, A. "Code quality implications of AI-assisted development." *TSE*, vol. 51, no. 3, 2025.
`,
  },
  {
    name: 'Blog Post',
    description: 'Engaging blog article structure',
    icon: <Newspaper size={20} />,
    category: 'Content',
    content: `# 10 Things I Learned Building a SaaS Product from Scratch

*Published: ${new Date().toISOString().split('T')[0]} · 8 min read*

---

Building a product from zero to paying customers taught me more than any bootcamp or blog post ever could. Here's the unfiltered truth.

## 1. Start Embarrassingly Small

> "If you're not embarrassed by the first version of your product, you've launched too late." — Reid Hoffman

My MVP was literally a single page with a form. No dashboard, no settings, no onboarding flow. Just the core value proposition. And you know what? People paid for it.

## 2. Talk to Users Before Writing Code

I spent 2 weeks interviewing potential users before writing a single line of code. The insights completely changed my initial assumptions:

| My Assumption | Reality |
|--------------|---------|
| Users want more features | Users want fewer, better features |
| Price sensitivity is high | Users gladly pay for time saved |
| Desktop-first | 60% of signups were mobile |

## 3. Your Tech Stack Doesn't Matter (Much)

I agonized over the "perfect" stack for weeks. Here's what I should have done:

\`\`\`
Pick something you know → Ship → Iterate → Optimize later
\`\`\`

The best technology is the one that lets you **move fastest**.

## 4. Pricing Is a Feature

Don't hide your pricing page. Don't make it complicated. I settled on:

- **Free tier** — enough to see value
- **Pro** — $9/month for individuals
- **Team** — $29/month for small teams

Simple. Clear. No "contact sales" black holes.

## 5. Ship Daily or Die

Some days I shipped a bug fix. Some days a whole feature. But I shipped *something* every single day for the first 90 days. The compound effect is real.

---

*What's your biggest lesson from building something? [Hit me up on Twitter](https://twitter.com) — I'd love to hear it.*

**Tags:** #startup #saas #building-in-public #lessons-learned
`,
  },
]

export function TemplateGallery({ isOpen, onClose, onSelect }: TemplateGalleryProps) {
  const categories = [...new Set(TEMPLATES.map(t => t.category))]

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
          >
            <div className="w-full max-w-3xl max-h-[80vh] bg-[#0f0f23] border border-white/10 rounded-2xl shadow-2xl flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center">
                    <BookTemplate size={20} className="text-violet-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-white">Templates</h2>
                    <p className="text-xs text-white/40">Start with a pre-built structure</p>
                  </div>
                </div>
                <button onClick={onClose} className="text-white/30 hover:text-white/70 transition-colors">
                  <X size={20} />
                </button>
              </div>

              {/* Templates grid */}
              <div className="flex-1 overflow-auto p-6">
                {categories.map(category => (
                  <div key={category} className="mb-6 last:mb-0">
                    <h3 className="text-xs uppercase tracking-wider text-white/30 font-medium mb-3">
                      {category}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {TEMPLATES.filter(t => t.category === category).map(template => (
                        <motion.button
                          key={template.name}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            onSelect(template.content, template.name)
                            onClose()
                          }}
                          className="flex items-start gap-3 p-4 rounded-xl bg-white/5 border border-white/5 hover:border-violet-500/30 hover:bg-violet-500/5 transition-all text-left"
                        >
                          <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0 text-white/50">
                            {template.icon}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-white/80">{template.name}</div>
                            <div className="text-xs text-white/40 mt-0.5">{template.description}</div>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
