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
    {"title": "Python Programming", "description": "National Skill Development Corporation", "url": "https://drive.google.com/file/d/1fBc0RB6-Xq0LlnetRON1ujiG3yC0a9Wu/view?usp=sharing"},
    {"title": "AI & UI/UX Internship", "description": "Orionac Pvt Ltd • AI Engineer & UI/UX Designer", "url": new URL("Orinac internship experience.pdf", portfolioRoot).href},
    {"title": "CSS Web Development", "description": "Professional Certificate", "url": new URL("css certificate.pdf", portfolioRoot).href},
    {"title": "Generative AI", "description": "Prompt Engineering & LLMs", "url": new URL("Genrative ai.pdf", portfolioRoot).href},
    {"title": "AI for Brainstorming", "description": "Professional Certificate", "url": new URL("Ai for brainstroming.pdf", portfolioRoot).href},
    {"title": "AI for Data Analysis", "description": "Professional Certificate", "url": new URL("Ai for data analysis.pdf", portfolioRoot).href},
    {"title": "AI for Research & Insight", "description": "Professional Certificate", "url": new URL("Ai for research and insight.pdf", portfolioRoot).href},
    {"title": "AI for Content Creation", "description": "Professional Certificate", "url": new URL("AI for Content creation.pdf", portfolioRoot).href},
    {"title": "AI for Communication", "description": "Professional Certificate", "url": new URL("ai for communication.pdf", portfolioRoot).href},
    {"title": "Java Programming", "description": "Advanced Certification", "url": "#"},
    {"title": "Full Stack Development", "description": "Comprehensive Development", "url": "#"},
    {"title": "Agentic AI", "description": "LLM Task Frameworks", "url": "#"}
  ]
};
