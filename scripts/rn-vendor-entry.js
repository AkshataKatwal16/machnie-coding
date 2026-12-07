// Entry for public/vendor/react-native.js (built by scripts/copy-vendor.mjs with esbuild).
// Exposes `window.RNVendor` = { ReactNative, AsyncStorage, ImagePicker, NetInfo, RTK, ReactRedux }.
// `react` / `react-dom` are NOT bundled: they map to the iframe's window.React / window.ReactDOM.
//
// react-native-web runs the code in the browser. A few native-only APIs are replaced here with
// browser versions so that the React Native track questions behave like they would on a phone.
import React from 'react';
import * as RNBase from 'react-native-web';
import * as RTK from '@reduxjs/toolkit';
import * as ReactRedux from 'react-redux';

const h = React.createElement;
const { View, Text, ActivityIndicator } = RNBase;
const hasWindow = typeof window !== 'undefined';

// ---------- Alert: react-native-web's Alert.alert does nothing. Use the browser dialogs. ----------
const Alert = {
  alert(title, message, buttons, _options) {
    const text = [title, message].filter(Boolean).join('\n\n');
    const btns = buttons && buttons.length ? buttons : [{ text: 'OK' }];
    if (!hasWindow) return;
    if (btns.length === 1) {
      window.alert(text);
      btns[0].onPress?.();
      return;
    }
    const cancel = btns.find((b) => b.style === 'cancel') ?? btns[0];
    const ok = [...btns].reverse().find((b) => b !== cancel) ?? btns[btns.length - 1];
    if (window.confirm(`${text}\n\nOK = "${ok.text ?? 'OK'}"   Cancel = "${cancel.text ?? 'Cancel'}"`)) ok.onPress?.();
    else cancel.onPress?.();
  },
  prompt(title, message, callbackOrButtons, _type, defaultValue = '') {
    if (!hasWindow) return;
    const value = window.prompt([title, message].filter(Boolean).join('\n\n'), defaultValue);
    if (typeof callbackOrButtons === 'function') {
      if (value !== null) callbackOrButtons(value);
      return;
    }
    const btns = callbackOrButtons ?? [];
    const cancel = btns.find((b) => b.style === 'cancel');
    const ok = btns.find((b) => b !== cancel);
    if (value === null) cancel?.onPress?.();
    else ok?.onPress?.(value);
  },
};

// ---------- RefreshControl: react-native-web renders a plain View (no pull gesture). ----------
// This version supports "pull to refresh" with a mouse/touch drag down, or scrolling up with the
// mouse wheel while the list is already at the top.
const THRESHOLD = 70;
function RefreshControl(props) {
  const {
    refreshing,
    onRefresh,
    enabled = true,
    style,
    children,
    tintColor,
    colors,
    title,
    titleColor,
    progressViewOffset = 0,
    progressBackgroundColor,
    size,
    ...rest
  } = props;
  const hostRef = React.useRef(null);
  const [pull, setPull] = React.useState(0);
  const latest = React.useRef(props);
  latest.current = props;

  React.useEffect(() => {
    const host = hostRef.current;
    if (!host || !host.addEventListener) return undefined;
    const scroller = () => {
      const kids = Array.from(host.children);
      return kids.find((k) => /(auto|scroll)/.test(getComputedStyle(k).overflowY)) ?? host.lastElementChild;
    };
    const atTop = () => (scroller()?.scrollTop ?? 0) <= 0;
    const fire = () => {
      const p = latest.current;
      if (p.enabled !== false && !p.refreshing) p.onRefresh?.();
    };
    let startY = null;
    let current = 0;
    let wheel = 0;
    let wheelTimer;
    const down = (e) => {
      if (e.button > 0 || !atTop()) return;
      startY = e.clientY;
      current = 0;
    };
    const move = (e) => {
      if (startY === null) return;
      const dy = e.clientY - startY;
      current = dy > 0 ? Math.min(dy * 0.5, THRESHOLD * 1.5) : 0;
      setPull(current);
    };
    const up = () => {
      if (startY === null) return;
      if (current >= THRESHOLD) fire();
      startY = null;
      current = 0;
      setPull(0);
    };
    const onWheel = (e) => {
      if (e.deltaY >= 0 || !atTop()) return;
      wheel += -e.deltaY;
      setPull(Math.min(wheel / 2, THRESHOLD * 1.5));
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => {
        if (wheel / 2 >= THRESHOLD) fire();
        wheel = 0;
        setPull(0);
      }, 180);
    };
    host.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    host.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      clearTimeout(wheelTimer);
      host.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      host.removeEventListener('wheel', onWheel);
    };
  }, []);

  const color = tintColor || (colors && colors[0]) || '#6366f1';
  const showing = refreshing || pull > 0;
  return h(
    View,
    { ...rest, ref: hostRef, style: [{ flex: 1, overflow: 'hidden' }, style] },
    showing &&
      h(
        View,
        {
          pointerEvents: 'none',
          style: {
            position: 'absolute',
            top: 8 + progressViewOffset + (refreshing ? 0 : Math.min(pull, THRESHOLD) - 30),
            left: 0,
            right: 0,
            alignItems: 'center',
            zIndex: 10,
          },
        },
        h(
          View,
          {
            style: {
              backgroundColor: progressBackgroundColor || '#fff',
              borderRadius: 18,
              paddingVertical: 6,
              paddingHorizontal: 10,
              flexDirection: 'row',
              alignItems: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,.18)',
            },
          },
          refreshing
            ? h(ActivityIndicator, { color, size: 'small' })
            : h(Text, { style: { color, fontSize: 16, transform: [{ rotate: `${(pull / THRESHOLD) * 180}deg` }] } }, '↓'),
          title ? h(Text, { style: { marginLeft: 6, color: titleColor || '#374151', fontSize: 12 } }, title) : null
        )
      ),
    children
  );
}

// FlatList / SectionList build their own (no-op) RefreshControl from `onRefresh` + `refreshing`.
// Inject the working one instead.
const withRefresh = (List, name) => {
  const Wrapped = React.forwardRef((props, ref) => {
    if (props.onRefresh && props.refreshControl == null) {
      const rc = h(RefreshControl, {
        refreshing: !!props.refreshing,
        onRefresh: props.onRefresh,
        progressViewOffset: props.progressViewOffset,
      });
      return h(List, { ...props, ref, refreshControl: rc });
    }
    return h(List, { ...props, ref });
  });
  Wrapped.displayName = name;
  return Wrapped;
};

export const ReactNative = {
  ...RNBase,
  Alert,
  RefreshControl,
  FlatList: withRefresh(RNBase.FlatList, 'FlatList'),
  SectionList: withRefresh(RNBase.SectionList, 'SectionList'),
};

// ---------- @react-native-async-storage/async-storage (backed by localStorage) ----------
const PREFIX = '@rn-practice:';
const memory = new Map();
const store = () => {
  try {
    if (hasWindow && window.localStorage) return window.localStorage;
  } catch {
    /* blocked → memory */
  }
  return {
    getItem: (k) => (memory.has(k) ? memory.get(k) : null),
    setItem: (k, v) => memory.set(k, String(v)),
    removeItem: (k) => memory.delete(k),
    key: (i) => [...memory.keys()][i] ?? null,
    get length() {
      return memory.size;
    },
  };
};
const tick = (fn) => new Promise((res, rej) => setTimeout(() => {
  try { res(fn()); } catch (e) { rej(e); }
}, 0));
const ownKeys = () => {
  const s = store();
  const keys = [];
  for (let i = 0; i < s.length; i++) {
    const k = s.key(i);
    if (k && k.startsWith(PREFIX)) keys.push(k.slice(PREFIX.length));
  }
  return keys;
};
const checkValue = (key, value) => {
  if (typeof value !== 'string') {
    console.warn(`[AsyncStorage] Value for key "${key}" is not a string (got ${typeof value}). Store JSON.stringify(value) instead.`);
  }
};
export const AsyncStorage = {
  getItem: (key) => tick(() => store().getItem(PREFIX + key)),
  setItem: (key, value) => tick(() => { checkValue(key, value); store().setItem(PREFIX + key, String(value)); }),
  removeItem: (key) => tick(() => store().removeItem(PREFIX + key)),
  mergeItem: (key, value) =>
    tick(() => {
      const prev = JSON.parse(store().getItem(PREFIX + key) || '{}');
      store().setItem(PREFIX + key, JSON.stringify({ ...prev, ...JSON.parse(value) }));
    }),
  clear: () => tick(() => ownKeys().forEach((k) => store().removeItem(PREFIX + k))),
  getAllKeys: () => tick(ownKeys),
  multiGet: (keys) => tick(() => keys.map((k) => [k, store().getItem(PREFIX + k)])),
  multiSet: (pairs) => tick(() => pairs.forEach(([k, v]) => { checkValue(k, v); store().setItem(PREFIX + k, String(v)); })),
  multiRemove: (keys) => tick(() => keys.forEach((k) => store().removeItem(PREFIX + k))),
};

// ---------- expo-image-picker (opens the browser's file chooser) ----------
const granted = async () => ({ status: 'granted', granted: true, canAskAgain: true, expires: 'never' });
const acceptFor = (mediaTypes) => {
  const list = (Array.isArray(mediaTypes) ? mediaTypes : [mediaTypes ?? 'Images']).map((m) => String(m).toLowerCase());
  const wantsAll = list.includes('all');
  const img = wantsAll || list.some((m) => m.startsWith('image'));
  const vid = wantsAll || list.some((m) => m.startsWith('video'));
  return [img && 'image/*', vid && 'video/*'].filter(Boolean).join(',') || 'image/*';
};
const toAsset = (file) =>
  new Promise((resolve) => {
    const uri = URL.createObjectURL(file);
    const base = { uri, fileName: file.name, fileSize: file.size, mimeType: file.type, width: 0, height: 0 };
    if (!file.type.startsWith('image/')) return resolve({ ...base, type: 'video' });
    const img = new window.Image();
    img.onload = () => resolve({ ...base, type: 'image', width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({ ...base, type: 'image' });
    img.src = uri;
  });
const pick = (options = {}, capture = false) =>
  new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = acceptFor(options.mediaTypes);
    input.multiple = !!options.allowsMultipleSelection;
    if (capture) input.setAttribute('capture', 'environment');
    input.style.display = 'none';
    document.body.appendChild(input);
    let done = false;
    const finish = (result) => {
      if (done) return;
      done = true;
      input.remove();
      resolve(result);
    };
    input.addEventListener('change', async () => {
      let files = Array.from(input.files || []);
      if (options.selectionLimit > 0) files = files.slice(0, options.selectionLimit);
      if (!files.length) return finish({ canceled: true, assets: null });
      finish({ canceled: false, assets: await Promise.all(files.map(toAsset)) });
    });
    input.addEventListener('cancel', () => finish({ canceled: true, assets: null }));
    input.click();
  });
export const ImagePicker = {
  MediaTypeOptions: { All: 'All', Images: 'Images', Videos: 'Videos' },
  requestMediaLibraryPermissionsAsync: granted,
  getMediaLibraryPermissionsAsync: granted,
  requestCameraPermissionsAsync: granted,
  getCameraPermissionsAsync: granted,
  launchImageLibraryAsync: (options) => pick(options),
  launchCameraAsync: (options) => pick(options, true),
};

// ---------- @react-native-community/netinfo (navigator.onLine + online/offline events) ----------
const netState = () => {
  const online = hasWindow ? navigator.onLine : true;
  return { isConnected: online, isInternetReachable: online, type: online ? 'wifi' : 'none', details: null };
};
const NetInfo = {
  fetch: async () => netState(),
  addEventListener(listener) {
    const emit = () => listener(netState());
    setTimeout(emit, 0);
    window.addEventListener('online', emit);
    window.addEventListener('offline', emit);
    return () => {
      window.removeEventListener('online', emit);
      window.removeEventListener('offline', emit);
    };
  },
};
function useNetInfo() {
  const [state, setState] = React.useState(netState);
  React.useEffect(() => NetInfo.addEventListener(setState), []);
  return state;
}
export const NetInfoModule = { ...NetInfo, default: NetInfo, useNetInfo };

export { RTK, ReactRedux };
