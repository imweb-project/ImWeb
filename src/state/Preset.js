/**
 * ImWeb State Management
 * Presets and Display States, stored in IndexedDB.
 */

// DemoPresets removed — first-launch seeding now uses MasterProject.imweb

import {
  CAPTURE_INDIRECT_BASE,
  migrateCaptureBase,
  migrateStatesCaptureBase,
  migrateSdfParams,
  migrateStatesSdfParams,
  migrateScene3dParams,
  migrateStatesScene3dParams,
  PARAM_SCHEMA,
  migrateBlendPercent,
  migrateStatesBlendPercent,
  migrateHypercubeTexSrc,
  migrateStatesHypercubeTexSrc,
  migrateNoiseParams,
  migrateStatesNoiseParams,
} from '../controls/ParameterSystem.js';
import { creatureSelfDriven } from '../scene3d/CreatureParams.js';
import { isPagedBinding } from '../controls/controlInput.js';

/** Which physical control a binding listens to — the page, feel and value aside. */
const controlKey = (c) => JSON.stringify([c.type, c.channel ?? null, c.cc ?? null,
  c.note ?? null, c.program ?? null, c.address ?? null, c.ccs ?? null, c.notes ?? null]);

/** What describes how a bound control FEELS — it travels with the binding. */
const RIG_FEEL = ['table', 'ctrlMin', 'ctrlMax', 'invert', 'cycle', 'slew',
  'slewShape', 'slewStrength', 'slewDamp'];

export const MAX_STATES = 32;

// ── IndexedDB storage ─────────────────────────────────────────────────────────

const DB_NAME    = 'imweb';
const DB_VERSION = 3;   // 3 adds the 'stills' store (see StillsAutosave)

export function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = e => {
      const db = e.target.result;
      if (e.oldVersion < 2) {
        if (db.objectStoreNames.contains('presets')) db.deleteObjectStore('presets');
        if (!db.objectStoreNames.contains('banks'))  db.createObjectStore('banks', { keyPath: 'index' });
      }
      if (!db.objectStoreNames.contains('tables')) db.createObjectStore('tables', { keyPath: 'name' });
      if (!db.objectStoreNames.contains('assets')) db.createObjectStore('assets', { keyPath: 'hash' });
      // Additive, like the two above: an existing DB at version 2 gains this
      // store and keeps its banks, tables and assets untouched.
      if (!db.objectStoreNames.contains('stills')) db.createObjectStore('stills', { keyPath: 'id' });
    };
    req.onsuccess = e => resolve(e.target.result);
    req.onerror   = e => reject(e.target.error);
  });
}

async function dbPut(store, value) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    const req = tx.objectStore(store).put(value);
    req.onsuccess = () => resolve(req.result);
    req.onerror   = () => reject(req.error);
  });
}

async function dbGet(store, key) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly');
    const req = tx.objectStore(store).get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror   = () => reject(req.error);
  });
}

async function dbGetAll(store) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readonly');
    const req = tx.objectStore(store).getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror   = () => reject(req.error);
  });
}

async function dbDelete(store, key) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    const req = tx.objectStore(store).delete(key);
    req.onsuccess = () => resolve();
    req.onerror   = () => reject(req.error);
  });
}

// ── Preset ────────────────────────────────────────────────────────────────────

export class Preset {
  constructor(index = 0) {
    this.index        = index;
    this.name         = `Bank ${index + 1}`;
    this.controllers  = {};
    this.states       = [];
    this.activeState  = 0;
    this.created      = Date.now();
    this.modified     = Date.now();
    this.thumbnail    = null;
  }

  addState(values, index = null, fxOrder = null, controllers = {}, mediaRefs = {}, pins = null, extra = null) {
    const ds = {
      values:      { ...values },
      fxOrder:     fxOrder ? [...fxOrder] : null,
      controllers: { ...controllers },
      mediaRefs:   { movie: null, scene3d: null, text: null, buffer: null, ...mediaRefs },
      pins:        pins ? [...pins] : null,
      extra:       extra ? { ...extra } : null,
      name:        null,
      thumbnail:   null,
      created:     Date.now(),
    };
    if (index !== null && index >= 0 && index < MAX_STATES) {
      this.states[index] = ds; return index;
    }
    for (let i = 0; i < MAX_STATES; i++) {
      if (!this.states[i]) { this.states[i] = ds; return i; }
    }
    return null;
  }

  getState(index) { return this.states[index] ?? null; }

  removeState(index) { this.states[index] = null; }

  serialize() {
    return {
      index:       this.index,
      name:        this.name,
      controllers: this.controllers,
      states:      this.states,
      activeState: this.activeState,
      created:     this.created,
      modified:    this.modified,
      thumbnail:   this.thumbnail,
      // Which capture-index base these states' values are expressed in.
      sourceCount: CAPTURE_INDIRECT_BASE,
      // Which value-scale schema. Unlike sourceCount this cannot be inferred
      // from the data — see migrateBlendPercent.
      schema: PARAM_SCHEMA,
    };
  }

  exportBank(modelAsset = null) {
    const data = { __type: 'imbank', version: 1, name: this.name,
                   states: this.states, activeState: this.activeState,
                   sourceCount: CAPTURE_INDIRECT_BASE, schema: PARAM_SCHEMA,
                   exported: Date.now() };
    if (modelAsset) data.modelAsset = modelAsset;
    return data;
  }

  static importBank(data, targetIndex) {
    const p = new Preset(targetIndex);
    p.name        = data.name   || `Bank ${targetIndex + 1}`;
    p.states      = migrateStatesHypercubeTexSrc(
                      migrateStatesBlendPercent(
                        migrateStatesScene3dParams(
                          migrateStatesSdfParams(
                            migrateStatesCaptureBase(data.states || [], data.sourceCount))),
                        data.schema),
                      data.schema);
    migrateStatesNoiseParams(p.states);
    p.activeState = data.activeState ?? 0;
    return p;
  }

  /**
   * The single choke point for stored banks: IndexedDB (`Preset.load`/`loadAll`)
   * and the `presets` array of a .imweb both land here, so the capture-base
   * migration is applied once, in one place, for both.
   */
  static deserialize(data) {
    const p = new Preset(data.index);
    Object.assign(p, data);
    migrateStatesCaptureBase(p.states, data.sourceCount);
    migrateStatesSdfParams(p.states);
    migrateStatesScene3dParams(p.states);
    migrateStatesBlendPercent(p.states, data.schema);
    migrateStatesHypercubeTexSrc(p.states, data.schema);
    // The bank's own controller bag, separate from any state's.
    migrateSdfParams(null, p.controllers);
    migrateScene3dParams(null, p.controllers);
    migrateBlendPercent(null, p.controllers, data.schema);
    migrateHypercubeTexSrc(null, p.controllers, data.schema);
    migrateNoiseParams(null, p.controllers);
    migrateStatesNoiseParams(p.states);
    return p;
  }

  async save() {
    this.modified = Date.now();
    await dbPut('banks', this.serialize());
  }

  static async load(index) {
    const data = await dbGet('banks', index);
    return data ? Preset.deserialize(data) : null;
  }

  static async loadAll() {
    const all = await dbGetAll('banks');
    return all.map(d => Preset.deserialize(d));
  }

  static async delete(index) {
    await dbDelete('banks', index);
  }
}

// ── PresetManager ─────────────────────────────────────────────────────────────

export class PresetManager extends EventTarget {
  constructor(ps, controllers, pipeline = null) {
    super();
    this.ps          = ps;
    this.ctrl        = controllers;
    this.pipeline    = pipeline;
    this.presets     = [];
    this.currentIdx  = 0;
    this._fadePresets = true;
    this._fadeTimeoutId = null;
    this._mediaRefs  = { movie: null, scene3d: null, text: null, buffer: null };
    this._getExtra   = null; // () => extraData — callback to capture non-param state
    this._back       = null; // what was live before the last recall (recallBack)
    this._firstLaunch = false; // true when IndexedDB was empty on init()

    // Morph animation state
    this._morphFrom      = null;
    this._morphTo        = null;
    this._morphT         = 0;
    this._morphActive    = false;
    this._morphOnComplete = null;

    // Optional callbacks for pinned ghost nodes serialisation
    this._getPins    = null; // () => pins[]
    this._restorePins = null; // (pins[]) => void
  }

  /**
   * Swap the whole controller bag: clear what is live, restore what the bank or
   * state carries, and repaint the rows whose binding changed.
   *
   * **Both halves repaint, and neither does it here.** `clearAllAssignments()`
   * repaints what it blanks — it has to, because it writes `p.controller = null`
   * directly while a row's badge rides on the param's `onChange`, which fires
   * on a VALUE change. This function owns the other half: a binding RESTORED
   * from the bag needs its row painted back, and `assign()` does not do it
   * either. The owner met the missing half as a Flic that "say it is asigned,
   * but not responding" — states are self-contained by design and dropping the
   * binding was correct, showing it afterwards was not.
   *
   * Only restored ids are repainted, not every parameter: the repaint is a
   * `document.querySelector` per id, and a state recall is a live performance
   * act, not a settings dialog. Mapped rows are a handful; params are hundreds.
   *
   * Two call sites — a bank load and a state recall — had this as three loose
   * steps each, which is how one of them could have been fixed and not the other.
   */
  _applyControllerBag(bag, { keepBindings = false } = {}) {
    /**
     * `keepBindings` — the rig's hardware bindings (MIDI, OSC, gamepad) outlive
     * this swap; only the generators change. A state recall asks for it always,
     * a bank load when the bank carries no bindings of its own.
     *
     * It is honoured only when there IS a rig to keep. With nothing bound, the
     * bag is applied whole, exactly as before — which is what lets a state
     * saved before this rule existed, still carrying its own MIDI map, hand
     * that map over once instead of losing it.
     */
    const keep = keepBindings && !!this.ctrl.hasBindings?.();
    if (!keep) {
      this.ctrl.clearAllAssignments();
      if (bag && Object.keys(bag).length) {
        this.ps.deserializeControllers(bag);
        Object.entries(bag).forEach(([paramId, cfg]) => {
          if (cfg.controller) this.ctrl.assign(paramId, cfg.controller);
        });
        this.ctrl.rebuildXControllers();
        Object.keys(bag).forEach((id) => this.ctrl._repaintCtrlBadge?.(id));
      }
      return;
    }
    this.ctrl.clearAllAssignments({ keepBindings: true });
    for (const [id, d] of Object.entries(bag ?? {})) {
      const p = this.ps.get(id);
      if (!p || !d) continue;
      const generator = d.controller && !isPagedBinding(d.controller.type);
      const { midiPages, ...entry } = d;        // a state's pages never apply
      if (this.ctrl._holdsBinding(p)) {
        if (generator && !this.ctrl._isPaged(p)) {
          // A binding with no page copy (the page controls themselves) has
          // nowhere to come back from, so the desk wins outright.
        } else if (generator) {
          // The state's generator plays over the binding while the state is
          // live; the binding's own feel is set aside and returns with it.
          p._rigFeel ??= Object.fromEntries(RIG_FEEL.map((k) => [k, p[k]]));
          p.deserialize(entry);
          this.ctrl.assign(id, d.controller);
        } else if (d.xControllers) {
          p.deserialize({ xControllers: d.xControllers });
        }
      } else if (generator || !d.controller) {
        p.deserialize(entry);
        if (generator) this.ctrl.assign(id, d.controller);
      }
      else this._adoptOldBinding(p, d);
      this.ctrl._repaintCtrlBadge?.(id);
    }
    this.ctrl.rebuildXControllers();
  }

  /**
   * A binding saved INSIDE a state, from before bindings moved to the rig, on
   * a parameter the rig does not bind.
   *
   * Those states are the only place such a map was ever written — the owner's
   * master bank carried none while eight of its states carried 5 to 14 each,
   * and not the same ones. So the map is taken up rather than dropped, which
   * makes the rig the union of what the old states knew, gathered as they are
   * visited. Two things it must not do: move a parameter the rig already binds
   * (handled by the caller — the rig wins), or put a second parameter on a
   * control the rig is already using, which would be one knob moving two
   * things with nothing on screen to say why.
   */
  _adoptOldBinding(p, d) {
    const page = this.ctrl._mapPage ?? 0;
    const cfg  = d.midiPages?.some?.(Boolean) ? (d.midiPages[page] ?? null) : d.controller;
    if (cfg) {
      const key = controlKey(cfg);
      const taken = this.ps.getAll().some((q) =>
        q !== p && isPagedBinding(q.controller?.type) && controlKey(q.controller) === key);
      if (taken) return;
    }
    p.deserialize({ ...d, controller: cfg });
    if (cfg) this.ctrl.assign(p.id, cfg);
  }

  /**
   * After a recall, the faders are where the last state left them. Arm soft
   * takeover for each bound parameter the recall is about to move — only those,
   * because a fader already sitting on its value must not be made to hunt.
   */
  _armPickupFor(values) {
    if (!values || !this.ctrl.armPickup) return;
    const ids = [];
    for (const p of this.ps.getAll()) {
      if (!isPagedBinding(p.controller?.type) || !(p.id in values)) continue;
      if (!this._same(p, p.value, values[p.id])) ids.push(p.id);
    }
    this.ctrl.armPickup(ids);
  }

  /** True when a saved controller bag carries hardware bindings of its own. */
  _bagHasBindings(bag) {
    return Object.values(bag ?? {}).some((c) =>
      isPagedBinding(c?.controller?.type) || c?.midiPages?.some?.(Boolean));
  }

  setMediaRef(key, filename) { this._mediaRefs[key] = filename; }

  // Register extra-state callback (captures non-param state like text content)
  setExtraCallback(getter) { this._getExtra = getter; }

  // Register pin serialisation callbacks (called from main.js after particles init)
  setPinsCallbacks(getter, setter) {
    this._getPins    = getter;
    this._restorePins = setter;
  }

  async init() {
    const saved = await Preset.loadAll();
    this._firstLaunch = saved.length === 0;
    if (this._firstLaunch) {
      // First-ever launch — start with a blank Bank 0.
      // main.js will immediately load /Projects/MasterProject.imweb on top of this.
      this.presets[0] = new Preset(0);
      await this.presets[0].save();
    } else {
      saved.forEach(p => { this.presets[p.index] = p; });
    }
    // Ensure at least slot 0 exists (other banks are created on demand)
    if (!this.presets[0]) this.presets[0] = new Preset(0);
    await this.activatePreset(0, { fade: false });
  }

  get current() { return this.presets[this.currentIdx]; }

  /** True while a state-to-state morph (global.morphspeed) is lerping values. */
  get morphing() { return this._morphActive; }

  /**
   * True when what is on screen is not the current bank's active stored state —
   * a look the user has been building and not yet saved.
   *
   * Compared by VALUE, not by an "edited" flag: a flag has to be cleared on every
   * recall/save/import path, and one forgotten path makes it lie. Params driven
   * by a controller are skipped (an LFO changes them every frame); the
   * controller SET is compared instead. Global params are never in a state.
   */
  liveIsUnsaved() {
    const bank = this.current;
    if (!bank) return false;
    if (this._morphActive) return false; // heading to a stored state
    const ds = bank.activeState == null ? null : bank.getState(bank.activeState);
    const live = this.ps.captureState();
    if (!ds?.values) {
      // Nothing stored to compare with: unsaved only if the look is not the
      // bare defaults (an empty bank at startup is not "work").
      return this.ps.getAll().some(p => p.group !== 'global' &&
        !(this._locked(p.id)) && !p.controller && !creatureSelfDriven(this.ps, p.id) && !this._same(p, p.value, p.defaultValue));
    }
    const stored = ds.values;
    for (const p of this.ps.getAll()) {
      if (p.group === 'global' || p.controller || this._locked(p.id)) continue;
      // Moved by the instrument itself, as a controller would (CreatureParams.js).
      if (creatureSelfDriven(this.ps, p.id)) continue;
      if (!(p.id in stored)) continue; // param newer than the state
      if (!this._same(p, live[p.id], stored[p.id])) return true;
    }
    // Generators only, on both sides: a binding is the desk, not the look, and
    // an older state may still carry one that a recall no longer applies.
    const gens = (bag) => Object.entries(bag ?? {})
      .filter(([, c]) => c?.controller && !isPagedBinding(c.controller.type))
      .map(([id, c]) => `${id}:${c.controller.type}`).sort();
    const liveCtrl  = gens(this.ps.serializeStateControllers());
    const savedCtrl = gens(ds.controllers);
    return liveCtrl.join('|') !== savedCtrl.join('|');
  }

  _locked(id) {
    return id.startsWith('projmap.') && !!this.ps.get('projmap.lock')?.value;
  }

  _same(p, a, b) {
    if (typeof a === 'number' && typeof b === 'number') {
      const span = Math.abs((p.max ?? 1) - (p.min ?? 0)) || 1;
      return Math.abs(a - b) <= span * 1e-4;
    }
    return a === b;
  }

  /**
   * keepLive: a hand-driven bank switch. If the look on screen is unsaved,
   * carry it into the new bank instead of replacing it with that bank's stored
   * state — so an idea can be built first and then filed into the bank it
   * belongs to (＋ / ⇧S saves it there). Off for loads, imports, MIDI program
   * change and startup, which must land on the stored state.
   */
  async activatePreset(index, { fade = true, keepLive = false } = {}) {
    const p = this.presets[index];
    if (!p) return;

    if (keepLive && index !== this.currentIdx && this.liveIsUnsaved()) {
      // Controllers stay live too — they are part of the look being carried.
      this.currentIdx = index;
      p.activeState = null; // no stored tile is what is on screen
      const _statusBank = document.getElementById('status-bank');
      if (_statusBank) _statusBank.textContent = p.name;
      const _statusState = document.getElementById('status-state');
      if (_statusState) _statusState.textContent = 'Unsaved';
      const _bankSel = document.getElementById('bank-select');
      if (_bankSel) _bankSel.value = String(index);
      this.dispatchEvent(new CustomEvent('presetActivated', {
        detail: { index, preset: p, keptLive: true }
      }));
      this.dispatchEvent(new CustomEvent('toast', { detail: {
        msg: `Unsaved look kept — press ＋ (⇧S) to save it into "${p.name}"` } }));
      return;
    }

    this.currentIdx = index;

    // Cancel any running morph from the previous bank
    this._morphActive    = false;
    this._morphFrom      = null;
    this._morphTo        = null;
    this._morphOnComplete = null;

    // Clear all assignments so leftover controllers from the previous bank
    // don't leak into the new one, then restore this bank's own.
    // A bank that carries a desk map brings it; one that carries none leaves
    // the desk as it is wired rather than unplugging it.
    this._applyControllerBag(p.controllers,
      { keepBindings: !this._bagHasBindings(p.controllers) });

    // Get target state values
    const stateIdx = p.activeState ?? 0;
    const ds = p.getState(stateIdx);
    this._armPickupFor(ds?.values);

    if (ds?.values && fade && this.ps.get('global.morphspeed')?.value > 0) {
      // Start a morph animation instead of snapping
      this._morphFrom   = this.ps.captureState();
      this._morphTo     = this._stripLocked(ds.values);
      this._morphT      = 0;
      this._morphActive = true;
      this.ps.set('global.morph', 0);
    } else if (ds?.values) {
      this.ps.restoreState(this._stripLocked(ds.values));
      this.ctrl.retriggerLFOs();
      // Send MIDI feedback to motorized faders
      this.ps.getAll().forEach(p => this.ctrl.sendParamFeedback(p));
      this._onStateActivated?.(ds);
    }

    // Restore fx order if saved
    if (ds?.fxOrder && this.pipeline) {
      this.pipeline.setFxOrder(ds.fxOrder);
    }

    // Update UI
    const _statusBank = document.getElementById('status-bank');
    if (_statusBank) _statusBank.textContent = p.name;
    const _bankSel = document.getElementById('bank-select');
    if (_bankSel) _bankSel.value = String(index);

    this.dispatchEvent(new CustomEvent('presetActivated', {
      detail: { index, preset: p }
    }));
  }

  /**
   * Called from the render loop. Advances morph animation.
   * dt: delta time in seconds.
   */
  tickMorph(dt) {
    if (!this._morphActive) return;
    const speed = this.ps.get('global.morphspeed')?.value ?? 2;
    // If speed was set to 0 mid-morph, snap immediately to the end
    if (speed <= 0) { this._morphT = 1; }
    else { this._morphT = Math.min(1, this._morphT + dt / speed); }
    // Smooth step
    const t = this._morphT * this._morphT * (3 - 2 * this._morphT);
    this.ps.set('global.morph', Math.round(t * 100));

    // Lerp all continuous params between from and to
    const SKIP_TYPES = new Set(['toggle', 'trigger', 'select']);
    this.ps.getAll().forEach(p => {
      if (SKIP_TYPES.has(p.type)) return;
      if (p.group === 'global') return; // session-level params (BPM, morphspeed…) never morphed
      if (p.controller) return; // don't override active controllers
      const from = this._morphFrom?.[p.id] ?? p.value;
      const to   = this._morphTo?.[p.id]   ?? p.value;
      if (from === to) return;
      p.value = from + (to - from) * t;
    });

    if (this._morphT >= 1) {
      // Snap to final state and clean up
      if (this._morphTo) this.ps.restoreState(this._morphTo);
      // Sync Fixed controller configs to restored values
      this._syncFixedControllers();
      const onComplete = this._morphOnComplete;
      this._morphActive    = false;
      this._morphFrom      = null;
      this._morphTo        = null;
      this._morphOnComplete = null;
      if (onComplete) onComplete();
      else this.ctrl.retriggerLFOs();
    }
  }

  /** Sync Fixed controller normalized values to match actual param values. */
  _syncFixedControllers() {
    this.ps.getAll().forEach(param => {
      if (param.controller?.type === 'fixed' && param.max !== param.min) {
        const norm = (param._value - param.min) / (param.max - param.min);
        param.controller = { ...param.controller, value: norm };
      }
    });
  }

  /**
   * Copy a values bag, dropping projmap.* while the mapping lock is on.
   *
   * Display States and .imweb project files both go through ps.captureState()
   * and ps.restoreState(), so the group-'global' exclusion cannot separate
   * them — corners must survive a project load and must NOT be touched by a
   * state recall. The split is made HERE, in the Display-State path only:
   * ProjectFile calls ps.restoreState directly and never comes through this.
   *
   * All four state-application paths route through this — recallState and
   * activatePreset, each with a morph and a snap branch. A new one must too.
   *
   * Always returns a copy, because the morph paths relied on `{ ...ds.values }`
   * to avoid aliasing the stored state.
   */
  _stripLocked(values) {
    if (!values) return values;
    const locked = !!this.ps.get('projmap.lock')?.value;
    const out = {};
    for (const k in values) {
      if (locked && k.startsWith('projmap.')) continue;
      out[k] = values[k];
    }
    return out;
  }

  async saveCurrentState(stateIndex = null) {
    const p = this.current;
    if (!p) return;
    const values      = this.ps.captureState();
    const fxOrder     = this.pipeline ? [...this.pipeline.fxOrder] : null;
    const controllers = this.ps.serializeStateControllers();
    const mediaRefs   = { ...this._mediaRefs };
    const pins        = this._getPins ? this._getPins() : null;
    const extra       = this._getExtra ? this._getExtra() : null;
    const idx = p.addState(values, stateIndex, fxOrder, controllers, mediaRefs, pins, extra);
    // The desk map goes with the BANK, so a bank saved one state at a time
    // still carries it to another machine. Bindings only — the bank's other
    // entries are left as its last explicit save wrote them.
    const kept = Object.fromEntries(Object.entries(p.controllers ?? {})
      .filter(([, c]) => !this._bagHasBindings({ c })));
    p.controllers = { ...kept, ...this.ps.serializeBindings() };
    // A look carried in from another bank has no active tile; once saved, the
    // tile it went into IS what is on screen.
    if (p.activeState == null && idx !== null) p.activeState = idx;
    await p.save();
    this.dispatchEvent(new CustomEvent('stateSaved',
      { detail: { presetIndex: this.currentIdx, stateIndex: idx } }));
    return idx;
  }

  /**
   * Everything a stored state holds, taken from what is live right now — the
   * same fields saveCurrentState() writes, without storing them anywhere.
   */
  _captureLive() {
    return {
      values:      this.ps.captureState(),
      fxOrder:     this.pipeline ? [...this.pipeline.fxOrder] : null,
      controllers: this.ps.serializeStateControllers(),
      mediaRefs:   { ...this._mediaRefs },
      pins:        this._getPins ? this._getPins() : null,
      extra:       this._getExtra ? this._getExtra() : null,
      name:        null,
      thumbnail:   null,
      // Where it came from, so going back can light the right tile again.
      fromBank:    this.currentIdx,
      fromIndex:   this.current?.activeState ?? null,
    };
  }

  /** True when there is somewhere to go back to. */
  get canGoBack() { return !!this._back; }

  /**
   * Back to where I was: the look that was live just before the last recall —
   * unsaved tweaks, controllers and all — through the ordinary recall path, so
   * it morphs like any other. What you leave becomes the new "back", so a
   * second press returns: an A/B flip.
   *
   * The snapshot is taken at recall time and held in memory only. It is not a
   * state: it has no tile, is never saved, and is gone on reload.
   */
  async recallBack() {
    const back = this._back;
    if (!back || !this.current) return;
    this._back = this._captureLive();
    // The tile it came from is only meaningful in the bank it came from.
    const idx = back.fromBank === this.currentIdx ? back.fromIndex : null;
    await this.recallState(idx, back);
  }

  /**
   * Put a set of VALUES on screen as if it were a state — the AI State
   * Generator's way in. Everything else a state holds (controllers, fx order,
   * pins, media) is taken from what is live, so only the values move.
   *
   * It goes through recallState() rather than writing params itself, so a
   * generated look obeys exactly what a tile obeys: the morph, the locks
   * (_stripLocked), pickup arming, the events. A second way in is a second
   * thing for the next lock to be forgotten in.
   *
   * What it replaces becomes "back", as with any recall. `keepBack` leaves the
   * existing one alone — auditioning three variants must not make the first
   * variant the thing Back returns to. `snap` skips the morph. `name` is what
   * the status bar shows (a snapshot with no name reads as "Back" there).
   *
   * No tile is lit: a live look is not a stored one until it is saved.
   */
  async recallLive(values, { snap = false, keepBack = false, name = null, controllers = null } = {}) {
    if (!this.current || !values) return;
    const live = this._captureLive();
    if (!keepBack) this._back = live;
    // `controllers` — the generator bag to land with (a look's LFOs and
    // randoms), in the shape a stored state carries. Left out, what is running
    // keeps running. Either way it goes through _applyControllerBag in
    // recallState, the one place a state's generators are applied.
    await this.recallState(null, {
      ...live, values: { ...values }, controllers: controllers ?? live.controllers,
      snap, name: name || 'Live',
    });
  }

  /**
   * @param {number|null} stateIndex tile to recall and mark active
   * @param {object|null} snapshot   recallBack() only: recall THIS record
   *   instead of the stored tile (stateIndex may then be null — no tile lit)
   */
  async recallState(stateIndex, snapshot = null) {
    const p = this.current;
    if (!p) return;
    const ds = snapshot ?? p.getState(stateIndex);
    if (!ds) return;
    // An ordinary recall remembers what it replaces. Decided by the argument,
    // not a flag: recallBack() has already stored its own.
    if (!snapshot) this._back = this._captureLive();
    p.activeState = stateIndex;

    const speed    = this.ps.get('global.morphspeed')?.value ?? 0;
    // `snap` is set only by recallLive({ snap: true }) — a stored state never carries it.
    const useMorph = speed > 0 && ds.values && !ds.snap;

    // Remember previous active state index (for morph highlight event)
    const prevStateIdx = p.activeState;

    // Capture current values BEFORE clearing anything (morph 'from' state)
    const fromValues = useMorph ? this.ps.captureState() : null;

    // Cancel any running morph
    this._morphActive    = false;
    this._morphFrom      = null;
    this._morphTo        = null;
    this._morphOnComplete = null;

    // Clear the generators — a state owns its LFOs/randoms/exprs, and a
    // leftover one from the previous state would keep writing to params and
    // corrupt the restored values on the very next frame. Then restore this
    // state's own, so Fixed controllers are wired up (they write their value
    // once in ctrl.assign), and repaint what changed. Hardware bindings are
    // NOT the state's: the desk stays wired through every recall.
    this._applyControllerBag(ds.controllers, { keepBindings: true });
    this._armPickupFor(ds.values);

    // Restore fx chain order
    if (ds.fxOrder && this.pipeline) this.pipeline.setFxOrder(ds.fxOrder);

    // Pins snap immediately regardless of morph (can't lerp positions).
    // Only restore when the state actually contains pins — never wipe existing
    // pins just because a state was saved while none were present.
    if (Array.isArray(ds.pins) && ds.pins.length > 0 && this._restorePins) {
      this._restorePins(ds.pins);
    }

    if (useMorph) {
      // Restore from-values NOW so Fixed-controller assign() writes (above) don't
      // corrupt the morph start position. tickMorph skips Fixed-assigned params,
      // so they'll hold this from-value for the duration and snap at completion.
      this.ps.restoreState(fromValues);

      // Start morph — tickMorph lerps values; restoreState + cleanup happen on completion
      this._morphFrom   = fromValues;
      this._morphTo     = this._stripLocked(ds.values);
      this._morphT      = 0;
      this._morphActive = true;
      this.ps.set('global.morph', 0);
      this.dispatchEvent(new CustomEvent('morphStarted',
        { detail: { fromIndex: prevStateIdx, toIndex: stateIndex } }));
      this._morphOnComplete = () => {
        this._syncFixedControllers();
        this.ctrl.retriggerLFOs();
        if (ds.mediaRefs) this._checkMediaRefs(ds.mediaRefs);
        this.ps.getAll().forEach(param => this.ctrl.sendParamFeedback(param));
        this.dispatchEvent(new CustomEvent('morphEnded',
          { detail: { stateIndex } }));
      };
    } else {
      // Snap immediately — restore values AFTER controller setup so this always wins.
      this.ps.restoreState(this._stripLocked(ds.values));

      // Sync Fixed controller configs to the just-restored values so future
      // saves and re-assigns use the correct normalized value.
      this._syncFixedControllers();

      // Retrigger LFOs after values are set (LFOs will animate from here)
      this.ctrl.retriggerLFOs();

      // Check media refs — warn if mismatch
      if (ds.mediaRefs) this._checkMediaRefs(ds.mediaRefs);

      // Send MIDI feedback to motorized faders
      this.ps.getAll().forEach(param => this.ctrl.sendParamFeedback(param));
    }

    const _statusState = document.getElementById('status-state');
    if (_statusState) _statusState.textContent =
      ds.name || (stateIndex == null ? 'Back' : `State ${stateIndex}`);
    this.dispatchEvent(new CustomEvent('stateRecalled',
      { detail: { presetIndex: this.currentIdx, stateIndex, state: ds } }));
  }

  _checkMediaRefs(saved) {
    const current = this._mediaRefs;
    const mismatches = [];
    if (saved.movie   && saved.movie   !== current.movie)   mismatches.push(`Movie: "${saved.movie}"`);
    // A model that restores itself (bundled URL, or kept in the ModelStore)
    // is not a mismatch to warn about — main.js supplies the test.
    if (saved.scene3d && saved.scene3d !== current.scene3d && !this._modelRestorable?.(saved.scene3d))
      mismatches.push(`3D model: "${saved.scene3d}"`);
    if (mismatches.length) {
      this.dispatchEvent(new CustomEvent('toast',
        { detail: { msg: `⚠ State was saved with: ${mismatches.join(', ')} — please load manually` } }));
    }
  }

  exportState(stateIndex) {
    const state = this.current?.getState(stateIndex);
    if (!state) return null;
    return { __type: 'imstate', version: 1, ...state,
             sourceCount: CAPTURE_INDIRECT_BASE, schema: PARAM_SCHEMA,
             exported: Date.now() };
  }

  importState(data, targetSlot = null) {
    migrateCaptureBase(data.values, data.sourceCount);
    migrateSdfParams(data.values, data.controllers);
    migrateScene3dParams(data.values, data.controllers);
    migrateBlendPercent(data.values, data.controllers, data.schema);
    migrateHypercubeTexSrc(data.values, data.controllers, data.schema);
    migrateNoiseParams(data.values, data.controllers);
    if ('output.transfer' in data.values) {
      data.values['feedback.mode'] = data.values['output.transfer'];
      delete data.values['output.transfer'];
    }
    const { values, fxOrder, controllers, mediaRefs, pins, name, thumbnail, extra } = data;
    const idx = this.current?.addState(values, targetSlot, fxOrder, controllers, mediaRefs, pins ?? null, extra ?? null);
    if (idx !== null && name)      this.current.states[idx].name = name;
    if (idx !== null && thumbnail) this.current.states[idx].thumbnail = thumbnail;
    return idx;
  }

  async nextPreset() {
    const next = (this.currentIdx + 1) % this.presets.length;
    await this.activatePreset(next, { keepLive: true });
  }

  async prevPreset() {
    const prev = (this.currentIdx - 1 + this.presets.length) % this.presets.length;
    await this.activatePreset(prev, { keepLive: true });
  }

  async saveCurrentPreset(thumbnail = null) {
    const p = this.current;
    if (!p) return;
    p.controllers = this.ps.serializeControllers();
    if (thumbnail) p.thumbnail = thumbnail;
    await p.save();
  }

  async saveCurrentBank() {
    const p = this.current;
    if (!p) return;
    p.controllers = this.ps.serializeControllers();
    await p.save();
  }

  async renameBank(index, name) {
    const p = this.presets[index];
    if (!p) return;
    p.name = name;
    await p.save();
    // activatePreset is the only other writer of this label, so renaming the
    // CURRENT bank left the status bar on the old name until the next switch.
    if (index === this.currentIdx) {
      const _statusBank = document.getElementById('status-bank');
      if (_statusBank) _statusBank.textContent = name;
    }
    this.dispatchEvent(new CustomEvent('bankRenamed', { detail: { index, name } }));
  }

  async saveAsBank(newName) {
    const src = this.current;
    if (!src) return;
    const idx = this.presets.length;
    const copy = new Preset(idx);
    copy.name = newName || src.name + ' copy';
    copy.controllers = JSON.parse(JSON.stringify(src.controllers));
    copy.states = src.states.map(s => s ? JSON.parse(JSON.stringify(s)) : null);
    copy.activeState = src.activeState;
    this.presets[idx] = copy;
    await copy.save();
    await this.activatePreset(idx);
    return copy;
  }

  getAll() { return this.presets; }

  async createBank() {
    const idx = this.presets.length;
    const bank = new Preset(idx);
    this.presets[idx] = bank;
    await bank.save();
    await this.activatePreset(idx, { keepLive: true });
    return idx;
  }

  get currentIndex() { return this.currentIdx; }

  /** Return all preset data for project file export. */
  async exportAll() {
    const all = await Preset.loadAll();
    return all.map(p => p.serialize());
  }

  /**
   * Merge imported project banks into the existing set.
   *
   * Additive by default: never deletes a local bank, and never overwrites one.
   * Banks are keyed by index and dbPut() overwrites by key, so an incoming bank
   * whose index is already taken is REINDEXED to a free slot — dropping the
   * delete without this would just trade silent deletion for silent overwrite.
   *
   * { replace: true } is the explicit factory reset and wipes every existing
   * bank; the caller must confirm with the user first.
   *
   * @returns {Map<number,number>} imported index → final index, for callers
   *          that stored an index (activePreset) and must remap it.
   */
  /**
   * What a bank IS, for spotting copies: name, states and controller bag —
   * not its index, timestamps, cover thumbnail, export stamps or which tile is
   * lit (activeState is null after a carried-in look), which differ between
   * two copies of the same bank. Keys are sorted so two banks that
   * went through different JSON round trips still compare equal.
   */
  static fingerprint(bank) {
    const { name, controllers, states } = bank.serialize();
    const stable = (v) => {
      if (Array.isArray(v)) return v.map(stable);
      if (v && typeof v === 'object') {
        const o = {};
        for (const k of Object.keys(v).sort()) o[k] = stable(v[k]);
        return o;
      }
      return v;
    };
    return JSON.stringify(stable({ name, controllers, states }));
  }

  async importAll(presetDataArray, { replace = false } = {}) {
    const existing = await Preset.loadAll();
    const indexMap = new Map();
    // A bank identical to one already here is NOT added again. Opening a
    // project you saved from this same browser used to append every bank under
    // a new index — and the next save carried the copies, so each round trip
    // multiplied them (owner: "the banks with the project file are multiple the
    // same"). Repeats inside the incoming file collapse the same way. A bank
    // with the same NAME but different content is still added: that is a
    // different version, and silently dropping either one would lose work.
    const known = new Map(); // fingerprint → index
    if (!replace) {
      for (const p of [...existing, ...this.presets.filter(Boolean)]) {
        const fp = PresetManager.fingerprint(p);
        if (!known.has(fp)) known.set(fp, p.index);
      }
    }

    if (replace) {
      await Promise.all(existing.map(p => Preset.delete(p.index)));
      this.presets = [];
    }

    // Every index already spoken for. Seeded from BOTH the store and memory: a
    // bank can exist in IndexedDB without being in this.presets (an import that
    // runs before init(), or a second tab), and dbPut would clobber it.
    const taken = new Set([
      ...(replace ? [] : existing.map(p => p.index)),
      ...this.presets.filter(Boolean).map(p => p.index),
    ]);
    const lowestFree = () => { let i = 0; while (taken.has(i)) i++; return i; };

    for (const data of presetDataArray) {
      const p = Preset.deserialize(data);
      const orig = p.index;
      const fp = PresetManager.fingerprint(p);
      if (known.has(fp)) { indexMap.set(orig, known.get(fp)); continue; }
      if (taken.has(orig)) p.index = lowestFree();
      known.set(fp, p.index);
      taken.add(p.index);
      indexMap.set(orig, p.index);
      this.presets[p.index] = p;
      await p.save();
    }
    // Ensure at least slot 0 exists
    if (!this.presets[0]) {
      this.presets[0] = new Preset(0);
      await this.presets[0].save();
    }

    this.dispatchEvent(new CustomEvent('presetActivated', { detail: { index: 0 } }));
    return indexMap;
  }

  async loadPreset(index) {
    await this.activatePreset(index, { fade: false });
  }

  /**
   * Delete several banks at once. Refuses to delete every bank (there must be
   * one to stand on). If the current bank goes, the first remaining one is
   * loaded. @returns {number} how many were deleted
   */
  async deleteBanks(indices) {
    const doomed = new Set(indices.filter((i) => this.presets[i]));
    const remaining = this.presets.filter((p, i) => p && !doomed.has(i));
    if (!doomed.size || !remaining.length) return 0;
    for (const i of doomed) {
      await Preset.delete(i);
      this.presets[i] = null;
    }
    if (doomed.has(this.currentIdx)) {
      await this.activatePreset(this.presets.findIndex(Boolean));
    }
    this.dispatchEvent(new CustomEvent('banksChanged'));
    return doomed.size;
  }

  /**
   * Indices of banks that are exact copies of an earlier bank (same
   * fingerprint). The first copy is kept — the current bank wins if it is one
   * of a group, so cleaning up never yanks the bank being played.
   */
  duplicateBanks() {
    const groups = new Map();
    this.presets.forEach((p, i) => {
      if (!p) return;
      const fp = PresetManager.fingerprint(p);
      if (!groups.has(fp)) groups.set(fp, []);
      groups.get(fp).push(i);
    });
    const extra = [];
    for (const idxs of groups.values()) {
      if (idxs.length < 2) continue;
      const keep = idxs.includes(this.currentIdx) ? this.currentIdx : idxs[0];
      extra.push(...idxs.filter((i) => i !== keep));
    }
    return extra;
  }
}
