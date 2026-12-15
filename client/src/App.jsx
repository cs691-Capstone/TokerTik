import { useEffect, useRef, useState } from "react";
import { api, getToken, getStoredUser, setSession, clearSession } from "./api.js";
import IconSprite from "./components/IconSprite.jsx";
import TopBar from "./components/TopBar.jsx";
import Intro from "./components/Intro.jsx";
import Feed from "./components/Feed.jsx";
import Sidebar from "./components/Sidebar.jsx";
import LeftNav from "./components/LeftNav.jsx";
import Footer from "./components/Footer.jsx";
import Modal from "./components/Modal.jsx";
import Toast from "./components/Toast.jsx";
import AuthModalContent from "./components/AuthModalContent.jsx";
import ShareModalContent from "./components/ShareModalContent.jsx";
import DetailModalContent from "./components/DetailModalContent.jsx";
import ReportModalContent from "./components/ReportModalContent.jsx";
import InfoModalContent from "./components/InfoModalContent.jsx";
import ForgotPasswordModalContent from "./components/ForgotPasswordModalContent.jsx";
import ResetPasswordModalContent from "./components/ResetPasswordModalContent.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";
import PrivacyPolicyPage from "./pages/legal/PrivacyPolicyPage.jsx";
import TermsOfServicePage from "./pages/legal/TermsOfServicePage.jsx";
import CookieNoticePage from "./pages/legal/CookieNoticePage.jsx";
import HelpCenterPage from "./pages/legal/HelpCenterPage.jsx";
import CommunitiesPage from "./pages/CommunitiesPage.jsx";
import SearchUsersPage from "./pages/SearchUsersPage.jsx";
import HashtagsPage from "./pages/HashtagsPage.jsx";
import MyAdsPage from "./pages/MyAdsPage.jsx";
import { communityBySlug } from "./communities.js";
import { shareLink } from "./share.js";
import { getDemoPosts } from "./demoPosts.js";
import "./review-pages.css";

const STATIC_VIEWS = ["admin", "settings", "privacy", "terms", "cookies", "help-center", "communities", "hashtags", "people", "my-ads"];
const INTERNAL_STAFF = ["product_management", "marketing_advertising", "trust_safety_moderation", "customer_support"];

function App() {
  const [user, setUser] = useState(getStoredUser);
  useEffect(() => {
    const syncSession = e => { if (e.key === 'tokertik_user' || e.key === 'tokertik_token') setUser(getStoredUser()); };
    window.addEventListener('storage', syncSession);
    return () => window.removeEventListener('storage', syncSession);
  }, []);
  const [sort, setSort] = useState(() => getStoredUser()?.defaultSort || "trending");
  const [activeCommunity, setActiveCommunity] = useState(() => location.hash.startsWith("#community/") ? decodeURIComponent(location.hash.slice(11)) : "");
  const [activeHashtag, setActiveHashtag] = useState(() => location.hash.startsWith("#hashtag/") ? decodeURIComponent(location.hash.slice(9)) : "");
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [posts, setPosts] = useState([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [usingExamples, setUsingExamples] = useState(false);
  const [modal, setModal] = useState(null);
  const [view, setView] = useState(() => location.hash.startsWith("#profile/") ? "profile" : STATIC_VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "feed");
  const [profileName, setProfileName] = useState(() => location.hash.startsWith("#profile/") ? decodeURIComponent(location.hash.slice(9)) : "");
  function navigate(next) {
    setView(next);
    const hash = next === "profile" ? `#profile/${encodeURIComponent(user.username)}` : next === "feed" ? "" : `#${next}`;
    if (next === "profile") setProfileName(user.username);
    history.pushState(null, "", `${location.pathname}${hash}`);
    window.scrollTo(0, 0);
  }
  function openProfile(username) {
    setProfileName(username);
    setView("profile");
    history.pushState(null, "", `${location.pathname}#profile/${encodeURIComponent(username)}`);
    window.scrollTo(0, 0);
  }
  function openCommunity(slug) {
    setActiveCommunity(slug);
    setActiveHashtag("");
    setView("feed");
    setQuery("");
    setDebouncedQuery("");
    history.pushState(null, "", `${location.pathname}#community/${encodeURIComponent(slug)}`);
    window.scrollTo(0, 0);
  }
  function openHashtag(tag) {
    setModal(null);
    setActiveHashtag(tag);
    setActiveCommunity("");
    setView("feed");
    setQuery("");
    setDebouncedQuery("");
    history.pushState(null, "", `${location.pathname}#hashtag/${encodeURIComponent(tag)}`);
    window.scrollTo(0, 0);
  }
  function openHomeFeed() {
    setActiveCommunity("");
    setActiveHashtag("");
    navigate("feed");
  }
  useEffect(() => {
    const sync = () => { const hash = location.hash; setView(hash.startsWith("#profile/") ? "profile" : STATIC_VIEWS.includes(hash.slice(1)) ? hash.slice(1) : "feed"); setActiveCommunity(hash.startsWith("#community/") ? decodeURIComponent(hash.slice(11)) : ""); setActiveHashtag(hash.startsWith("#hashtag/") ? decodeURIComponent(hash.slice(9)) : ""); if(hash.startsWith("#profile/")) setProfileName(decodeURIComponent(hash.slice(9))); };
    window.addEventListener("popstate", sync); window.addEventListener("hashchange", sync);
    return () => { window.removeEventListener("popstate", sync); window.removeEventListener("hashchange", sync); };
  }, []);
  const [ads, setAds] = useState([]);
  const [toastMessage, setToastMessage] = useState("");
  const requestId = useRef(0);
  const toastTimer = useRef(null);

  function showToast(message) {
    setToastMessage(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMessage(""), 3500);
  }

  function closeModal() {
    if (modal?.type === "detail" && location.hash.startsWith("#post-")) {
      history.replaceState(null, "", location.pathname);
    }
    setModal(null);
  }

  async function load(append = false, overrideSort) {
    const activeSort = overrideSort || sort;
    const offset = append ? posts.length : 0;
    const id = ++requestId.current;
    try {
      const communityParam = activeCommunity ? `&topic=${encodeURIComponent(activeCommunity)}` : "";
      const hashtagParam = activeHashtag ? `&hashtag=${encodeURIComponent(activeHashtag)}` : "";
      const prefParams = !activeCommunity && user
        ? `${user.preferredTopics?.length ? `&topics=${encodeURIComponent(user.preferredTopics.join(","))}` : ""}${user.hiddenTopics?.length ? `&hidden=${encodeURIComponent(user.hiddenTopics.join(","))}` : ""}`
        : "";
      const data = await api.get(`/posts?sort=${activeSort}&q=${encodeURIComponent(debouncedQuery)}&offset=${offset}${communityParam}${hashtagParam}${prefParams}`);
      if (id !== requestId.current) return;
      setPosts((prev) => (append ? [...prev, ...data.posts] : data.posts));
      setHasMore(data.hasMore);
      setTotal(data.total);
      setError("");
      setUsingExamples(false);
    } catch (err) {
      if (id === requestId.current) {
        if (append) {
          setError(err.message);
          showToast(`Couldn't load more posts: ${err.message}`);
        } else {
          const examples = getDemoPosts({ topic: activeCommunity, query: debouncedQuery, sort: activeSort });
          setPosts(examples);
          setTotal(examples.length);
          setHasMore(false);
          setError(err.message);
          setUsingExamples(true);
        }
      }
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }

  useEffect(() => {
    if (getToken()) {
      api
        .get("/auth/me")
        .then(({ user }) => setUser(user))
        .catch(() => {
          clearSession();
          setUser(null);
        });
    }
    if (/^#post-[a-f\d]{24}$/i.test(location.hash)) {
      setModal({ type: "detail", id: location.hash.slice(6) });
    }
    const resetMatch = location.hash.match(/^#reset-password\/(.+)$/);
    if (resetMatch) {
      setModal({ type: "reset-password", token: decodeURIComponent(resetMatch[1]) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 180);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    load(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort, debouncedQuery, activeCommunity, activeHashtag]);

  useEffect(() => {
    if (view !== "feed" || user?.isPremium) { setAds([]); return; }
    api
      .get("/ads")
      .then(setAds)
      .catch(() => setAds([]));
  }, [view, user?.isPremium]);

  const showAdmin = view === "admin" && (["admin", "moderator"].includes(user?.role) || ["trust_safety_moderation", "customer_support"].includes(user?.accountType));
  const sidebarAds = ads.filter((ad) => ad.placement === "sidebar");
  const feedAd = ads.find((ad) => ad.placement === "feed");

  function openAuth(mode) {
    setModal({ type: "auth", mode });
  }

  async function handleAuthSubmit(mode, formData) {
    const path = mode === "signup" ? "/auth/register" : "/auth/login";
    const data = await api.post(path, formData);
    setSession(data.token, data.user);
    setUser(data.user);
    closeModal();
    load(false);
    showToast(mode === "signup" ? "Welcome to tokertik. Your account is ready." : "You're logged in.");
  }

  function openForgotPassword() {
    setModal({ type: "forgot" });
  }

  async function handleForgotSubmit(email) {
    await api.post("/auth/forgot-password", { email });
  }

  async function handleResetSubmit(token, password) {
    await api.post("/auth/reset-password", { token, password });
    showToast("Password updated. Log in with your new password.");
  }

  function handleLogout() {
    clearSession();
    setUser(null);
    setView("feed");
    load(false);
    showToast("You're logged out.");
  }

  async function handleShareSubmit(formData) {
    await api.post("/posts", { ...formData, topic: activeCommunity || "general" });
    closeModal();
    setQuery("");
    setDebouncedQuery("");
    setSort("latest");
    await load(false, "latest");
    showToast("Your post is live.");
  }

  async function handleVote(postId, value) {
    if (postId.startsWith("demo-")) {
      showToast("Voting is unavailable on example posts.");
      return;
    }
    if (!user) return openAuth("login");
    try {
      const { post } = await api.post(`/posts/${postId}/vote`, { value });
      setPosts((prev) => prev.map((p) => (p._id === postId ? { ...p, ...post } : p)));
      showToast(post.myVote ? "Vote saved." : "Vote removed.");
    } catch (err) {
      showToast(err.message);
    }
  }

  function handleReport(postId) {
    if (postId.startsWith("demo-")) {
      showToast("Reporting is unavailable on example posts.");
      return;
    }
    if (!user) return openAuth("login");
    setModal({ type: "report", id: postId });
  }

  async function handleReportSubmit(reason) {
    await api.post("/reports", { targetType: "Post", targetId: modal.id, reason });
    closeModal();
    showToast("Report saved for review.");
  }

  async function handleShare(postId, title) {
    if (postId.startsWith("demo-")) {
      showToast("Sharing is unavailable on example posts.");
      return;
    }
    const link = `${location.origin}${location.pathname}#post-${postId}`;
    const result = await shareLink(link, title);
    if (result === "copied") showToast("Post link copied.");
    else if (result === "failed") showToast(`Copy this link: ${link}`);
    return { result, link };
  }

  function openBrowseCommunities() {
    setActiveCommunity("");
    setActiveHashtag("");
    navigate("communities");
  }

  function openBrowseHashtags() {
    setActiveCommunity("");
    setActiveHashtag("");
    navigate("hashtags");
  }

  async function handleJoinCommunity(slug, joined) {
    await api.put(`/profiles/me/communities/${slug}`, { joined });
    setUser((prev) => {
      const next = {
        ...prev,
        joinedCommunities: joined
          ? [...new Set([...(prev.joinedCommunities || []), slug])]
          : (prev.joinedCommunities || []).filter((s) => s !== slug),
      };
      setSession(getToken(), next);
      return next;
    });
  }

  async function handleSavePreferences(payload) {
    await api.put("/profiles/me/preferences", payload);
    setUser((prev) => {
      const next = { ...prev, ...payload };
      setSession(getToken(), next);
      return next;
    });
    load();
  }

  async function handleSaveNotifications(payload) {
    await api.put("/profiles/me/notifications", payload);
    setUser((prev) => {
      const next = { ...prev, ...payload };
      setSession(getToken(), next);
      return next;
    });
  }

  async function handleSaveSubscription(subscribed) {
    const data = await api.put("/profiles/me/subscription", { subscribed });
    setUser((prev) => {
      const next = { ...prev, isPremium: data.isPremium, premiumSince: data.premiumSince };
      setSession(getToken(), next);
      return next;
    });
  }

  return (
    <>
      <IconSprite />
      <TopBar
        user={user}
        view={view}
        onView={(next) => next === "feed" ? openHomeFeed() : navigate(next)}
        query={query}
        onQueryChange={(value) => { setQuery(value); if(view !== "feed" && view !== "admin") navigate("feed"); }}
        onShare={() => (user ? setModal({ type: "share" }) : openAuth("signup"))}
        onAuth={openAuth}
        onLogout={handleLogout}
        onInfo={(topic) => setModal({ type: "info", topic })}
        onOpenPost={(id) => setModal({ type: "detail", id })}
      />
      {view === "profile" ? (
        <ProfilePage key={`${profileName}-${user?.id || "guest"}`} username={profileName || user?.username} onSettings={() => navigate("settings")} onDetail={(id) => setModal({ type: "detail", id })} onToast={showToast} onHashtag={openHashtag} />
      ) : view === "settings" && user && !INTERNAL_STAFF.includes(user.accountType) ? (
        <SettingsPage user={user} onToast={showToast} onProfile={() => navigate("profile")} onView={navigate} onSavePreferences={handleSavePreferences} onSaveNotifications={handleSaveNotifications} onSaveSubscription={handleSaveSubscription} />
      ) : view === "my-ads" && user?.accountType === "advertiser" ? (
        <MyAdsPage onToast={showToast} />
      ) : view === "privacy" ? (
        <PrivacyPolicyPage />
      ) : view === "terms" ? (
        <TermsOfServicePage />
      ) : view === "cookies" ? (
        <CookieNoticePage />
      ) : view === "help-center" ? (
        <HelpCenterPage />
      ) : view === "communities" ? (
        <main className="browse-layout">
          <LeftNav view={view} activeCommunity={activeCommunity} onFeed={openHomeFeed} onBrowse={openBrowseCommunities} onCommunity={openCommunity} user={user} />
          <CommunitiesPage onSelect={openCommunity} user={user} onJoin={handleJoinCommunity} />
        </main>
      ) : view === "hashtags" ? (
        <HashtagsPage onSelect={openHashtag} />
      ) : view === "people" ? (
        <SearchUsersPage onSelect={openProfile} />
      ) : showAdmin ? (
        <AdminDashboard key={user.id} user={user} onToast={showToast} query={query} />
      ) : ["admin", "settings"].includes(view) ? (
        <main className="review-page"><section className="panel"><h1>{user ? "Access restricted" : "Please log in"}</h1><p>{user ? "This page requires a moderator or administrator account." : "Sign in to continue to this page."}</p>{!user && <button className="button green" onClick={() => openAuth("login")}>Log in</button>}</section></main>
      ) : (
        <>
      {activeHashtag ? (
        <section className="community-banner"><div><span className="community-banner-icon" aria-hidden="true">#</span><div><small>HASHTAG</small><h1>#{activeHashtag}</h1><p>Posts tagged with #{activeHashtag}</p></div></div><button className="button" onClick={openBrowseHashtags}>Browse all hashtags</button></section>
      ) : activeCommunity ? (
        <section className="community-banner"><div><span className="community-banner-icon" aria-hidden="true">{communityBySlug(activeCommunity)?.icon || "#"}</span><div><small>COMMUNITY</small><h1>{communityBySlug(activeCommunity)?.name || activeCommunity}</h1><p>{communityBySlug(activeCommunity)?.description || "Community discussions"}</p></div></div>{user && ["subscribed_user", "advertiser"].includes(user.accountType) && <button className="button" onClick={() => handleJoinCommunity(activeCommunity, !(user.joinedCommunities || []).includes(activeCommunity))}>{(user.joinedCommunities || []).includes(activeCommunity) ? "Leave" : "Join"}</button>}<button className="button" onClick={openBrowseCommunities}>Browse all</button></section>
      ) : <Intro user={user} onShare={() => setModal({ type: "share" })} onSignup={() => openAuth("signup")} />}
      <main className="layout">
        <LeftNav view={view} activeCommunity={activeCommunity} onFeed={openHomeFeed} onBrowse={openBrowseCommunities} onCommunity={openCommunity} user={user} />
        <Feed
          sort={sort}
          onChangeSort={setSort}
          query={debouncedQuery}
          total={total}
          posts={posts}
          feedAd={feedAd}
          hasMore={hasMore}
          loading={loading}
          error={error}
          usingExamples={usingExamples}
          onRetry={() => load(false)}
          onClearSearch={() => {
            setQuery("");
            setDebouncedQuery("");
          }}
          onShare={() => (user ? setModal({ type: "share" }) : openAuth("signup"))}
          onOpenDetail={(id) => id.startsWith("demo-") ? showToast("This is an example post for the prototype.") : setModal({ type: "detail", id })}
          onVote={handleVote}
          onReport={handleReport}
          onSharePost={handleShare}
          onHashtag={openHashtag}
          onLoadMore={() => load(true)}
        />
        <Sidebar ads={sidebarAds} onInfo={(topic) => setModal({ type: "info", topic })} />
      </main>
        </>
      )}
      <Footer onInfo={(topic) => setModal({ type: "info", topic })} onView={navigate} />

      <Modal open={modal !== null} onClose={closeModal}>
        {modal?.type === "auth" && (
          <AuthModalContent mode={modal.mode} onSubmit={handleAuthSubmit} onSwitch={openAuth} onForgot={openForgotPassword} />
        )}
        {modal?.type === "forgot" && <ForgotPasswordModalContent onSubmit={handleForgotSubmit} onBack={() => openAuth("login")} />}
        {modal?.type === "reset-password" && <ResetPasswordModalContent onSubmit={(password) => handleResetSubmit(modal.token, password)} />}
        {modal?.type === "share" && <ShareModalContent onSubmit={handleShareSubmit} />}
        {modal?.type === "detail" && (
          <DetailModalContent
            postId={modal.id}
            user={user}
            onRequireLogin={() => openAuth("login")}
            onCommentPosted={() => load(false)}
            onSharePost={handleShare}
            onHashtag={openHashtag}
          />
        )}
        {modal?.type === "report" && <ReportModalContent onSubmit={handleReportSubmit} />}
        {modal?.type === "info" && <InfoModalContent topic={modal.topic} />}
      </Modal>

      <Toast message={toastMessage} />
    </>
  );
}

export default App;
