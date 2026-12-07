'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Sidebar from './Sidebar.jsx';
import Home from './Home.jsx';
import QuestionView from './QuestionView.jsx';
import DsaSidebar from './dsa/DsaSidebar.jsx';
import DsaHome from './dsa/DsaHome.jsx';
import DsaQuestionView from './dsa/DsaQuestionView.jsx';
import { QuestionsContext } from './QuestionsContext.js';
import SyncStatus from './SyncStatus.jsx';
import { api, dsaApi, rnApi, exportProgress, IS_STATIC } from '@/lib/api';
import { RN_LEVELS, RN_PRIORITY } from '@/data/rn';
import { markLegacyMigrated, takeLegacyData } from '@/lib/storage';

// Tiny hash router:
//   #/        → React home      #/q/12   → React question 12
//   #/dsa     → DSA home        #/dsa/12 → DSA question 12
//   #/rn      → React Native home  #/rn/12 → React Native question 12
const parse = () => {
  const h = window.location.hash;
  const rn = h.match(/^#\/rn(?:\/(\d+))?/);
  if (rn) return { track: 'rn', id: rn[1] ? Number(rn[1]) : null };
  const dsa = h.match(/^#\/dsa(?:\/(\d+))?/);
  if (dsa) return { track: 'dsa', id: dsa[1] ? Number(dsa[1]) : null };
  const m = h.match(/^#\/q\/(\d+)/);
  return { track: 'react', id: m ? Number(m[1]) : null };
};

/** Solved status lives on the server (data/user-data.json); updates are optimistic. */
function useProgress(client, migrateLegacy = false) {
  const [solved, setSolved] = useState(null); // { [id]: isoDate } once loaded
  const [lastOpened, setLastOpened] = useState(null);
  const [error, setError] = useState(null);

  const apply = (data) => {
    setSolved(data.solved);
    setLastOpened(data.lastOpened);
  };

  useEffect(() => {
    (async () => {
      try {
        const legacy = migrateLegacy ? takeLegacyData() : null;
        if (legacy) {
          await api.importLocal(legacy);
          markLegacyMigrated();
        }
        apply(await client.progress());
      } catch (e) {
        setError(e.message);
        setSolved({});
      }
    })();
  }, [client, migrateLegacy]);

  const done = useMemo(() => new Set(Object.keys(solved ?? {}).map(Number)), [solved]);

  const toggle = useCallback(
    async (id, force) => {
      const next = typeof force === 'boolean' ? force : !done.has(id);
      if (next === done.has(id)) return;
      const before = solved;
      setSolved((s) => {
        const copy = { ...s };
        if (next) copy[id] = new Date().toISOString();
        else delete copy[id];
        return copy;
      });
      try {
        apply(await client.setSolved(id, next));
        setError(null);
      } catch (e) {
        setSolved(before); // roll back
        setError(`Could not save progress: ${e.message}`);
      }
    },
    [client, done, solved]
  );

  const reset = useCallback(
    async (ids) => {
      try {
        apply(await client.resetSolved(ids));
        setError(null);
      } catch (e) {
        setError(`Could not reset progress: ${e.message}`);
      }
    },
    [client]
  );

  return { loaded: solved !== null, solved: solved ?? {}, done, lastOpened, toggle, reset, error };
}

/** Saves the whole progress file (same format as data/user-data.json) as a download. */
async function downloadProgress() {
  try {
    const data = await exportProgress();
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `user-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (e) {
    window.alert(`Could not export progress: ${e.message}`);
  }
}

/** React / React Native / DSA switch shown at the top of every sidebar. */
function TrackSwitch({ track }) {
  const go = (t) => {
    window.location.hash = t === 'react' ? '/' : `/${t}`;
    window.scrollTo(0, 0);
  };
  return (
    <div className="seg track-switch" role="tablist" aria-label="Practice track">
      <button role="tab" aria-selected={track === 'react'} className={track === 'react' ? 'active' : ''} onClick={() => go('react')}>
        ⚛ React
      </button>
      <button role="tab" aria-selected={track === 'rn'} className={track === 'rn' ? 'active' : ''} onClick={() => go('rn')}>
        📱 Native
      </button>
      <button role="tab" aria-selected={track === 'dsa'} className={track === 'dsa' ? 'active' : ''} onClick={() => go('dsa')}>
        {'{ }'} DSA
      </button>
    </div>
  );
}

export default function Platform({ questions, dsaQuestions, rnQuestions }) {
  const [route, setRoute] = useState(undefined); // undefined until the hash is read on the client
  const [menuOpen, setMenuOpen] = useState(false);
  const progress = useProgress(api, true);
  const dsaProgress = useProgress(dsaApi);
  const rnProgress = useProgress(rnApi);

  useEffect(() => {
    const onHash = () => setRoute(parse());
    onHash();
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = (id) => {
    window.location.hash = id ? `/q/${id}` : '/';
    window.scrollTo(0, 0);
  };
  const navigateRn = (id) => {
    window.location.hash = id ? `/rn/${id}` : '/rn';
    window.scrollTo(0, 0);
  };
  const navigateDsa = (id) => {
    window.location.hash = id ? `/dsa/${id}` : '/dsa';
    window.scrollTo(0, 0);
  };

  if (route === undefined || !progress.loaded || !dsaProgress.loaded || !rnProgress.loaded) {
    return <div className="boot">Loading your progress…</div>;
  }

  const isDsa = route.track === 'dsa';
  const isRn = route.track === 'rn';
  const currentId = route.id;
  const closeMenu = () => setMenuOpen(false);
  const switcher = (
    <>
      <TrackSwitch track={route.track} />
      {IS_STATIC && <SyncStatus />}
      <button
        className="ghost small download-progress"
        onClick={downloadProgress}
        title={
          IS_STATIC
            ? 'Download your progress as user-data.json (an extra backup copy).'
            : 'Download data/user-data.json as a backup'
        }
      >
        ⬇ Download progress
      </button>
    </>
  );
  const error = isDsa ? dsaProgress.error : isRn ? rnProgress.error : progress.error;

  let content;
  let sidebar;
  if (isDsa) {
    const question = currentId ? dsaQuestions.find((q) => q.id === currentId) : null;
    const { done, toggle, reset, solved, lastOpened } = dsaProgress;
    sidebar = (
      <DsaSidebar questions={dsaQuestions} currentId={currentId} done={done} onNavigate={navigateDsa} open={menuOpen} onClose={closeMenu} header={switcher} />
    );
    content = question ? (
      <DsaQuestionView
        key={question.id}
        question={question}
        questions={dsaQuestions}
        done={done}
        solvedAt={solved[question.id]}
        toggle={toggle}
        onNavigate={navigateDsa}
      />
    ) : (
      <DsaHome questions={dsaQuestions} done={done} reset={reset} onNavigate={navigateDsa} lastOpened={lastOpened} />
    );
  } else if (isRn) {
    const question = currentId ? rnQuestions.find((q) => q.id === currentId) : null;
    const { done, toggle, reset, solved, lastOpened } = rnProgress;
    sidebar = (
      <Sidebar
        currentId={currentId}
        done={done}
        onNavigate={navigateRn}
        open={menuOpen}
        onClose={closeMenu}
        header={switcher}
        levels={RN_LEVELS}
        brand="React Native Coding"
        logo="📱"
      />
    );
    content = question ? (
      <QuestionView
        key={`rn-${question.id}`}
        question={question}
        done={done}
        solvedAt={solved[question.id]}
        toggle={toggle}
        onNavigate={navigateRn}
        client={rnApi}
        native
      />
    ) : (
      <Home
        done={done}
        toggle={toggle}
        reset={reset}
        onNavigate={navigateRn}
        lastOpened={lastOpened}
        levels={RN_LEVELS}
        priority={RN_PRIORITY}
        title="React Native Machine Coding Practice"
        intro="Write React Native code and run it live in a phone preview (react-native-web). Compare with a reference solution and track your progress."
        trackName="React Native"
        hrefPrefix="#/rn/"
      />
    );
  } else {
    const question = currentId ? questions.find((q) => q.id === currentId) : null;
    const { done, toggle, reset, solved, lastOpened } = progress;
    sidebar = <Sidebar currentId={currentId} done={done} onNavigate={navigate} open={menuOpen} onClose={closeMenu} header={switcher} />;
    content = question ? (
      <QuestionView key={question.id} question={question} done={done} solvedAt={solved[question.id]} toggle={toggle} onNavigate={navigate} />
    ) : (
      <Home done={done} toggle={toggle} reset={reset} onNavigate={navigate} lastOpened={lastOpened} />
    );
  }

  return (
    <QuestionsContext.Provider value={isRn ? rnQuestions : questions}>
      <div className="app">
        <button className="menu-btn" onClick={() => setMenuOpen((o) => !o)} aria-label="Toggle question list">
          ☰
        </button>
        {sidebar}
        {menuOpen && <div className="backdrop" onClick={closeMenu} />}
        <main className="main">
          {error && <div className="banner-error">⚠ {error}</div>}
          {content}
        </main>
      </div>
    </QuestionsContext.Provider>
  );
}
