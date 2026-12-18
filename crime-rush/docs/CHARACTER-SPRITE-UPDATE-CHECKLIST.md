# Character sprite update checklist

Use this checklist whenever a character is added, renamed, or its artwork is replaced. A character update is not complete when only the WebP files are changed: the canonical catalog, manifest, cache revision, integrity audit and focused tests must agree.

## Files changed by update type

| Change | Required files |
|---|---|
| New or replaced character artwork | `crime-rush-library/assets/sprites/characters/<id>/front-quarter.webp`, `front.webp`, `side.webp` |
| New character identity or rename | `crime-rush-library/assets/sprites/registry.js` — canonical ID, label and `legacyId`; `crime-rush-library/assets/sprites/catalog.js` — pose paths |
| Resource registration | `crime-rush-library/manifest.js` — all three pose files |
| Browser cache invalidation | `crime-rush/assets/sprites/library.js` — add/update the character's asset revision in `characterAssetRevision` |
| Replacing existing bytes | `tools/audit-resources.py` — add an owner-approved replacement entry with the old and new Git blob SHA-1 |
| Historical ID migration | `crime-rush-library/vehicles/migration-map.json` only when a persisted/legacy ID must resolve to the new canonical ID |
| Gameplay ownership/pairing | `crime-rush-library/vehicles/catalog.js`, `race-pairs.js), or project mission/dialogue files only when the character's owner, pair or mission selection changes |
| Tests | `crime-rush/tests/roster.test.cjs`, `resource-loader.test.cjs`, `mission.test.cjs), plus the affected browser suite |

Do not add character files to the vehicle passport/artwork metadata. `artwork.json` and `vehicle.json` are for R13 vehicle bodies, not character poses.

## Hashes and metadata

Character pose files do not have a per-pose JSON hash manifest. Their integrity is covered by:

1. the Git blob SHA tracked by the repository;
2. the resource manifest path;
3. the resource audit replacement table when an existing byte sequence is replaced;
4. the runtime cache revision in `crime-rush/assets/sprites/library.js`.

For a replacement, calculate Git blob SHA-1 from the exact bytes:

```bash
git hash-object <file>
```

For an explicit size plus SHA check:

```bash
bytes=$(stat -c%s <file>)
printf 'blob %s\\0' "$bytes" | cat - <file> | sha1sum
```

The value recorded in `tools/audit-resources.py` must be the Git blob SHA, not SHA-256 and not the SHA-256 of decoded pixels. Keep the old blob SHA as the first tuple value and the new blob SHA as the replacement value. Do not re-encode, resize, crop or normalize the image while calculating the hash.

For vehicle sprites, use the vehicle-specific metadata instead:

- `crime-rush-library/vehicles/models/<id>/artwork.json`: per-view byte count, `gitBlobSHA1`, canvas and source commit;
- `vehicle.json`: passport and calibration metadata;
- `tools/audit-resources.py`: legacy-to-canonical approved replacement entries.

## Required consistency checks

For every character ID:

- all three files exist and use the expected pose names;
- paths in `catalog.js` start with `assets/sprites/characters/`;
- `registry.js` and `catalog.js` use the same canonical ID;
- all paths are present in `manifest.js`;
- `library.js` gives replaced artwork a new revision so a browser cannot retain an old image;
- labels and legacy aliases remain stable unless the change explicitly migrates identity;
- no old path remains in runtime HTML or a second catalog is introduced.

## Focused verification

Run the focused checks before pushing:

```bash
node --test crime-rush/tests/roster.test.cjs \
  crime-rush/tests/resource-loader.test.cjs \
  crime-rush/tests/mission.test.cjs
python3 tools/audit-resources.py --check
```

If a shared manifest, catalog, migration map, test, or unknown resource path changed, run the full unit/catalog/release gate selected by CI. Browser verification must use the final commit SHA; a pass from an earlier SHA does not certify the updated artwork.

## Safe update order

1. Add or replace the three WebP files without changing their canonical filenames.
2. Verify dimensions, alpha and lossless WebP encoding.
3. Update `registry.js`, `catalog.js` and `manifest.js`.
4. Update `characterAssetRevision` in `library.js`.
5. If bytes were replaced, update `tools/audit-resources.py` with old/new Git blob SHA-1.
6. Update migration, ownership or mission metadata only when the identity relationship changed.
7. Run focused tests, then the complete CI selected for the changed files.
