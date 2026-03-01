// ── Prompt Engine ──────────────────────────────────────────────
// Pure client-side functions that analyse a raw idea and produce
// structured, production-ready prompts.

const ROLE_MAP = {
  technical:
    'Act as a Senior Software Architect & Technical Lead with 15+ years of experience in designing scalable, production-grade systems.',
  business:
    'Act as a Fortune-500 Business Strategist & Management Consultant with deep expertise in market analysis, growth strategy, and operational excellence.',
  creative:
    'Act as a World-Class Creative Director & Storytelling Expert with award-winning experience across branding, copywriting, and multimedia content.',
  ai:
    'Act as an AI/ML Research Scientist & Prompt Engineer with cutting-edge knowledge of large language models, fine-tuning, and instruction design.',
  general:
    'Act as a Versatile Expert Advisor with broad, cross-domain knowledge spanning technology, business, science, and the humanities.',
};

const DEPTH_INSTRUCTIONS = {
  beginner:
    'Use simple, accessible language. Explain jargon when it appears. Provide step-by-step guidance suitable for someone new to this topic.',
  intermediate:
    'Assume working knowledge of the domain. Use professional terminology with brief clarifications only where necessary. Balance depth with clarity.',
  advanced:
    'Use expert-level terminology freely. Prioritise depth, nuance, and edge-case handling. Include advanced techniques and trade-off analysis.',
};

const FORMAT_TEMPLATES = {
  technical: `## Output Format
- Use markdown with clear headings, code blocks, and bullet points
- Include architecture diagrams in mermaid syntax where relevant
- Provide implementation steps with code snippets
- End with a "Potential Pitfalls" section`,
  business: `## Output Format
- Use an executive-summary style: lead with the key insight
- Include data-backed recommendations in a numbered list
- Add a risk/opportunity matrix if applicable
- Close with concrete, time-bound action items`,
  creative: `## Output Format
- Lead with a compelling hook or headline
- Use vivid, sensory language and storytelling techniques
- Structure the output in clearly labelled sections
- Include alternative creative directions as variants`,
  ai: `## Output Format
- Structure the output as a composable prompt template
- Include system/user message separation where applicable
- Add evaluation criteria and success metrics
- Provide chain-of-thought reasoning examples`,
  general: `## Output Format
- Use clear markdown with logical section headings
- Lead each section with a summary sentence
- Include examples where they add clarity
- Close with actionable next steps`,
};

// ── Topic Expansion ───────────────────────────────────────────
// When a user types something short/vague, detect the topic and
// expand it with specific, actionable details.

const TOPIC_PATTERNS = [
  {
    pattern: /\b(food|restaurant|recipe|cook|menu|dining|cafe|bakery|catering|meal|cuisine|kitchen)\b/i,
    topic: 'food_website',
    expansion: {
      objective: 'Design and build a professional food/restaurant website that drives online orders, showcases the menu beautifully, and creates an irresistible dining experience online',
      requirements: [
        'Interactive menu with categories (appetizers, mains, desserts, drinks), high-quality food photography placeholders, dietary filters (vegan, gluten-free, halal), and pricing',
        'Online ordering/reservation system with date-time picker, party size, special requests, and confirmation flow',
        'Hero section with mouth-watering food imagery, restaurant story/about section, chef profiles, and ambiance gallery',
        'Location page with embedded map, opening hours, contact form, and directions',
        'Customer reviews/testimonials carousel with star ratings',
        'Mobile-responsive design optimized for on-the-go ordering',
        'SEO-optimized for local search ("best restaurant near me")',
        'Social media integration (Instagram feed, Facebook reviews)',
      ],
    },
  },
  {
    pattern: /\b(ecommerce|e-commerce|shop|store|sell|product|cart|checkout|marketplace)\b/i,
    topic: 'ecommerce',
    expansion: {
      objective: 'Build a modern, conversion-optimized e-commerce platform with seamless shopping experience, secure payments, and inventory management',
      requirements: [
        'Product catalog with categories, filters (price, size, color, rating), search with autocomplete, and sort options',
        'Product detail pages with image gallery/zoom, size guide, reviews, related products, and add-to-cart with quantity selector',
        'Shopping cart with real-time updates, promo code support, shipping calculator, and saved items/wishlist',
        'Multi-step checkout flow: shipping address → payment method → order review → confirmation',
        'User accounts with order history, tracking, saved addresses, and payment methods',
        'Admin dashboard for inventory management, order processing, and sales analytics',
        'Payment integration (Stripe/Razorpay) with SSL security badges',
        'Mobile-first responsive design with PWA capabilities',
      ],
    },
  },
  {
    pattern: /\b(fitness|gym|workout|exercise|health|wellness|yoga|training|sport)\b/i,
    topic: 'fitness',
    expansion: {
      objective: 'Create an engaging fitness/wellness platform that motivates users with workout plans, progress tracking, and community features',
      requirements: [
        'Workout library with categorized exercises (strength, cardio, flexibility), video demonstrations, difficulty levels, and muscle group targeting',
        'Personalized workout plans based on goals (weight loss, muscle gain, endurance), fitness level, and available equipment',
        'Progress tracking dashboard with charts (weight, reps, duration), streak counter, achievements/badges, and before/after photos',
        'Nutrition section with meal plans, calorie calculator, macronutrient breakdown, and recipe suggestions',
        'Class/session booking system with trainer profiles, schedules, and virtual class support',
        'Community features: forums, challenges, leaderboards, and social sharing',
        'Mobile-responsive with offline workout access',
        'Integration with wearables (Apple Watch, Fitbit) for heart rate and step data',
      ],
    },
  },
  {
    pattern: /\b(education|learning|course|tutorial|school|university|student|teach|lms|academy)\b/i,
    topic: 'education',
    expansion: {
      objective: 'Build a comprehensive educational platform with structured courses, interactive learning, progress tracking, and certification',
      requirements: [
        'Course catalog with categories, difficulty levels, duration estimates, instructor info, ratings, and enrollment counts',
        'Lesson player with video streaming, chapter navigation, playback speed control, subtitles, and note-taking sidebar',
        'Interactive assessments: quizzes, coding exercises, assignments with auto-grading and detailed feedback',
        'Student dashboard with enrolled courses, progress bars, upcoming deadlines, certificates earned, and study streaks',
        'Discussion forums per course with Q&A, upvoting, instructor-verified answers, and peer mentoring',
        'Certificate generation with verification codes and LinkedIn sharing',
        'Admin panel for course creation, student analytics, revenue tracking, and content management',
        'Mobile-responsive with offline video download support',
      ],
    },
  },
  {
    pattern: /\b(portfolio|personal|resume|cv|showcase|developer|designer|freelanc)\b/i,
    topic: 'portfolio',
    expansion: {
      objective: 'Design a stunning personal portfolio website that showcases skills, projects, and professional experience to attract clients and employers',
      requirements: [
        'Striking hero section with animated name/title, professional photo, one-line tagline, and call-to-action buttons',
        'Projects showcase with filterable grid/masonry layout, project cards with thumbnails, tech stack tags, live demo and GitHub links',
        'About section with professional bio, skills visualization (progress bars or radar chart), and downloadable resume/CV',
        'Experience timeline with company names, roles, dates, and key achievements',
        'Testimonials/recommendations from clients or colleagues',
        'Blog/articles section for thought leadership content',
        'Contact section with form, social media links, email, and availability status',
        'Dark/light mode toggle, smooth scroll animations, and micro-interactions',
      ],
    },
  },
  {
    pattern: /\b(blog|article|news|magazine|content|publish|editorial|journal|cms)\b/i,
    topic: 'blog',
    expansion: {
      objective: 'Create a modern, content-focused blog/magazine platform with excellent readability, SEO optimization, and content management',
      requirements: [
        'Clean, typography-focused article layout with estimated reading time, author bio, published date, and category tags',
        'Homepage with featured article hero, latest posts grid, trending/popular sidebar, and category navigation',
        'Article features: table of contents, code syntax highlighting, image galleries, embedded media, and social sharing buttons',
        'Category and tag system with archive pages, search with filters, and related articles suggestions',
        'Newsletter subscription with email capture popup and dedicated landing page',
        'Comment system with threading, likes, and moderation tools',
        'Author profiles with bio, social links, and published articles list',
        'SEO optimization: meta tags, Open Graph, structured data, sitemap, and fast page loads',
      ],
    },
  },
  {
    pattern: /\b(travel|booking|hotel|flight|tourism|trip|vacation|destination|airbnb|hostel)\b/i,
    topic: 'travel',
    expansion: {
      objective: 'Build an inspiring travel platform with destination discovery, booking capabilities, itinerary planning, and user reviews',
      requirements: [
        'Destination pages with stunning hero imagery, weather info, best time to visit, top attractions, and local tips',
        'Search and booking system with date pickers, guest count, filters (price, rating, amenities), and availability calendar',
        'Itinerary builder with day-by-day planning, map integration, drag-and-drop reordering, and sharing options',
        'User reviews and ratings with photos, verified stay badges, and helpful vote system',
        'Price comparison across providers with deal alerts and flexible date suggestions',
        'User profiles with trip history, wishlists, saved destinations, and travel badges',
        'Interactive maps with points of interest, route planning, and nearby recommendations',
        'Mobile-responsive with offline itinerary access and currency converter',
      ],
    },
  },
  {
    pattern: /\b(healthcare|medical|doctor|patient|clinic|hospital|telemedicine|health\s*care|appointment|pharmacy)\b/i,
    topic: 'healthcare',
    expansion: {
      objective: 'Design a HIPAA-conscious healthcare platform with appointment scheduling, patient portal, telemedicine, and health record management',
      requirements: [
        'Doctor directory with specialties, qualifications, experience, availability, and patient ratings',
        'Appointment booking system with real-time availability, specialty filters, insurance compatibility, and reminders',
        'Patient portal with medical history, prescriptions, lab results, visit summaries, and secure messaging',
        'Telemedicine/video consultation with waiting room, screen sharing, prescription e-signing, and session notes',
        'Health dashboard with vitals tracking, medication reminders, and upcoming appointments',
        'Insurance and billing management with claims tracking and payment history',
        'Emergency information page with critical contacts and nearest facilities',
        'Accessibility compliance (WCAG 2.1 AA), mobile-responsive, and multi-language support',
      ],
    },
  },
  {
    pattern: /\b(finance|banking|fintech|payment|invest|stock|crypto|wallet|budget|money|loan)\b/i,
    topic: 'finance',
    expansion: {
      objective: 'Build a secure, user-friendly fintech platform with account management, transactions, analytics, and financial planning tools',
      requirements: [
        'Dashboard with account balances, recent transactions, spending categorization pie chart, and net worth tracker',
        'Transaction management with search, filters (date, category, amount), export (CSV/PDF), and recurring transaction setup',
        'Budget planner with category-wise limits, progress bars, alerts when nearing limits, and month-over-month comparison',
        'Investment portfolio tracker with real-time prices, gain/loss calculations, allocation visualization, and market news',
        'Bill payment system with scheduled payments, payment history, and auto-pay setup',
        'Financial goals tracker (savings targets, debt payoff, emergency fund) with progress visualization',
        'Security features: 2FA, session management, transaction verification, and audit logs',
        'Mobile-responsive with biometric login support and push notifications',
      ],
    },
  },
  {
    pattern: /\b(social\s*media|social\s*network|community|forum|chat|messaging|connect|friend|follow|post|feed)\b/i,
    topic: 'social',
    expansion: {
      objective: 'Create an engaging social media/community platform with content sharing, real-time interactions, and meaningful connections',
      requirements: [
        'News feed with algorithmically sorted posts, infinite scroll, content type filters, and pull-to-refresh',
        'Rich post creation: text, images, videos, polls, stories, and link previews with hashtag and mention support',
        'User profiles with bio, avatar, cover photo, follower/following counts, post grid, and activity stats',
        'Real-time interactions: likes, comments (threaded), shares, saves/bookmarks, and emoji reactions',
        'Direct messaging with one-on-one and group chats, read receipts, typing indicators, and media sharing',
        'Discover/explore page with trending topics, suggested users, and content categories',
        'Notification system with real-time updates, grouping, and customizable preferences',
        'Content moderation tools, reporting system, and privacy controls (public/private/friends-only)',
      ],
    },
  },
  {
    pattern: /\b(real\s*estate|property|house|apartment|rent|buy|listing|realtor|home)\b/i,
    topic: 'real_estate',
    expansion: {
      objective: 'Build a comprehensive real estate platform with property listings, virtual tours, comparison tools, and agent connectivity',
      requirements: [
        'Property listings with high-res photo galleries, virtual 3D tours, floor plans, and video walkthroughs',
        'Advanced search with filters (location, price range, bedrooms, property type, amenities) and map-based browsing',
        'Property detail pages with descriptions, specs, neighborhood info, nearby schools/transit, price history, and mortgage calculator',
        'Comparison tool to evaluate multiple properties side-by-side on key metrics',
        'Agent/owner profiles with listings, credentials, response time, and contact scheduling',
        'Saved searches with email alerts for new matching listings',
        'User dashboard with saved properties, recent views, scheduled tours, and application status',
        'Mobile-responsive with location-based push notifications for nearby open houses',
      ],
    },
  },
];

function expandIdea(rawIdea, domain) {
  const words = rawIdea.trim().split(/\s+/);
  const isShort = words.length < 15;

  // Find matching topic
  const match = TOPIC_PATTERNS.find(t => t.pattern.test(rawIdea));

  if (!match) {
    // No specific topic detected — provide generic but useful expansion for short inputs
    if (isShort) {
      return {
        expandedObjective: `${capitaliseFirst(rawIdea.trim().replace(/\.+$/, ''))} — a complete, professional-grade solution with intuitive user experience, modern visual design, responsive layout, performance optimization, and production-ready architecture`,
        requirements: [
          'Clean, modern UI with intuitive navigation and consistent design language',
          'Responsive design that works flawlessly on desktop, tablet, and mobile devices',
          'User authentication and account management (sign up, login, profile, password reset)',
          'Core functionality pages with clear information hierarchy and calls-to-action',
          'Performance optimization: fast loading, lazy loading images, minified assets',
          'SEO best practices: meta tags, semantic HTML, structured data, and sitemap',
          'Accessibility compliance (WCAG 2.1 AA) with keyboard navigation and screen reader support',
          'Error handling, loading states, and user feedback (toasts, modals, form validation)',
        ],
      };
    }
    return { expandedObjective: null, requirements: [] };
  }

  return {
    expandedObjective: match.expansion.objective,
    requirements: match.expansion.requirements,
  };
}

// ── Analysis ──────────────────────────────────────────────────

export function analyzeIdea(rawIdea, domain = 'general', depth = 'intermediate') {
  const words = rawIdea.trim().split(/\s+/);
  const sentences = rawIdea.split(/[.!?]+/).filter(Boolean);

  // Extract keywords (simple heuristic — longest meaningful words)
  const stopWords = new Set([
    'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
    'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
    'should', 'may', 'might', 'shall', 'can', 'need', 'must', 'i', 'me',
    'my', 'we', 'our', 'you', 'your', 'he', 'she', 'it', 'they', 'them',
    'this', 'that', 'these', 'those', 'what', 'which', 'who', 'whom',
    'how', 'when', 'where', 'why', 'and', 'or', 'but', 'if', 'then',
    'so', 'for', 'of', 'in', 'on', 'at', 'to', 'with', 'from', 'by',
    'about', 'into', 'not', 'no', 'all', 'any', 'each', 'some', 'more',
    'very', 'just', 'also', 'than', 'too', 'as', 'up', 'out', 'like',
    'make', 'create', 'build', 'want', 'get', 'use',
  ]);

  const keywords = [...new Set(
    words
      .map(w => w.toLowerCase().replace(/[^a-z0-9-]/g, ''))
      .filter(w => w.length > 3 && !stopWords.has(w))
  )].slice(0, 12);

  // Derive base objective
  let objective = sentences.length > 0
    ? sentences[0].trim().replace(/^\s*i\s+want\s+to\s+/i, '').replace(/^\s*please\s+/i, '')
    : rawIdea.trim();

  // ── Topic-aware expansion for vague/short inputs ──
  const expansion = expandIdea(rawIdea, domain);
  if (expansion.expandedObjective) {
    objective = expansion.expandedObjective;
  }
  const expandedRequirements = expansion.requirements;

  const role = ROLE_MAP[domain] || ROLE_MAP.general;
  const depthInstruction = DEPTH_INSTRUCTIONS[depth] || DEPTH_INSTRUCTIONS.intermediate;
  const formatTemplate = FORMAT_TEMPLATES[domain] || FORMAT_TEMPLATES.general;

  // Infer context needs
  const contextItems = inferContext(rawIdea, domain);

  // Quality checks
  const qualityChecks = [
    'Ensure factual accuracy — cite sources or note when uncertain',
    'Remove filler and redundancy — every sentence must earn its place',
    'Validate logical consistency across all sections',
    'Check that the output is actionable, not merely descriptive',
  ];
  if (domain === 'technical') {
    qualityChecks.push('Verify code snippets compile/run correctly');
    qualityChecks.push('Address security and performance implications');
  }
  if (domain === 'creative') {
    qualityChecks.push('Ensure originality — avoid clichés');
    qualityChecks.push('Verify tone consistency throughout');
  }
  if (domain === 'business') {
    qualityChecks.push('Quantify claims with metrics where possible');
    qualityChecks.push('Consider stakeholder perspectives');
  }
  if (domain === 'ai') {
    qualityChecks.push('Test for prompt injection resilience');
    qualityChecks.push('Include edge-case handling instructions');
  }

  // Constraints
  const constraints = [
    'Think step-by-step before generating the final output',
    'Remove ambiguity — be specific and precise',
    'Make the output production-ready and immediately usable',
    'Avoid filler, fluff, and unnecessary qualifiers',
    depthInstruction,
  ];

  return {
    rawIdea,
    domain,
    depth,
    role,
    objective: capitaliseFirst(objective),
    keywords,
    contextItems,
    expandedRequirements,
    formatTemplate,
    constraints,
    qualityChecks,
    depthInstruction,
    wordCount: words.length,
    sentenceCount: sentences.length,
  };
}

function inferContext(idea, domain) {
  const ctx = [
    'Target audience and their expertise level',
    'Desired tone and communication style',
    'Any specific constraints or requirements',
  ];
  if (domain === 'technical') {
    ctx.push('Technology stack and version requirements');
    ctx.push('Existing codebase or infrastructure details');
    ctx.push('Performance and scalability requirements');
  } else if (domain === 'business') {
    ctx.push('Industry vertical and market segment');
    ctx.push('Budget and resource constraints');
    ctx.push('Key performance indicators (KPIs)');
  } else if (domain === 'creative') {
    ctx.push('Brand voice and style guidelines');
    ctx.push('Content distribution channels');
    ctx.push('Visual or multimedia requirements');
  } else if (domain === 'ai') {
    ctx.push('Model being targeted (GPT-4, Claude, Llama, etc.)');
    ctx.push('Token budget and latency requirements');
    ctx.push('Safety and alignment guardrails');
  }
  return ctx;
}

function capitaliseFirst(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ── Prompt Generators ─────────────────────────────────────────

export function generateRefinedPrompt(analysis) {
  const {
    role, objective, constraints, formatTemplate, qualityChecks, contextItems,
    expandedRequirements, rawIdea,
  } = analysis;

  const requirementsBlock = expandedRequirements && expandedRequirements.length > 0
    ? `\n## Detailed Requirements\nBased on the user's idea: "${rawIdea}"\n\n${expandedRequirements.map((r, i) => `${i + 1}. ${r}`).join('\n')}\n`
    : '';

  return `${role}

## Your Objective
${objective}
${requirementsBlock}
## Context You Should Consider
${contextItems.map(c => `- ${c}`).join('\n')}

## Rules & Constraints
${constraints.map((c, i) => `${i + 1}. ${c}`).join('\n')}

${formatTemplate}

## Quality Checklist
${qualityChecks.map(q => `- [ ] ${q}`).join('\n')}

Now, take a deep breath, think step-by-step, and deliver your best work.`;
}

export function generateEnhancedPrompt(analysis) {
  const {
    role, objective, domain, depth, constraints,
    formatTemplate, qualityChecks, contextItems, keywords,
    expandedRequirements, rawIdea,
  } = analysis;

  const fewShotBlock = domain === 'technical'
    ? `\n## Few-Shot Example (Approach Pattern)
<example>
User: "Build a rate limiter for a REST API"
Assistant:
1. **Clarify requirements** — fixed window vs sliding window vs token bucket
2. **Design** — choose algorithm, define data structures
3. **Implement** — provide annotated code in the target language
4. **Test** — unit tests + load test scenarios
5. **Deploy** — configuration and monitoring guidance
</example>\n`
    : domain === 'creative'
      ? `\n## Few-Shot Example (Creative Pattern)
<example>
User: "Write a tagline for an eco-friendly water bottle brand"
Assistant:
- Option A (emotional): "Every sip saves an ocean."
- Option B (functional): "Pure water. Zero waste. One bottle."
- Option C (aspirational): "Carry the change you want to see."
Each option targets a different audience motivation and can be A/B tested.
</example>\n`
      : domain === 'business'
        ? `\n## Few-Shot Example (Business Pattern)
<example>
User: "Develop a go-to-market strategy for a B2B SaaS product"
Assistant:
1. **Market Analysis** — TAM/SAM/SOM with sources
2. **ICP Definition** — detailed ideal customer profile
3. **Channel Strategy** — ranked by CAC and expected ROI
4. **Pricing Model** — value-based pricing with tier analysis
5. **90-Day Launch Plan** — milestones, owners, KPIs
</example>\n`
        : `\n## Few-Shot Example (Approach Pattern)
<example>
User: "Explain quantum computing to a business audience"
Assistant:
1. **Analogy** — classical bits vs qubits using a coin-flip metaphor
2. **Business Impact** — three industries that will be disrupted first
3. **Timeline** — realistic adoption curve (2024-2030)
4. **Action Items** — what leaders should do now to prepare
</example>\n`;

  const enhancedRequirementsBlock = expandedRequirements && expandedRequirements.length > 0
    ? `\n## Detailed Requirements\nThe user's original idea: "${rawIdea}"\nBelow are the specific requirements to address:\n\n${expandedRequirements.map((r, i) => `${i + 1}. ${r}`).join('\n')}\n`
    : '';

  return `# System Prompt — Enhanced Edition

${role}

You are operating at **${depth}** depth level in the **${domain}** domain.

## Primary Objective
${objective}
${enhancedRequirementsBlock}
## Key Topics & Keywords
${keywords.map(k => `\`${k}\``).join(' · ')}

## Required Context
${contextItems.map(c => `- ${c}`).join('\n')}

## Chain-of-Thought Instructions
Before producing your final answer, you MUST:
1. **Decompose** the objective into 3-5 sub-tasks
2. **Prioritise** them by dependency and impact
3. **Execute** each sub-task with explicit reasoning
4. **Synthesise** the results into a cohesive final output
5. **Self-Review** against the quality checklist below

## Rules & Constraints
${constraints.map((c, i) => `${i + 1}. ${c}`).join('\n')}

${fewShotBlock}
${formatTemplate}

## Quality Checklist (Self-Evaluate Before Responding)
${qualityChecks.map(q => `- [ ] ${q}`).join('\n')}

## Evaluation Criteria
| Criterion       | Weight |
|-----------------|--------|
| Accuracy        | 25%    |
| Completeness    | 20%    |
| Actionability   | 20%    |
| Clarity         | 20%    |
| Originality     | 15%    |

Score yourself internally on each criterion. Only deliver the response if your self-score exceeds 85/100.

---
Now, take a deep breath, think step-by-step, and deliver your absolute best work.`;
}

export function generateExplanation(analysis) {
  const { domain, depth } = analysis;
  return `### Why This Prompt Structure Works

**1. Expert Role Anchoring**
Assigning a specific expert persona primes the AI to draw on the most relevant knowledge patterns and adopt the appropriate communication style for *${domain}* tasks.

**2. Structured Decomposition**
Breaking the request into Objective → Context → Constraints → Format → Quality removes ambiguity. Each section narrows the possibility space, reducing hallucination and off-target output.

**3. Depth Calibration**
Explicitly setting the depth to *${depth}* ensures the vocabulary, detail level, and assumed prior knowledge match the intended audience — avoiding both over-simplification and unnecessary jargon.

**4. Chain-of-Thought (Enhanced Version)**
The enhanced prompt forces the AI to decompose, prioritise, and self-review before answering. Research shows this approach improves reasoning accuracy by 20-40% on complex tasks.

**5. Self-Evaluation Gate**
The built-in quality checklist and scoring criteria create a feedback loop. The AI internally audits its output before delivering, catching logical gaps and quality issues.

**6. Few-Shot Anchoring**
Including a domain-specific example establishes the expected pattern, structure, and level of detail — giving the AI a concrete template to follow.`;
}

export function generateSuggestions(analysis) {
  const { domain, depth, keywords, wordCount } = analysis;
  const suggestions = [];

  if (wordCount < 10) {
    suggestions.push({
      icon: '📝',
      title: 'Add More Detail',
      text: 'Your idea is quite brief. Adding 2-3 sentences of context about your goals, audience, and constraints will dramatically improve the generated prompt.',
    });
  }

  suggestions.push({
    icon: '🎯',
    title: 'Add Concrete Examples',
    text: 'Include 1-2 specific examples of the output you envision. This anchors the AI and reduces interpretation variance.',
  });

  suggestions.push({
    icon: '🚫',
    title: 'Define Anti-Patterns',
    text: 'Explicitly state what you do NOT want (e.g., "Do not include generic advice"). Negative constraints are powerful steering mechanisms.',
  });

  if (depth === 'advanced') {
    suggestions.push({
      icon: '🔄',
      title: 'Add Iteration Instructions',
      text: 'For complex tasks, instruct the AI to produce a draft, self-critique, then produce a refined version. This two-pass approach yields significantly better results.',
    });
  }

  suggestions.push({
    icon: '📊',
    title: 'Specify Success Metrics',
    text: 'Define how you will measure whether the output is "good enough". Concrete metrics (e.g., "must include 5 actionable steps") give the AI a clear target.',
  });

  if (domain === 'technical') {
    suggestions.push({
      icon: '🧪',
      title: 'Include Test Cases',
      text: 'Add example inputs and expected outputs. This lets you (and the AI) verify correctness immediately.',
    });
  }

  if (domain === 'creative') {
    suggestions.push({
      icon: '🎨',
      title: 'Reference Style Inspirations',
      text: 'Mention specific creators, brands, or works whose style you admire. Style references are far more effective than abstract descriptions.',
    });
  }

  suggestions.push({
    icon: '🔗',
    title: 'Chain Your Prompts',
    text: 'For large tasks, break them into a sequence of 2-3 prompts. Use the output of each as input for the next. This "pipeline" approach handles complexity better than a single mega-prompt.',
  });

  return suggestions;
}

// ── Presets ────────────────────────────────────────────────────

export const PRESETS = [
  // ── Technical ───────────────────────────
  {
    name: 'REST API Design',
    idea: 'Design a RESTful API for an e-commerce platform supporting product catalog, shopping cart, orders, payments, and user authentication with OAuth2.',
    domain: 'technical',
    depth: 'advanced',
    category: 'Architecture',
  },
  {
    name: 'Microservices Architecture',
    idea: 'Design a microservices architecture for a food delivery platform like Uber Eats, including service decomposition, inter-service communication, and data management patterns.',
    domain: 'technical',
    depth: 'advanced',
    category: 'Architecture',
  },
  {
    name: 'CI/CD Pipeline Setup',
    idea: 'Create a production-grade CI/CD pipeline using GitHub Actions for a Node.js monorepo with automated testing, Docker builds, staging deployment, and production rollouts.',
    domain: 'technical',
    depth: 'intermediate',
    category: 'DevOps',
  },
  {
    name: 'Code Review Bot',
    idea: 'Build an AI-powered code review bot that integrates with GitHub PRs, checks for security vulnerabilities, performance issues, and coding standards violations.',
    domain: 'technical',
    depth: 'advanced',
    category: 'Tooling',
  },
  {
    name: 'Technical Blog Post',
    idea: 'Write a technical blog post explaining how transformers work in large language models, aimed at software engineers who are new to machine learning.',
    domain: 'technical',
    depth: 'beginner',
    category: 'Content',
  },
  // ── Business ────────────────────────────
  {
    name: 'Market Entry Strategy',
    idea: 'Develop a market entry strategy for launching a premium organic skincare brand in Southeast Asia, focusing on Indonesia and Thailand.',
    domain: 'business',
    depth: 'intermediate',
    category: 'Strategy',
  },
  {
    name: 'Investor Pitch Deck',
    idea: 'Create a compelling 12-slide investor pitch deck for a Series A round for an AI-powered recruitment platform that reduces hiring bias.',
    domain: 'business',
    depth: 'advanced',
    category: 'Fundraising',
  },
  {
    name: 'Customer Retention Plan',
    idea: 'Design a data-driven customer retention strategy for a B2B SaaS company experiencing 8% monthly churn. Include segmentation, intervention points, and success metrics.',
    domain: 'business',
    depth: 'advanced',
    category: 'Growth',
  },
  {
    name: 'OKR Framework',
    idea: 'Build a quarterly OKR framework for a 50-person startup transitioning from seed to Series A, covering engineering, product, marketing, and sales teams.',
    domain: 'business',
    depth: 'intermediate',
    category: 'Operations',
  },
  // ── Creative ────────────────────────────
  {
    name: 'SaaS Landing Page Copy',
    idea: 'Write compelling landing page copy for a new project management SaaS tool that targets remote teams. The tool has real-time collaboration, AI task prioritisation, and integrates with Slack and GitHub.',
    domain: 'creative',
    depth: 'intermediate',
    category: 'Copywriting',
  },
  {
    name: 'YouTube Script',
    idea: 'Write a 10-minute YouTube video script about "5 AI Tools That Will Replace Your Entire Marketing Team" with a hook, story arc, and strong CTA.',
    domain: 'creative',
    depth: 'intermediate',
    category: 'Video',
  },
  {
    name: 'Social Media Campaign',
    idea: 'Design a 30-day social media launch campaign for a new fitness app targeting busy professionals aged 25-40 across Instagram, TikTok, and LinkedIn.',
    domain: 'creative',
    depth: 'beginner',
    category: 'Marketing',
  },
  {
    name: 'Product Naming',
    idea: 'Generate creative brand names and taglines for an AI-powered personal finance app that helps Gen Z users save money through micro-investments and spending insights.',
    domain: 'creative',
    depth: 'intermediate',
    category: 'Branding',
  },
  // ── AI / ML ─────────────────────────────
  {
    name: 'AI Chatbot System Prompt',
    idea: 'Create a system prompt for a customer-support chatbot for a fintech app. It should handle account inquiries, transaction disputes, and loan applications while maintaining compliance with financial regulations.',
    domain: 'ai',
    depth: 'advanced',
    category: 'Prompt Design',
  },
  {
    name: 'Fine-Tuning Guide',
    idea: 'Write a comprehensive guide on fine-tuning an open-source LLM (LLaMA 3) for domain-specific customer support, covering data preparation, training setup, evaluation, and deployment.',
    domain: 'ai',
    depth: 'advanced',
    category: 'ML Engineering',
  },
  {
    name: 'RAG Pipeline Design',
    idea: 'Design a Retrieval-Augmented Generation (RAG) pipeline for a legal document Q&A system using vector databases, chunking strategies, and re-ranking models.',
    domain: 'ai',
    depth: 'advanced',
    category: 'Architecture',
  },
  // ── General ─────────────────────────────
  {
    name: 'Research Paper Outline',
    idea: 'Create a detailed outline for a research paper on the impact of remote work on employee productivity and mental health, including methodology and data sources.',
    domain: 'general',
    depth: 'advanced',
    category: 'Academic',
  },
  {
    name: 'Learning Roadmap',
    idea: 'Design a 6-month self-study learning roadmap for becoming a full-stack web developer, starting from basic HTML/CSS to deploying production applications.',
    domain: 'general',
    depth: 'beginner',
    category: 'Education',
  },
];

