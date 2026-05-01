// utils/gyroidState.js
// Plain JS singleton — works everywhere, no timing issues, no dependencies.

let _currentPreset = 'home';
let _listener = null;

export const gyroidState = {
  setPreset(name) {
    _currentPreset = name;
    if (_listener) _listener(name);
  },
  getPreset() {
    return _currentPreset;
  },
  subscribe(fn) {
    _listener = fn;
    return () => { _listener = null; }; // returns unsubscribe
  },
};