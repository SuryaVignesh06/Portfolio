const portfolioRoot = new URL("../", document.currentScript.src);

window.portfolioData = {
  "projects": [
    {
      "slug": "sakhi",
      "title": "SAKHI",
      "description": "A personal AI workspace combining intelligent web research, productivity, and cross-device computer control. Researches questions by extracting evidence into structured data, with a secure mobile app connecting to desktop files, terminal, applications, screen, and system controls remotely.",
      "category": "ai",
      "mascot": true,
      "links": [["https://github.com/SuryaVignesh06/Sakhi", "GitHub"]]
    },
    {
      "slug": "wavys",
      "title": "WAVY’S",
      "description": "A phone-native AI capability composition platform that turns natural-language ideas into reusable phone features. Powered by local Qwen3-0.6B via llama.cpp, it analyzes device sensors, system APIs, biometrics, and app controls, compiling them into custom workflows through native Android APIs.",
      "category": "ai",
      "image": new URL("images/cards/wavys.jpg", portfolioRoot).href,
      "links": [["https://github.com/SuryaVignesh06/Wavy-s", "GitHub"]]
    },
    {
      "slug": "nemo",
      "title": "NEMO",
      "description": "An adaptive visual learning platform transforming questions, notes, and diagrams into interactive step-by-step visual lessons. Leverages an agentic teaching pipeline (Understand → Solve → Verify → Teach → Visualize → Explain → Check → Adapt) with procedural Mermaid/Manim visualizations and feedback loops.",
      "category": "ai",
      "image": new URL("images/cards/nemo.jpg", portfolioRoot).href,
      "links": [["https://github.com/SuryaVignesh06/nemo", "GitHub"]]
    },
    {
      "slug": "bindass",
      "title": "BINDASS",
      "description": "A music streaming app UI built for maximum engagement and minimum friction. Scalable design system, mood-aware colour palettes, immersive album visuals, and micro-interactions that turn every tap into a moment of tactile delight.",
      "category": "uiux",
      "image": new URL("images/cards/bindass.jpg", portfolioRoot).href,
      "links": [["https://www.linkedin.com/posts/chikkala-venkata-surya-vignesh-82690631b_uiuxdesign-productdesign-musicapp-activity-7402325095362232320-05jF", "View on LinkedIn"]]
    },
    {
      "slug": "sanskriti",
      "title": "SANSKRITI",
      "description": "A cultural web platform celebrating India's artistic heritage through music, dance, and documentary storytelling. Clean grid layouts, scalable UI patterns, and accessibility-first code — bridging generations of culture with the digital age.",
      "category": "web",
      "image": new URL("images/cards/sanskriti.svg", portfolioRoot).href,
      "links": [["https://my-site-kd37rpqd-venkatasuryavignes.wix-vibe.com", "Live Site"]]
    },
    {
      "slug": "liftup",
      "title": "LIFTUP",
      "description": "A clean, high-energy fitness and wellness platform UI built for motivation and clarity. Bold typography, fluid transitions, and a mobile-first approach — delivering a premium workout-tracking experience as powerful as the workouts it supports.",
      "category": "web",
      "image": new URL("images/cards/liftup.svg", portfolioRoot).href,
      "links": [["https://github.com/SuryaVignesh06/Liftup", "GitHub"], ["https://suryavignesh06.github.io/Liftup/", "Live Site"]]
    },
    {
      "slug": "brandigo",
      "title": "BRANDIGO",
      "description": "A bold, conversion-optimised website UI for a modern branding agency. Striking visual hierarchy, intuitive information architecture, immersive typography, and a design language that commands attention from the very first scroll.",
      "category": "uiux",
      "image": new URL("images/cards/brandigo.jpg", portfolioRoot).href,
      "links": [["https://github.com/SuryaVignesh06/Brand-BrandiGO", "GitHub"]]
    },
    {
      "slug": "college-portal",
      "title": "COLLEGE PORTAL",
      "description": "A comprehensive academic portal delivering a seamless university experience. From course management to campus announcements, the College Portal unifies every touchpoint of student life under one clean interface — maximum performance, maximum accessibility.",
      "category": "web",
      "image": new URL("images/cards/college-portal.svg", portfolioRoot).href,
      "links": [["https://github.com/SuryaVignesh06/College", "GitHub"], ["https://suryavignesh06.github.io/College/", "Live Site"]]
    },
    {
      "slug": "foodui",
      "title": "FOODUI",
      "description": "A mouth-watering digital presence for modern restaurants. FOODUI blends rich visual storytelling, smooth scroll interactions, and an elegant menu layout — turning casual browsers into eager guests before they even walk through the door.",
      "category": "web",
      "image": new URL("images/cards/foodui.svg", portfolioRoot).href,
      "links": [["https://github.com/SuryaVignesh06/FOODUI", "GitHub"], ["https://suryavignesh06.github.io/FOODUI/", "Live Site"]]
    }
  ],
  "certificates": [
    {
      "title": "AI & UI/UX Internship",
      "platform": "Orionac Pvt. Ltd.",
      "type": "Internship Certificate",
      "date": "Feb – May 2026",
      "description": "Internship completion certificate awarded by Orionac Pvt. Ltd. for contributing as an AI Engineer & UI/UX Designer across AI-powered applications and responsive interfaces.",
      "image": new URL("images/certificates/orionac-internship.png", portfolioRoot).href,
      "url": new URL("Orinac internship experience.pdf", portfolioRoot).href
    },
    {
      "title": "Generative AI, LLM & RAG",
      "platform": "GeeksforGeeks · Nation SkillUp",
      "type": "Course Certificate",
      "date": "2026",
      "description": "Course completion certificate from GeeksforGeeks (Nation SkillUp) covering Generative AI architectures, Large Language Models, and Retrieval-Augmented Generation.",
      "image": new URL("images/certificates/generative-ai.png", portfolioRoot).href,
      "url": new URL("Genrative ai.pdf", portfolioRoot).href
    },
    {
      "title": "Python Skill Up",
      "platform": "GeeksforGeeks · Nation SkillUp",
      "type": "Course Certificate",
      "date": "2026",
      "description": "Course completion certificate issued by GeeksforGeeks (Nation SkillUp) recognizing proficiency in Python programming fundamentals and problem solving.",
      "image": new URL("images/certificates/python-nsdc.png", portfolioRoot).href,
      "url": "https://drive.google.com/file/d/1fBc0RB6-Xq0LlnetRON1ujiG3yC0a9Wu/view?usp=sharing"
    },
    {
      "title": "CSS (Basic)",
      "platform": "HackerRank",
      "type": "Skill Certification",
      "date": "Mar 15, 2026",
      "description": "Verified HackerRank Certificate of Accomplishment for passing the CSS (Basic) skill certification test in styling, layout, and responsive rules.",
      "image": new URL("images/certificates/css-certificate.png", portfolioRoot).href,
      "url": new URL("css certificate.pdf", portfolioRoot).href
    },
    {
      "title": "AI for Brainstorming and Planning",
      "platform": "Google · Coursera",
      "type": "Course Certificate",
      "date": "Mar 16, 2026",
      "description": "Course certificate authorized by Google and offered through Coursera on structured ideation, prompt workflows, and project planning with generative AI.",
      "image": new URL("images/certificates/ai-brainstorming.png", portfolioRoot).href,
      "url": new URL("Ai for brainstroming.pdf", portfolioRoot).href
    },
    {
      "title": "AI for Data Analysis",
      "platform": "Google · Coursera",
      "type": "Course Certificate",
      "date": "Mar 17, 2026",
      "description": "Course certificate authorized by Google and offered through Coursera focused on AI-assisted data cleaning, exploratory analysis, and visual insights.",
      "image": new URL("images/certificates/ai-data-analysis.png", portfolioRoot).href,
      "url": new URL("Ai for data analysis.pdf", portfolioRoot).href
    },
    {
      "title": "AI for Research and Insights",
      "platform": "Google · Coursera",
      "type": "Course Certificate",
      "date": "Mar 23, 2026",
      "description": "Course certificate authorized by Google and offered through Coursera on synthesizing sources, accelerating research, and extracting actionable insights using AI.",
      "image": new URL("images/certificates/ai-research-insights.png", portfolioRoot).href,
      "url": new URL("Ai for research and insight.pdf", portfolioRoot).href
    },
    {
      "title": "AI for Content Creation",
      "platform": "Google · Coursera",
      "type": "Course Certificate",
      "date": "Mar 23, 2026",
      "description": "Course certificate authorized by Google and offered through Coursera covering AI-assisted content ideation, drafting, and multimedia production.",
      "image": new URL("images/certificates/ai-content-creation.png", portfolioRoot).href,
      "url": new URL("AI for Content creation.pdf", portfolioRoot).href
    },
    {
      "title": "AI for Writing and Communicating",
      "platform": "Google · Coursera",
      "type": "Course Certificate",
      "date": "Mar 23, 2026",
      "description": "Course certificate authorized by Google and offered through Coursera on crafting clear, audience-tailored writing and professional communication with AI.",
      "image": new URL("images/certificates/ai-communication.png", portfolioRoot).href,
      "url": new URL("ai for communication.pdf", portfolioRoot).href
    },
    {"title": "Java Programming", "platform": "Upcoming", "type": "In Progress", "date": "Soon", "description": "Advanced Java programming certification currently in progress.", "url": "#"},
    {"title": "Full Stack Development", "platform": "Upcoming", "type": "In Progress", "date": "Soon", "description": "Comprehensive full-stack web engineering certification in progress.", "url": "#"},
    {"title": "Agentic AI", "platform": "Upcoming", "type": "In Progress", "date": "Soon", "description": "LLM task frameworks and multi-agent systems certification in progress.", "url": "#"}
  ]
};
