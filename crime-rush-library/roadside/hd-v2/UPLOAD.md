# Core architecture HD 2.0 candidate
Extract `roadside-core-hd-v2.zip` directly into this directory. Do not copy the numbered pump or obsolete canopy textures.

- `canopy-ceiling.webp`
- `canopy-emblem.webp`
- `canopy-fascia-long.webp`
- `canopy-fascia-short.webp`
- `canopy-lamp-emission.webp`
- `canopy-lamp.webp`
- `canopy-roof.webp`
- `canopy-sign.webp`
- `fuel-pump-hd.webp`
- `fuel-support-hd.webp`
- `garage-front.webp`
- `garage-right.webp`
- `shop-big-front.webp`
- `shop-big-right.webp`
- `shop-small-front.webp`
- `shop-small-right.webp`
- `core-manifest.json`

After upload register the WebP files in the shared LIBRARY manifest and verify the SHA-256 values in core-manifest.json. Until then neutral fallback remains intentional. The renderer reads the four canopy surfaces, six visible building faces and the unnumbered pump. Other files are reserved for later lighting/signage and support calibration. Missing roof/wall textures on buildings remain neutral; no decoration.
