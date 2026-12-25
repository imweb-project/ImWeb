/**
 * ImWeb Project File (.imweb)
 *
 * Exports and imports the complete application state as a JSON file.
 * Format version: 1
 *
 * Saved:
 *   - All preset data (parameter values + controller assignments)
 *   - All display states (128 snapshots per preset)
 *   - All user response curves (Tables)
 *   - Active preset index
 *   - Detached panel windows (which sections are floating, and where)
 *   - The audio tape's recording (16-bit, recorded spans only)
 *   - The custom creature (an imported .imcreature), if one is live
 *   - App metadata (version, date, name)
 *
 * NOT saved (session-only):
 *   - Video/camera streams
 *   - Movie clip files (blob URLs are not portable)
 *   - DrawLayer canvas content
 *   - 3D imported models
 */

import { CAPTURE_INDIRECT_BASE, migrateCaptureBase, migrateSdfParams,
         migrateScene3dParams, migrateNoiseParams,
         PARAM_SCHEMA, migrateBlendPercent,
         migrateHypercubeTexSrc } from '../controls/ParameterSystem.js';
import { loadModelFiles, MODEL_FILE } from '../state/ModelStore.js';
import { snapshotToJSON, snapshotFromJSON } from '../audio/tape-snapshot.js';
import { getCreatureCustom, setCreatureCustom } from '../scene3d/CreatureCustom.js';

const FORMAT_VERSION = 3;

export class ProjectFile {
  /**
   * @param {object} ps           ParameterSystem
   * @param {object} presetMgr    PresetManager
   * @param {object} tableManager TableManager (optional)
   * @param {object} extras       Extra save/restore hooks: { warpEditor, drawLayer, strokeLooper, stillsBuffer, scene3d }
   */
  constructor(ps, presetMgr, tableManager, extras = {}) {
    this.ps      = ps;
    this.presets = presetMgr;
    this.tables  = tableManager;
    this.extras  = extras; // { warpEditor, drawLayer, stillsBuffer, scene3d, seqBuffers }
  }

  // ── Export ────────────────────────────────────────────────────────────────

  async export(name = 'project') {
    const data = await this._collect(name);
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const a    = document.createElement('a');
    a.href     = URL.createObjectURL(blob);
    a.download = `${name.replace(/[^a-z0-9_\-\s]/gi, '_')}.imweb`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  async _collect(name, { audio = true } = {}) {
    const presets = await this.presets.exportAll();

    // The audio tape's recording, 16-bit, only the spans actually recorded
    // (src/audio/tape-snapshot.js). Read from the running engine or the copy
    // held since Audio Off; omitted when nothing has been recorded.
    let audioTape = null;
    if (audio && this.extras.audioTape) {
      const snap = await this.extras.audioTape.capture();
      if (snap?.runs.length) audioTape = snapshotToJSON(snap);
    }

    // User tables (non-builtins)
    const tables = {};
    if (this.tables) {
      this.tables.getNames().forEach(tName => {
        if (!this.tables.isBuiltin(tName)) {
          tables[tName] = Array.from(this.tables.get(tName).points);
        }
      });
    }

    // Warp map editor state
    let warpMap  = null;
    let warpSlots = null;
    if (this.extras.warpEditor) {
      const ed = this.extras.warpEditor;
      warpMap   = { dx: Array.from(ed.dx), dy: Array.from(ed.dy) };
      try { warpSlots = JSON.parse(localStorage.getItem('imweb-warpmaps') ?? '{}'); } catch { warpSlots = {}; }
    }

    // DrawLayer content (512x512)
    let drawData = null;
    if (this.extras.drawLayer) {
      drawData = this.extras.drawLayer.canvas.toDataURL('image/png');
    }

    // Stroke looper slots (vector point data — KBs, safe for JSON)
    let strokeLoops = null;
    if (this.extras.strokeLooper) {
      strokeLoops = this.extras.strokeLooper.serialize();
    }

    // Movie deck cue slots (8 Start/End/Pos sets per deck). These live in the
    // project rather than localStorage on purpose — unlike warpSlots above,
    // a cue must mean the same thing wherever the project is opened.
    const movieCues = this.extras.movieCues ? this.extras.movieCues.serialize() : null;
    // The Playback Zone's eight region cues, under their OWN key rather than
    // folded into movieCues: the two banks capture different key sets, so one
    // combined blob would make a short/legacy bank indistinguishable from a
    // bank of the other kind on the way back in.
    const playCues = this.extras.playCues ? this.extras.playCues.serialize() : null;

    // StillsBuffer metadata (thumbnails + protection)
    // We don't save full-res frames to JSON as it would be too large (>100MB)
    let stillsMetadata = null;
    if (this.extras.stillsBuffer) {
      const sb = this.extras.stillsBuffer;
      // PROTECTED slots are saved at full(ish) res; the rest keep thumbnail-only
      // treatment. Protection is opt-in, so this stays bounded — the >100MB
      // concern above is about saving all 32 slots, not the few a performer pins.
      const frames = {};
      Array.from(sb._protected).forEach(idx => {
        const url = sb.exportFrame?.(idx);
        if (url) frames[idx] = url;
      });
      stillsMetadata = {
        frameCount: sb.frameCount,
        protected:  Array.from(sb._protected),
        thumbs:     sb.thumbnailCanvases.map(c => c.toDataURL('image/jpeg', 0.6)),
        hasFrame:   [...sb._hasFrame],
        frames,
      };
    }

    // 3D scene metadata
    let scene3dMetadata = null;
    if (this.extras.scene3d) {
      scene3dMetadata = {
        modelName: this.extras.scene3d.importedModelName,
      };
      if (this.extras.scene3d.currentModelUrl) {
        scene3dMetadata.modelAsset = this.extras.scene3d.currentModelUrl;
      }
    }

    // Timewarp strip persistence — save each seq in timewarp mode to IndexedDB
    if (this.extras.seqBuffers) {
      await Promise.all(
        this.extras.seqBuffers
          .filter(seq => seq.mode === 'timewarp')
          .map(seq => seq.saveStrip().catch(err => console.warn('[ProjectFile] strip save failed:', err)))
      );
    }

    return {
      _type:        'imweb-project',
      _version:     FORMAT_VERSION,
      _name:        name,
      _date:        new Date().toISOString(),
      // Capture-index base for `params` below. The banks in `presets` carry
      // their own, stamped by Preset.serialize().
      _sourceCount: CAPTURE_INDIRECT_BASE,
      // Value-scale schema for `params`. Not inferable from the data — see
      // migrateBlendPercent. Banks in `presets` carry their own.
      _schema:      PARAM_SCHEMA,
      activePreset: this.presets.currentIndex,
      params:       this.ps.captureState(),
      presets,
      tables,
      warpMap,
      warpSlots,
      movieCues,
      playCues,
      drawData,
      strokeLoops,
      // Projection mesh above 2x2. The four corner params already carry a 2x2
      // alignment; this is what keeps interior points from vanishing on a
      // reload, which is the whole reason raising the resolution was unsafe.
      projmesh:     this.extras.projMesh ? this.extras.projMesh.serialize() : null,
      // The custom creature (an imported .imcreature) otherwise lives only in
      // this origin's localStorage, while creature.kind and creature.segment
      // in the states below are indices into ITS movements: opened on another
      // machine, the same numbers recalled the base animal's own movements.
      // Written only when one is live, so a project made without one never
      // removes the creature of whoever opens it.
      ...(getCreatureCustom() ? { creature: getCreatureCustom() } : {}),
      stills:       stillsMetadata,
      scene3d:      scene3dMetadata,
      glsl:         this.extras.glsl ? this.extras.glsl.capture() : null,
      // Which panel sections are open as floating windows, and where. NOT in
      // Display States — see src/ui/layout/PanelLayout.js for why. Positions
      // are viewport px and are re-clamped to the opening machine's screen.
      panelLayout:  this.extras.panelLayout ? this.extras.panelLayout.capture() : null,
      // Which controls the phone/iPad remote shows (src/io/RemoteList.js).
      remote:       this.extras.remote ? this.extras.remote.capture() : null,
      audioTape,
    };
  }

  // ── Import ────────────────────────────────────────────────────────────────

  async import(file) {
    const text = await file.text();
    const data = JSON.parse(text);
    await this._apply(data);
    return data._name ?? data.name ?? 'project';
  }

  /**
   * Fetch a .imweb file from a server URL and apply it.
   * Used for first-launch MasterProject load and "Restore MasterProject".
   *
   * { replace: true } wipes every existing bank — only "Restore MasterProject"
   * passes it, and only after its confirmation modal. First launch leaves it
   * false: the store is empty then, so a merge lands banks at their own indices.
   */
  async importFromURL(url, { replace = false } = {}) {
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`${resp.status} ${resp.statusText}`);
    const data = await resp.json();
    await this._apply(data, { replace });
    return data._name ?? data.name ?? 'MasterProject';
  }

  /**
   * Export current project as MasterProject.imweb (developer workflow).
   * The developer downloads this file and places it in public/Projects/.
   */
  async exportAsMasterProject() {
    // No recording in the factory project: it ships with the app.
    const data = await this._collect('MasterProject', { audio: false });
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const a    = document.createElement('a');
    a.href     = URL.createObjectURL(blob);
    a.download = 'MasterProject.imweb';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  async _apply(data, { replace = false } = {}) {
    const isLegacy = data._type === 'imweb-project';
    const isInline = data.format === 'imweb';
    if (!isLegacy && !isInline) throw new Error('Not a valid .imweb project file');

    if (isLegacy && data._version > FORMAT_VERSION) {
      console.warn(`[ProjectFile] Version ${data._version} > ${FORMAT_VERSION} — loading anyway`);
    }

    // Import tables
    if (data.tables && this.tables) {
      Object.entries(data.tables).forEach(([tName, points]) => {
        this.tables.set(tName, points);
      });
    }

    // The custom creature, BEFORE any state is recalled: the Movement menu is
    // rebuilt from it, and a recalled creature.segment is an index into that
    // menu. It is cleaned on the way in as any creature file is (data only);
    // one this build cannot read is skipped, and the rest of the project loads.
    if (data.creature) {
      try { setCreatureCustom(data.creature); }
      catch (e) { console.warn(`[ProjectFile] The project's creature was not loaded: ${e.message}`); }
    }

    // Import presets
    let indexMap = new Map();
    if (data.presets) {
      indexMap = await this.presets.importAll(data.presets, { replace });
    }

    // Restore active preset — find by bank .index field, not array position.
    // A merge may have reindexed the bank to dodge a collision, so translate
    // the saved id through the import's map before looking it up.
    const savedId  = data.activePreset ?? data.currentPreset ?? 0;
    const mappedId = indexMap.has(savedId) ? indexMap.get(savedId) : savedId;
    const banks = this.presets.presets;
    const pos = banks.findIndex(b => b && b.index === mappedId);
    await this.presets.loadPreset(pos >= 0 ? pos : 0);

    // Restore live params (overlay on top of preset)
    if (data.params) {
      migrateCaptureBase(data.params, data._sourceCount);
      migrateSdfParams(data.params);
      migrateScene3dParams(data.params);
      migrateBlendPercent(data.params, null, data._schema);
      migrateHypercubeTexSrc(data.params, null, data._schema);
      migrateNoiseParams(data.params);
      this.ps.restoreState(data.params);
    }

    // Audio recording. Absent = leave the tape alone: an older project, or one
    // saved with nothing recorded, says nothing about what is on it now.
    if (data.audioTape && this.extras.audioTape) {
      const snap = snapshotFromJSON(data.audioTape);
      if (snap) this.extras.audioTape.restore(snap);
    }

    // Timewarp strip restore — runs after params so setMode() has already been called
    if (this.extras.seqBuffers) {
      await Promise.all(
        this.extras.seqBuffers
          .filter(seq => seq.mode === 'timewarp')
          .map(seq => seq.restoreStrip().catch(err => console.warn('[ProjectFile] strip restore failed:', err)))
      );
    }

    // Restore warp map
    if (this.extras.warpEditor && data.warpMap?.dx && data.warpMap?.dy) {
      const ed = this.extras.warpEditor;
      ed.dx = new Float32Array(data.warpMap.dx);
      ed.dy = new Float32Array(data.warpMap.dy);
      ed._rebuild();
    }
    if (data.warpSlots) {
      localStorage.setItem('imweb-warpmaps', JSON.stringify(data.warpSlots));
    }

    // Restore movie deck cue slots. Absent in files written before cues
    // existed; MovieCues.restore() also tolerates a short or partial bank.
    if (data.movieCues && this.extras.movieCues) {
      this.extras.movieCues.restore(data.movieCues);
    }
    // Same, for the Playback Zone. Absent in every file written before this
    // feature, which restore() treats as an empty bank rather than an error.
    if (data.playCues && this.extras.playCues) {
      this.extras.playCues.restore(data.playCues);
    }

    // Restore DrawLayer
    const drawPromise = (data.drawData && this.extras.drawLayer) ? new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        const ctx = this.extras.drawLayer.ctx;
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.drawImage(img, 0, 0);
        this.extras.drawLayer.texture.needsUpdate = true;
        resolve();
      };
      img.onerror = () => resolve(); // continue anyway
      img.src = data.drawData;
    }) : Promise.resolve();

    // Restore stroke looper slots (playback stays stopped; play params
    // arrive via the param snapshot restore)
    if (data.strokeLoops && this.extras.strokeLooper) {
      this.extras.strokeLooper.restore(data.strokeLoops);
    }

    if (data.projmesh && this.extras.projMesh) {
      this.extras.projMesh.deserialize(data.projmesh);
    }

    // Restore StillsBuffer metadata
    const stillsPromises = [];
    if (data.stills && this.extras.stillsBuffer) {
      const sb = this.extras.stillsBuffer;
      if (data.stills.frameCount) sb.setFrameCount(data.stills.frameCount);
      if (data.stills.protected) {
        sb._protected.clear();
        data.stills.protected.forEach(idx => sb._protected.add(idx));
      }
      // Restore thumbnails (async)
      if (data.stills.thumbs) {
        data.stills.thumbs.forEach((url, i) => {
          if (!url || i >= sb.frameCount) return;
          stillsPromises.push(new Promise(resolve => {
            const img = new Image();
            img.onload = () => {
              const ctx = sb.thumbnailCanvases[i].getContext('2d');
              ctx.drawImage(img, 0, 0);
              resolve();
            };
            img.onerror = () => resolve();
            img.src = url;
          }));
        });
      }
      // _hasFrame is a CLAIM that frames[idx].texture holds an image, and
      // StillsBuffer.texture acts on it. Restoring it wholesale from the file
      // made the buffer vouch for full-res frames that were never saved: the
      // thumbnail strip showed the still, the render showed nothing. Only the
      // slots whose pixels actually came back may be marked present.
      sb._hasFrame = sb._hasFrame.map(() => false);
      if (data.stills.frames) {
        Object.keys(data.stills.frames).forEach(k => {
          stillsPromises.push(
            sb.importFrame(Number(k), data.stills.frames[k])
              .then(ok => { if (!ok) console.warn(`[Project] still slot ${k} failed to restore`); })
          );
        });
      }
    }

    await Promise.all([drawPromise, ...stillsPromises]);

    // 3D Model: restore public/assets URL model automatically; remind for file-dropped models
    if (data.scene3d?.modelAsset && this.extras.scene3d) {
      await this.extras.scene3d.loadModelFromUrl(data.scene3d.modelAsset);
    } else if (data.scene3d?.modelName && !data.scene3d?.modelAsset) {
      // A dropped model: this browser may still hold its bytes (ModelStore).
      const name = data.scene3d.modelName;
      const files = this.extras.scene3d && this.extras.scene3d.importedModelName !== name
        ? await loadModelFiles(name) : null;
      const main = files?.find(f => f.name === name) ?? files?.find(f => MODEL_FILE.test(f.name));
      if (main) {
        try { await this.extras.scene3d.loadModel(main, this.ps, files); }
        catch (err) { console.error('[Project] stored model failed to load:', name, err); }
      } else if (this.extras.scene3d?.importedModelName !== name) {
        console.info(`[Project] Session uses 3D model: ${name}. Please re-import if not already loaded.`);
      }
    }

    // Live GLSL editor state — the GLSL UI hook registers after the
    // first-launch MasterProject import, so stash the data if it isn't
    // wired yet; the GLSL block picks up pendingGlsl on registration.
    if (data.glsl) {
      if (this.extras.glsl) this.extras.glsl.restore(data.glsl);
      else this.pendingGlsl = data.glsl;
    }

    // Detached-panel layout. Same pending stash as `glsl`, and for the same
    // reason: the hook registers after the panels that can be detached are
    // built, which is later than the first-launch import. Absent in every file
    // written before this feature — and absent means "leave the windows alone",
    // not "close them all", so the key is only honoured when present.
    if (data.panelLayout) {
      if (this.extras.panelLayout) this.extras.panelLayout.restore(data.panelLayout);
      else this.pendingPanelLayout = data.panelLayout;
    }

    // Remote list. Like the panel layout, only honoured when present: a project
    // written before the remote existed says nothing about it, so loading one
    // leaves the remote alone rather than emptying it under the performer.
    if (data.remote && this.extras.remote) this.extras.remote.restore(data.remote);

    return data._name ?? data.name ?? 'project';
  }
}
