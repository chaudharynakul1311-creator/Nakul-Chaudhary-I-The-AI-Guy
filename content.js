// EDIT THIS FILE to change courses, social links and resources.
// Paste a full link between the quotes. While a link is empty (""),
// the site shows "Link coming soon" instead of a broken button.

window.CONTENT = {
  courses: [
    {
      title: "AI agents for everyday work",
      text: "Hand repeat tasks to an AI agent, and learn how to check what it did.",
      url: "",
      shape: "robot",
    },
    {
      title: "Build better prompts",
      text: "Ask clearly, give the right context, and get answers you can use the first time.",
      url: "",
      shape: "chat",
    },
    {
      title: "Automate your content system",
      text: "Go from one idea to a script, a video and a post without starting over each time.",
      url: "",
      shape: "loop",
    },
  ],

  social: [
    { name: "Instagram", url: "" },
    { name: "YouTube", url: "" },
    { name: "Facebook", url: "" },
  ],

  resources: [
    {
      label: "I'm new to AI",
      shape: "sprout",
      items: [
        { title: "Elements of AI", by: "University of Helsinki", text: "A free course on what AI is and isn't. No maths or coding needed.", url: "https://www.elementsofai.com/" },
        { title: "OpenAI Academy", by: "OpenAI", text: "Lessons on using ChatGPT, starting from the basics.", url: "https://academy.openai.com/" },
        { title: "Neural networks, explained visually", by: "3Blue1Brown", text: "Animated videos that show how AI learns.", url: "https://www.3blue1brown.com/topics/neural-networks" },
      ],
    },
    {
      label: "I want it for work",
      shape: "briefcase",
      items: [
        { title: "Learn Prompting", by: "Learn Prompting", text: "A step-by-step guide to asking AI for what you need.", url: "https://learnprompting.org/" },
        { title: "Google AI Essentials", by: "Google", text: "A course on everyday work tasks. Check the price before you join.", url: "https://grow.google/ai-essentials/" },
        { title: "Anthropic courses", by: "Anthropic", text: "Courses on working with Claude, from the company that makes it.", url: "https://anthropic.skilljar.com/" },
      ],
    },
    {
      label: "I want to build",
      shape: "braces",
      items: [
        { title: "Machine Learning Crash Course", by: "Google", text: "The core ideas, with exercises you run in the browser.", url: "https://developers.google.com/machine-learning/crash-course" },
        { title: "Hugging Face Learn", by: "Hugging Face", text: "Hands-on courses on language models and agents.", url: "https://huggingface.co/learn" },
        { title: "Practical Deep Learning", by: "fast.ai", text: "A free course for people who already write some code.", url: "https://course.fast.ai/" },
        { title: "Prompt engineering guide", by: "Anthropic", text: "How to write dependable prompts for your own app.", url: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview" },
      ],
    },
  ],
};
