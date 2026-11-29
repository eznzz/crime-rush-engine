# T1-SG-1.6 R11 — approved calibration reference

The exact T1 passport remains the canonical source. `reference.json` records `(nearX-farX)/nearX` and `(nearX-farX)/600` for each oblique view. All coordinates are unmirrored, before wheel width/offset adjustments. Use per-view ratios as initialization only, mean as fallback; never recenter a different body solely by these ratios. Straight views retain 30 mm independent offset. Longitudinal lift remains 2% front and 1.5% rear. No paint, pipe or front/side smoke. The R11 artwork's nominal yaw has not been independently measured; calibration acceptance is distinct from 3D projection verification.

Deployment pending: the adapter requires calibration.js, side-wheels.js, render.js and nine body WebP images from the local integration overlay. Do not activate in Garage, Drive, or the sandbox until assets and editor are deployed and tested.
