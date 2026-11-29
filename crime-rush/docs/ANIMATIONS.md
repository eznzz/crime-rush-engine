# In-engine animated scenes
Animation stages reference a configuration in modules/animations/config.js. They render existing image assets on Canvas with a timed eased movement, optional text and confirmation. Reference departure and arrival use the default Pobeditel sprite; future selection context, multiple actors, keyframes, camera and dialogue sequences are not implemented yet. No encoded video required. Common loading UI is in modules/loading/ and used by reference garage/drive; existing game pages retain legacy support for compatibility. Performance: add ?perf=1 to the drive module URL to see measured frame interval p95 and CPU simulation/render p95; report() returns recent 300 frames. Crossroad point checks avoid allocations; rain streaks use cached raster art instead of individual pixels. No measured FPS claim. HUD gear row is decorative, fuel remains decorative, temperature uses existing model. Reference HUD only has new markup; shared CSS/JS retains old temperature needle handling for game pages.

## Approved minimal animation foundation (V1)

The owner requests only the ability to create animations, not a comprehensive animation system or new animation content. Reuse the existing Canvas/config playback path where practical. The next implementation should support a small data-defined clip (ID, existing sprite/frame references or existing procedural effect, duration, loop or once), deterministic playback and one minimal example/test. Preserve existing departure/arrival scenes and artwork. No mandatory new walking/boarding animation sets, dedicated Animation Lab, timeline editor, skeletal rigging, IK, graph or complex cinematic system. Actual format/API remains to be implemented and verified; this is scope, not a claim of completed functionality. See the current minimal plan in ROADMAP.md.

## Simple clip API (V1 implementation)

`CrimeRushAnimation.createClip({id, frames, durationMs, loop})` creates a small independent playback state. Frame strings are resource references resolved by the caller through existing library/asset code. Frames have equal duration. Alternatively use `effect: 'breathing'` instead of frames; the caller applies an existing procedural effect using elapsed time or progress. Effect IDs are data, not executable code. No new clock, loader, animation editor or asset format. The existing departure/arrival scene renderer and breathing implementation remain unchanged. The animation script is already loaded by mission.html; other clients may include it when needed.

Example using existing character sprites (illustrates frame switching, not a new character animation):

```js
const clip = CrimeRushAnimation.createClip({
  id: 'character-preview',
  frames: ['assets/sprites/characters/schoolboy/front.webp',
           'assets/sprites/characters/schoolboy/side.webp'],
  durationMs: 1000,
  loop: true
});
clip.play();
// In an existing update loop; images is the caller's preloaded asset map.
const frame = clip.advance(dtSeconds * 1000);
ctx.drawImage(images.get(frame.frame), x, y);
```

`sample()` reads without advancing; `pause()` holds the current frame, `play()` resumes or restarts a completed clip, `stop()` resets to the first frame. A one-shot clip holds the last frame and reports finished. The caller owns scheduling and rendering. Unit tests cover timing, loop boundaries, independent players and invalid definitions; browser test draws existing assets from the actual library. This is an authoring foundation only; no authored walk, boarding or cinematic animation sets, and no new editor.
