const AUTHORS = ["maya", "devon", "samira", "leo", "nina", "marcus"];

const examples = {
  general: [
    ["What is one small change that improved your daily routine?", "A low-pressure discussion for sharing practical habits that actually stuck."],
    ["Community check-in: what are you working on this week?", "Share a goal, a project, or something you are looking forward to."],
  ],
  technology: [
    ["Passwordless sign-in is becoming much easier to use", "Passkeys are showing up across more devices. What has your experience been so far?"],
    ["Which developer tool saved you the most time this semester?", "Compare editors, testing tools, AI assistants, and collaboration platforms."],
  ],
  science: [
    ["A simple guide to reading a scientific study", "Start with the research question, sample size, methods, and limitations before the headline."],
    ["What recent space discovery surprised you most?", "A discussion about new missions, telescopes, and discoveries beyond Earth."],
  ],
  education: [
    ["Best study techniques for project-heavy courses", "Students share ways to balance group projects, exams, and weekly assignments."],
    ["Free learning resources worth bookmarking", "Post an open course, tutorial, library, or study tool that helped you learn."],
  ],
  world: [
    ["How to compare coverage of the same global story", "Look at sourcing, local context, publication dates, and what each report leaves out."],
    ["Weekly world news discussion", "Bring one important story and explain why people should pay attention to it."],
  ],
  business: [
    ["What makes a subscription feel worth paying for?", "Discuss pricing, trust, useful features, and when subscriptions become frustrating."],
    ["Small businesses are experimenting with shorter workweeks", "Could a four-day schedule improve productivity without hurting customer service?"],
  ],
  health: [
    ["Ways communities can improve access to preventive care", "Transportation, cost, language access, and appointment availability all matter."],
    ["How do you evaluate wellness claims online?", "Share reliable ways to check sources without spreading medical misinformation."],
  ],
  "arts-culture": [
    ["A movie that changed how you saw a familiar topic", "Tell the community what made its storytelling or point of view memorable."],
    ["What are you reading, watching, or listening to?", "A weekly thread for recommendations across books, film, music, and podcasts."],
  ],
  environment: [
    ["Local sustainability projects that are making a difference", "Highlight a cleanup, garden, transit idea, or conservation effort near you."],
    ["Which everyday climate actions have the biggest impact?", "Compare individual choices with changes that schools, cities, and companies can make."],
  ],
};

export const DEMO_POSTS = Object.entries(examples).flatMap(([topic, posts], communityIndex) =>
  posts.map(([title, body], postIndex) => ({
    _id: `demo-${topic}-${postIndex + 1}`,
    title,
    body,
    topic,
    domain: "Discussion",
    author: { username: AUTHORS[(communityIndex + postIndex) % AUTHORS.length] },
    createdAt: new Date(Date.now() - (communityIndex * 5 + postIndex + 1) * 36e5).toISOString(),
    commentCount: 3 + ((communityIndex * 2 + postIndex) % 14),
    voteScore: 18 + communityIndex * 7 + postIndex * 5,
    myVote: 0,
  }))
);

export function getDemoPosts({ topic = "", query = "", sort = "trending" } = {}) {
  const needle = query.trim().toLowerCase();
  const filtered = DEMO_POSTS.filter((post) =>
    (!topic || post.topic === topic) &&
    (!needle || `${post.title} ${post.body} ${post.topic}`.toLowerCase().includes(needle))
  );
  return [...filtered].sort((a, b) =>
    sort === "latest" ? new Date(b.createdAt) - new Date(a.createdAt) : b.voteScore - a.voteScore
  );
}
